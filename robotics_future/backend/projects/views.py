from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q
from .models import ProjectCategory, Project, ProjectKeyword
from .serializers import (
    ProjectCategorySerializer,
    ProjectSerializer,
    ProjectCreateSerializer,
)


@api_view(['GET'])
@permission_classes([AllowAny])
def category_tree(request):
    """Get full category tree for filters."""
    from django.db.models import Prefetch
    roots = ProjectCategory.objects.filter(parent=None).prefetch_related(
        Prefetch('children', queryset=ProjectCategory.objects.prefetch_related('children').order_by('order', 'name'))
    ).order_by('order', 'name')
    return Response(ProjectCategorySerializer(roots, many=True).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def project_list(request):
    """
    List projects with efficient filters:
    - category: id or slug (and descendants if tree)
    - keyword: string (match any keyword)
    - search: text search in title/description
    Sorted by latest first.
    """
    qs = Project.objects.filter(is_public=True).select_related('author', 'category').prefetch_related('keywords').order_by('-created_at')

    category_id = request.query_params.get('category')
    category_slug = request.query_params.get('category_slug')
    keyword = request.query_params.get('keyword')
    search = request.query_params.get('search')

    if category_id:
        # Include projects in this category or any descendant
        cat = ProjectCategory.objects.filter(pk=category_id).first()
        if cat:
            descendant_ids = _get_descendant_ids(cat)
            qs = qs.filter(category_id__in=descendant_ids)
    if category_slug:
        cat = ProjectCategory.objects.filter(slug=category_slug).first()
        if cat:
            descendant_ids = _get_descendant_ids(cat)
            qs = qs.filter(category_id__in=descendant_ids)

    if keyword:
        qs = qs.filter(keywords__keyword__icontains=keyword).distinct()

    if search:
        qs = qs.filter(
            Q(title__icontains=search) | Q(description__icontains=search)
        ).distinct()

    serializer = ProjectSerializer(qs, many=True)
    return Response(serializer.data)


def _get_descendant_ids(category):
    """Return set of category id and all descendants."""
    ids = [category.id]
    for child in category.children.all():
        ids.extend(_get_descendant_ids(child))
    return ids


@api_view(['GET'])
@permission_classes([AllowAny])
def project_detail(request, pk):
    project = Project.objects.filter(pk=pk, is_public=True).select_related('author', 'category').prefetch_related('keywords').first()
    if not project:
        return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    return Response(ProjectSerializer(project).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def project_create(request):
    """Create project and save details to DB; optional keywords (like YouTube tags)."""
    serializer = ProjectCreateSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(ProjectSerializer(serializer.instance).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def project_edit(request, pk):
    project = Project.objects.filter(pk=pk).prefetch_related('keywords').first()
    if not project:
        return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    if project.author_id != request.user.id:
        return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
    if request.method == 'PATCH':
        serializer = ProjectCreateSerializer(project, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            if 'keywords' in request.data:
                project.keywords.exclude(keyword__in=request.data['keywords']).delete()
                for kw in request.data['keywords']:
                    ProjectKeyword.objects.get_or_create(project=project, keyword=kw.strip()[:100])
            return Response(ProjectSerializer(project).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    project.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
