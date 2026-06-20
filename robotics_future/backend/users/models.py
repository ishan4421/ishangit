from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """User model for robotics_future schema."""
    email = models.EmailField(unique=True, blank=False)
    full_name = models.CharField(max_length=255, blank=True)
    bio = models.TextField(blank=True)
    linkedin_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = '"robotics_future"."users"'

    def __str__(self):
        return self.username or self.email
