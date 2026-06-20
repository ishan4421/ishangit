from django.db import models
from django.conf import settings


class ProjectCategory(models.Model):
    """Tree hierarchy for robotics project categories (e.g. Industrial -> Arms -> Collaborative)."""
    name = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True)
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children',
    )
    description = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = '"robotics_future"."project_categories"'
        ordering = ['order', 'name']
        verbose_name_plural = 'Project categories'

    def __str__(self):
        return self.name


class Project(models.Model):
    """User-created project with details and keywords (like YouTube tags)."""
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='projects',
    )
    title = models.CharField(max_length=500)
    description = models.TextField()
    category = models.ForeignKey(
        ProjectCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='projects',
    )
    cover_image_url = models.URLField(blank=True)
    project_url = models.URLField(blank=True)
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = '"robotics_future"."projects"'
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class ProjectKeyword(models.Model):
    """Keywords/tags for projects (like YouTube video tags)."""
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name='keywords',
    )
    keyword = models.CharField(max_length=100)

    class Meta:
        db_table = '"robotics_future"."project_keywords"'
        unique_together = [['project', 'keyword']]
        ordering = ['keyword']

    def __str__(self):
        return self.keyword
