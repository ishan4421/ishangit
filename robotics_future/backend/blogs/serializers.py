from rest_framework import serializers
from .models import Blog
from users.serializers import UserSerializer


class BlogSerializer(serializers.ModelSerializer):
    author_detail = UserSerializer(source='author', read_only=True)

    class Meta:
        model = Blog
        fields = [
            'id', 'author', 'author_detail', 'title', 'slug', 'summary', 'body',
            'cover_image_url', 'is_published', 'created_at', 'updated_at',
        ]
        read_only_fields = ['slug', 'created_at', 'updated_at']

    def create(self, validated_data):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            validated_data['author'] = request.user
        return super().create(validated_data)
