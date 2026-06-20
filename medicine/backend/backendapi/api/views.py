import json
import math
import os

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.conf import settings
from django.http import HttpResponseBadRequest, JsonResponse
from django.shortcuts import get_object_or_404, render
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

from django.contrib.auth.models import User
from django.db import transaction

from .models import (
    MedicineSearchRequest,
    Shop,
    ShopMedicineResponse,
    ShopkeeperProfile,
    UserProfile,
)


def haversine_km(lat1, lon1, lat2, lon2) -> float:
    """
    Compute distance (km) between two lat/lng points using the haversine formula.
    MVP approach: in-memory distance filtering; later can be replaced with PostGIS.
    """

    r = 6371.0
    phi1 = math.radians(float(lat1))
    phi2 = math.radians(float(lat2))
    dphi = math.radians(float(lat2) - float(lat1))
    dl = math.radians(float(lon2) - float(lon1))

    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dl / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return r * c


def send_sms(phone: str, message: str) -> None:
    """
    Twilio SMS sender.

    Required env vars:
    - TWILIO_ACCOUNT_SID
    - TWILIO_AUTH_TOKEN
    - TWILIO_FROM_NUMBER

    If env vars are missing, this function will fall back to console logging.
    """

    if not phone:
        return

    sid = os.getenv("TWILIO_ACCOUNT_SID")
    token = os.getenv("TWILIO_AUTH_TOKEN")
    from_number = os.getenv("TWILIO_FROM_NUMBER")

    # Safe fallback for local dev if Twilio not configured.
    if not sid or not token or not from_number:
        print(f"[SMS(STUB) to {phone}] {message}")
        return

    try:
        from twilio.rest import Client

        client = Client(sid, token)
        client.messages.create(
            body=message,
            from_=from_number,
            to=phone,
        )
    except Exception as e:
        # Don't break the user flow if SMS fails.
        print(f"[Twilio SMS ERROR] to={phone} err={e}")


@csrf_exempt
@require_http_methods(["POST"])
def search_medicine(request):
    """
    Frontend entrypoint:
    - create a MedicineSearchRequest
    - find shops within radius_km (default 20) ordered by distance
    - create ShopMedicineResponse rows (pending) with shopkeeper tokens
    - "send SMS" with the shopkeeper link (stubbed)
    - return request_id + initial pending shop list
    """

    try:
        data = json.loads(request.body.decode("utf-8") or "{}")
    except json.JSONDecodeError:
        return HttpResponseBadRequest("Invalid JSON")

    medicine_text = (data.get("text") or "").strip()
    if not medicine_text:
        return HttpResponseBadRequest("Missing `text`")

    user_lat = data.get("lat", 12.9716)
    user_lng = data.get("lng", 77.5946)
    radius_km = int(data.get("radius_km", 20))

    med_req = MedicineSearchRequest.objects.create(
        medicine_text=medicine_text,
        user_latitude=user_lat,
        user_longitude=user_lng,
        radius_km=radius_km,
    )

    # MVP: load all shops and filter with haversine distance.
    # Later replace with PostGIS `ST_DWithin` + ordering.
    shops_with_distance = []
    for shop in Shop.objects.all():
        d = haversine_km(user_lat, user_lng, shop.latitude, shop.longitude)
        if d <= radius_km:
            shops_with_distance.append((shop, d))

    shops_with_distance.sort(key=lambda x: x[1])

    # Create response rows first (so tokens exist), then send notifications.
    responses = []
    for shop, distance_km in shops_with_distance:
        resp = ShopMedicineResponse.objects.create(
            request=med_req,
            shop=shop,
            distance_km=str(distance_km),
            status=ShopMedicineResponse.Status.PENDING,
        )
        responses.append((shop, resp, distance_km))

    # Notify all candidate shops with a link (stub SMS).
    base = getattr(settings, "SHOPKEEPER_BASE_URL", "http://localhost:8000").rstrip("/")
    for shop, resp, distance_km in responses:
        link = f"{base}/shopkeeper/{resp.shopkeeper_token}/"
        msg = (
            f"Medicine request: '{med_req.medicine_text}'. "
            f"Please reply: Available / Alternate / Unavailable. "
            f"Link: {link}"
        )
        send_sms(shop.phone, msg)

    pharmacy_list = [
        {
            "shop_id": shop.id,
            "name": shop.name,
            "distance": f"{distance_km:.2f} km",
            "distance_km": distance_km,
            "lat": float(shop.latitude),
            "lng": float(shop.longitude),
            "phone": shop.phone,
            "status": resp.status,
        }
        for shop, resp, distance_km in responses
    ]

    return JsonResponse({"request_id": med_req.id, "pharmacy_list": pharmacy_list})


