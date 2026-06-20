from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(['GET'])
@permission_classes([AllowAny])
def hire_info(request):
    """Placeholder for Hire Robotics Engineer page; frontend can show contact/CTA."""
    return Response({
        'message': 'Hire Robotics Engineer',
        'description': 'Connect with robotics engineers for your projects.',
    })
