from django.contrib import admin

from .models import MedicineSearchRequest, Shop, ShopMedicineResponse, ShopkeeperProfile, UserProfile


admin.site.register(Shop)
admin.site.register(MedicineSearchRequest)
admin.site.register(ShopMedicineResponse)
admin.site.register(ShopkeeperProfile)
admin.site.register(UserProfile)
