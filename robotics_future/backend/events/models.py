from django.db import models
from django.conf import settings


class Event(models.Model):
    """Seminars, webinars, etc."""
    EVENT_TYPES = [
        ('seminar', 'Seminar'),
        ('webinar', 'Webinar'),
        ('workshop', 'Workshop'),
        ('conference', 'Conference'),
        ('other', 'Other'),
    ]
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_events',
    )
    title = models.CharField(max_length=500)
    description = models.TextField(blank=True)
    event_type = models.CharField(max_length=20, choices=EVENT_TYPES, default='seminar')
    start_at = models.DateTimeField()
    end_at = models.DateTimeField(null=True, blank=True)
    timezone = models.CharField(max_length=100, default='UTC')
    location_or_link = models.CharField(max_length=500, blank=True)
    is_online = models.BooleanField(default=True)
    max_participants = models.PositiveIntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = '"robotics_future"."events"'
        ordering = ['start_at']

    def __str__(self):
        return self.title


class EventJoinRequest(models.Model):
    """When someone requests to join an event, scheduler sees this."""
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='join_requests')
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='event_join_requests',
    )
    message = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=[('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')],
        default='pending',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = '"robotics_future"."event_join_requests"'
        ordering = ['-created_at']
        unique_together = [['event', 'user']]

    def __str__(self):
        return f'{self.user} -> {self.event}'
