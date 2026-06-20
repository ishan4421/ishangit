from rest_framework import serializers
from .models import Event, EventJoinRequest
from users.serializers import UserSerializer


class EventSerializer(serializers.ModelSerializer):
    created_by_detail = UserSerializer(source='created_by', read_only=True)
    join_requests_count = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id', 'created_by', 'created_by_detail', 'title', 'description', 'event_type',
            'start_at', 'end_at', 'timezone', 'location_or_link', 'is_online',
            'max_participants', 'created_at', 'updated_at', 'join_requests_count',
        ]

    def get_join_requests_count(self, obj):
        return getattr(obj, '_join_requests_count', obj.join_requests.count())


class EventCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = [
            'title', 'description', 'event_type', 'start_at', 'end_at', 'timezone',
            'location_or_link', 'is_online', 'max_participants',
        ]

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class EventJoinRequestSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source='user', read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)

    class Meta:
        model = EventJoinRequest
        fields = ['id', 'event', 'event_title', 'user', 'user_detail', 'message', 'status', 'created_at']
        read_only_fields = ['status']
