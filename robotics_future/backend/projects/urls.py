from django.urls import path
from . import views

urlpatterns = [
    path('categories/', views.category_tree),
    path('', views.project_list),
    path('create/', views.project_create),
    path('<int:pk>/', views.project_detail),
    path('<int:pk>/edit/', views.project_edit),
]
