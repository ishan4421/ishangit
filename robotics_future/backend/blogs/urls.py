from django.urls import path
from . import views

urlpatterns = [
    path('', views.blog_list),
    path('create/', views.blog_create),
    path('<int:pk>/', views.blog_detail),
    path('<int:pk>/edit/', views.blog_edit),
]
