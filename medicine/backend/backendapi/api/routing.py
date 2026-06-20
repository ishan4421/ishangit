from django.urls import re_path

from .consumers import ShopUpdatesConsumer

websocket_urlpatterns = [
    re_path(r"^ws/updates/(?P<request_id>\d+)/$", ShopUpdatesConsumer.as_asgi()),
]

