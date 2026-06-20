from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from django.db.models import Count
from .models import Event, EventJoinRequest
from .serializers import EventSerializer, EventCreateSerializer, EventJoinRequestSerializer


@api_view(['GET'])
@permission_classes([AllowAny])
def event_list_upcoming(request):
    """Fetch upcoming events (start_at >= now), sorted by start_at."""
    now = timezone.now()
    qs = Event.objects.filter(start_at__gte=now).select_related('created_by').annotate(
        _join_requests_count=Count('join_requests')
    ).order_by('start_at')
    serializer = EventSerializer(qs, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def event_detail(request, pk):
    event = Event.objects.filter(pk=pk).select_related('created_by').first()
    if not event:
        return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    return Response(EventSerializer(event).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def event_create(request):
    """Create/schedule an event."""
    serializer = EventCreateSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(EventSerializer(serializer.instance).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def event_join_request(request, pk):
    """Request to join an event. Scheduler will see this as a join request."""
    event = Event.objects.filter(pk=pk).first()
    if not event:
        return Response({'detail': 'Event not found'}, status=status.HTTP_404_NOT_FOUND)
    data = {'event': event.id, 'user': request.user.id, 'message': request.data.get('message', '')}
    serializer = EventJoinRequestSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def event_my_created(request):
    """List events created by current user (to see join requests)."""
    qs = Event.objects.filter(created_by=request.user).annotate(
        _join_requests_count=Count('join_requests')
    ).order_by('-start_at')
    return Response(EventSerializer(qs, many=True).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def event_join_requests_for_event(request, pk):
    """Scheduler: get all join requests for an event."""
    event = Event.objects.filter(pk=pk, created_by=request.user).first()
    if not event:
        return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    qs = event.join_requests.select_related('user').order_by('-created_at')
    return Response(EventJoinRequestSerializer(qs, many=True).data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def event_join_request_respond(request, request_id):
    """Scheduler: approve or reject a join request."""
    join_req = EventJoinRequest.objects.filter(pk=request_id).select_related('event').first()
    if not join_req or join_req.event.created_by_id != request.user.id:
        return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    status_val = request.data.get('status')
    if status_val in ('approved', 'rejected'):
        join_req.status = status_val
        join_req.save()
        return Response(EventJoinRequestSerializer(join_req).data)
    return Response({'status': ['Must be approved or rejected']}, status=status.HTTP_400_BAD_REQUEST)
