from rest_framework import serializers
from .models import ProjectCategory, Project, ProjectKeyword
from users.serializers import UserSerializer


class ProjectCategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = ProjectCategory
        fields = ['id', 'name', 'slug', 'parent', 'description', 'order', 'children']

    def get_children(self, obj):
        if hasattr(obj, '_prefetched_children'):
            return ProjectCategorySerializer(obj._prefetched_children, many=True).data
        return ProjectCategorySerializer(obj.children.all(), many=True).data


class ProjectKeywordSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectKeyword
        fields = ['id', 'keyword']


class ProjectSerializer(serializers.ModelSerializer):
    author_detail = UserSerializer(source='author', read_only=True)
    category_detail = ProjectCategorySerializer(source='category', read_only=True)
    keywords = ProjectKeywordSerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = [
            'id', 'author', 'author_detail', 'title', 'description', 'category', 'category_detail',
            'cover_image_url', 'project_url', 'is_public', 'keywords', 'created_at', 'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']


class ProjectCreateSerializer(serializers.ModelSerializer):
    keywords = serializers.ListField(child=serializers.CharField(max_length=100), required=False)

    class Meta:
        model = Project
        fields = [
            'title', 'description', 'category', 'cover_image_url', 'project_url', 'is_public', 'keywords',
        ]

    def create(self, validated_data):
        keywords = validated_data.pop('keywords', [])
        validated_data['author'] = self.context['request'].user
        project = super().create(validated_data)
        for kw in keywords:
            ProjectKeyword.objects.get_or_create(project=project, keyword=kw.strip()[:100])
        return project