@csrf_exempt
@require_http_methods(["GET"])
def shopkeeper_page(request, token: str):
    resp = get_object_or_404(ShopMedicineResponse, shopkeeper_token=token)
    expired = bool(resp.token_expires_at and resp.token_expires_at < timezone.now())
    return render(
        request,
        "shopkeeper_response.html",
        {
            "token": token,
            "medicine_text": resp.request.medicine_text,
            "status": resp.status,
            "expired": expired,
        },
    )


@csrf_exempt
@require_http_methods(["POST"])
def shopkeeper_submit(request, token: str):
    resp = get_object_or_404(ShopMedicineResponse, shopkeeper_token=token)
    if resp.token_expires_at and resp.token_expires_at < timezone.now():
        return HttpResponseBadRequest("Token expired")

    try:
        payload = json.loads(request.body.decode("utf-8") or "{}") if request.body else {}
    except json.JSONDecodeError:
        payload = {}

    status = payload.get("status") or request.POST.get("status")
    if status not in ShopMedicineResponse.Status.values:
        return HttpResponseBadRequest("Invalid status")

    # Update status (idempotent-ish: last write wins).
    resp.status = status
    resp.save()

    # Push update to the user's websocket group.
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"request_{resp.request_id}",
        {
            "type": "medicine.update",
            "shop_id": resp.shop_id,
            "status": resp.status,
            "distance_km": float(resp.distance_km),
        },
    )

    return render(
        request,
        "shopkeeper_thanks.html",
        {"status": resp.status, "medicine_text": resp.request.medicine_text, "expired": False},
    )


@csrf_exempt
@require_http_methods(["POST"])
def register_user(request):
    """
    Simple user registration (MVP):
    body: { "username": "...", "password": "...", "phone": "..." }
    """
    try:
        data = json.loads(request.body.decode("utf-8") or "{}")
    except json.JSONDecodeError:
        return HttpResponseBadRequest("Invalid JSON")

    username = (data.get("username") or "").strip()
    password = data.get("password") or ""
    phone = (data.get("phone") or "").strip()

    if not username or not password:
        return HttpResponseBadRequest("Missing username/password")

    with transaction.atomic():
        if User.objects.filter(username=username).exists():
            return HttpResponseBadRequest("Username already exists")
        user = User.objects.create_user(username=username, password=password)
        UserProfile.objects.create(user=user, phone=phone)

    return JsonResponse({"ok": True, "user_id": user.id})


@csrf_exempt
@require_http_methods(["POST"])
def register_shopkeeper(request):
    """
    Shopkeeper registration (MVP):
    body: {
      "username": "...",
      "password": "...",
      "phone": "...",
      "shop_name": "...",
      "shop_address": "...",
      "lat": 12.97,
      "lng": 77.59
    }
    Creates:
    - Django User
    - ShopkeeperProfile
    - Shop (linked via Shop.owner) and also kept consistent with profile coords/phone
    """
    try:
        data = json.loads(request.body.decode("utf-8") or "{}")
    except json.JSONDecodeError:
        return HttpResponseBadRequest("Invalid JSON")

    username = (data.get("username") or "").strip()
    password = data.get("password") or ""
    phone = (data.get("phone") or "").strip()
    shop_name = (data.get("shop_name") or "").strip()
    shop_address = (data.get("shop_address") or "").strip()
    lat = data.get("lat")
    lng = data.get("lng")

    if not username or not password or not phone or not shop_name:
        return HttpResponseBadRequest("Missing required fields")
    if lat is None or lng is None:
        return HttpResponseBadRequest("Missing lat/lng")

    with transaction.atomic():
        if User.objects.filter(username=username).exists():
            return HttpResponseBadRequest("Username already exists")
        if ShopkeeperProfile.objects.filter(phone=phone).exists():
            return HttpResponseBadRequest("Phone already registered")

        user = User.objects.create_user(username=username, password=password)

        profile = ShopkeeperProfile.objects.create(
            user=user,
            phone=phone,
            shop_name=shop_name,
            shop_address=shop_address,
            shop_latitude=lat,
            shop_longitude=lng,
        )

        shop = Shop.objects.create(
            name=shop_name,
            phone=phone,
            address=shop_address,
            latitude=lat,
            longitude=lng,
            owner=user,
        )

    return JsonResponse({"ok": True, "user_id": user.id, "shop_id": shop.id})