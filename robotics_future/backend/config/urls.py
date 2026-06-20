from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/blogs/', include('blogs.urls')),
    path('api/events/', include('events.urls')),
    path('api/projects/', include('projects.urls')),
    path('api/hire/', include('hire.urls')),
]
