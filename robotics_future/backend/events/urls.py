from django.urls import path
from . import views

urlpatterns = [
    path('', views.event_list_upcoming),
    path('create/', views.event_create),
    path('my-created/', views.event_my_created),
    path('<int:pk>/', views.event_detail),
    path('<int:pk>/join/', views.event_join_request),
    path('<int:pk>/join-requests/', views.event_join_requests_for_event),
    path('join-requests/<int:request_id>/respond/', views.event_join_request_respond),
]
