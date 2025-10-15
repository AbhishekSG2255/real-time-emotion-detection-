from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
]
# WebSocket URL patterns are defined in detector/routing.py