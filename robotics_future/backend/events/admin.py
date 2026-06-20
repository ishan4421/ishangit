from django.contrib import admin
from .models import Event, EventJoinRequest


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ['title', 'event_type', 'start_at', 'created_by', 'created_at']
    list_filter = ['event_type', 'is_online']


@admin.register(EventJoinRequest)
class EventJoinRequestAdmin(admin.ModelAdmin):
    list_display = ['event', 'user', 'status', 'created_at']
    list_filter = ['status']
