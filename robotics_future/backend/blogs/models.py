from django.db import models
from django.conf import settings


class Blog(models.Model):
    """Blog post for robotics content."""
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='blogs',
    )
    title = models.CharField(max_length=500)
    slug = models.SlugField(max_length=500, unique=True, blank=True)
    summary = models.TextField(blank=True)
    body = models.TextField()
    cover_image_url = models.URLField(blank=True)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = '"robotics_future"."blogs"'
        ordering = ['-created_at']

    def __str__(self):
        return self.title
