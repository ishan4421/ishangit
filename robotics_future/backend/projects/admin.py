from django.contrib import admin
from .models import ProjectCategory, Project, ProjectKeyword


@admin.register(ProjectCategory)
class ProjectCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'parent', 'order']
    list_filter = ['parent']
    prepopulated_fields = {'slug': ('name',)}


class ProjectKeywordInline(admin.TabularInline):
    model = ProjectKeyword
    extra = 1


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'category', 'is_public', 'created_at']
    list_filter = ['is_public', 'category']
    search_fields = ['title', 'description']
    inlines = [ProjectKeywordInline]
