import json

from channels.generic.websocket import AsyncWebsocketConsumer


class ShopUpdatesConsumer(AsyncWebsocketConsumer):
    """
    WebSocket consumer that streams shop availability updates for a given
    MedicineSearchRequest (by request_id).
    """

    async def connect(self):
        self.request_id = self.scope["url_route"]["kwargs"]["request_id"]
        self.group_name = f"request_{self.request_id}"

        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(self.group_name, self.channel_name)

    async def medicine_update(self, event):
        # event is produced by Django views via channel_layer.group_send
        await self.send(
            text_data=json.dumps(
                {
                    "shop_id": event.get("shop_id"),
                    "status": event.get("status"),
                    "distance_km": event.get("distance_km"),
                }
            )
        )

