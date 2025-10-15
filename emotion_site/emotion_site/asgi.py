"""
ASGI config for emotion_site project.
For more information on this file, see
https://docs.djangoproject.com/en/4.2/howto/deployment/asgi/
"""

import os

# Set default settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'emotion_site.settings')

from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from channels.security.websocket import AllowedHostsOriginValidator
import detector.routing

# Get ASGI application
django_asgi_app = get_asgi_application()

# Initialize application with both http and websocket protocol types
application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": AllowedHostsOriginValidator(
        AuthMiddlewareStack(
            URLRouter(
                detector.routing.websocket_urlpatterns
            )
        )
    ),
})
