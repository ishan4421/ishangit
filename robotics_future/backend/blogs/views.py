from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.utils.text import slugify
from .models import Blog
from .serializers import BlogSerializer


@api_view(['GET'])
@permission_classes([AllowAny])
def blog_list(request):
    """List all published blogs, sorted latest to oldest."""
    qs = Blog.objects.filter(is_published=True).select_related('author').order_by('-created_at')
    serializer = BlogSerializer(qs, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def blog_detail(request, pk):
    blog = Blog.objects.filter(is_published=True).select_related('author').filter(pk=pk).first()
    if not blog:
        return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    return Response(BlogSerializer(blog).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def blog_create(request):
    """Upload/create a blog post and save to DB."""
    data = request.data.copy()
    if not data.get('slug') and data.get('title'):
        data['slug'] = slugify(data['title'])[:500]
    serializer = BlogSerializer(data=data, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def blog_edit(request, pk):
    blog = Blog.objects.filter(pk=pk).first()
    if not blog:
        return Response({'detail': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    if blog.author_id != request.user.id:
        return Response({'detail': 'Forbidden'}, status=status.HTTP_403_FORBIDDEN)
    if request.method == 'PATCH':
        serializer = BlogSerializer(blog, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    blog.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
