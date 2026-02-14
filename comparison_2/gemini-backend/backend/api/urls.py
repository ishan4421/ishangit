from django.urls import path
from .views import chat, pyspark_ast, analyze_pyspark_code

urlpatterns = [
    path("chat/", chat),
    path("pyspark_ast/", pyspark_ast),
    path("analyze/", analyze_pyspark_code, name="analyze_pyspark_code"),
]
