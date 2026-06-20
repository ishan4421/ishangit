import secrets
from decimal import Decimal
from datetime import timedelta

from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class Shop(models.Model):
    name = models.CharField(max_length=200, unique=True)
    phone = models.CharField(max_length=30, blank=True, default="")
    address = models.CharField(max_length=300, blank=True, default="")

    # Store as decimals (no PostGIS dependency needed for MVP).
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)

    owner = models.OneToOneField(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name="shop"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "shop"
        ordering = ["name"]

    def __str__(self) -> str:
        return self.name


class MedicineSearchRequest(models.Model):
    medicine_text = models.TextField()

    user_latitude = models.DecimalField(max_digits=9, decimal_places=6)
    user_longitude = models.DecimalField(max_digits=9, decimal_places=6)

    radius_km = models.PositiveIntegerField(default=20)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "medicine_search_request"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.medicine_text[:30]}..."


class ShopMedicineResponse(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        AVAILABLE = "available", "Available"
        ALTERNATE = "alternate", "Alternate"
        UNAVAILABLE = "unavailable", "Unavailable"

    request = models.ForeignKey(
        MedicineSearchRequest, on_delete=models.CASCADE, related_name="shop_responses"
    )
    shop = models.ForeignKey(Shop, on_delete=models.CASCADE, related_name="medicine_responses")

    # Distance is captured at request creation time for stable ordering on the UI.
    distance_km = models.DecimalField(max_digits=7, decimal_places=3, default=Decimal("0.0"))

    # Secure-ish token so the shopkeeper can respond without authentication.
    shopkeeper_token = models.CharField(max_length=64, unique=True, blank=True)
    token_expires_at = models.DateTimeField(null=True, blank=True)

    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    alternate_medicine_text = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "shop_medicine_response"
        unique_together = [("request", "shop")]
        indexes = [
            models.Index(fields=["request", "status"]),
            models.Index(fields=["shopkeeper_token"]),
        ]

    def __str__(self) -> str:
        return f"{self.shop.name} - {self.request_id}"

    def save(self, *args, **kwargs):
        # Auto-generate a token when a response row is created.
        if not self.shopkeeper_token:
            self.shopkeeper_token = secrets.token_urlsafe(32)
        if not self.token_expires_at:
            self.token_expires_at = timezone.now() + timedelta(hours=24)
        super().save(*args, **kwargs)


class ShopkeeperProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="shopkeeper_profile")
    phone = models.CharField(max_length=30, unique=True)

    shop_name = models.CharField(max_length=200)
    shop_address = models.CharField(max_length=300, blank=True, default="")
    shop_latitude = models.DecimalField(max_digits=9, decimal_places=6)
    shop_longitude = models.DecimalField(max_digits=9, decimal_places=6)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "shopkeeper_profile"

    def __str__(self) -> str:
        return f"{self.user.username} ({self.phone})"


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="user_profile")
    phone = models.CharField(max_length=30, blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "user_profile"

    def __str__(self) -> str:
        return self.user.username
