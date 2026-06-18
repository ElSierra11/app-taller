from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProductoViewSet, HistorialPrecioViewSet, MovimientoStockViewSet

router = DefaultRouter()
router.register(r'productos', ProductoViewSet, basename='producto')
router.register(r'historial', HistorialPrecioViewSet, basename='historial')
router.register(r'movimientos', MovimientoStockViewSet, basename='movimiento')

urlpatterns = [
    path('', include(router.urls)),
]
