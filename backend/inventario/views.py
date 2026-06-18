import io
from datetime import datetime

from django.db import transaction
from django.http import HttpResponse
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .exports import generate_excel, generate_pdf
from .models import Producto, HistorialPrecio, MovimientoStock
from .serializers import (
    ProductoSerializer,
    ProductoListSerializer,
    HistorialPrecioSerializer,
    MovimientoStockSerializer,
)


class ProductoViewSet(viewsets.ModelViewSet):
    """
    ViewSet CRUD completo para Producto.

    Endpoints adicionales:
      GET  /api/productos/{id}/historial/        — historial de precios
      POST /api/productos/{id}/movimiento/       — registrar entrada o salida de stock
      GET  /api/productos/{id}/movimientos/      — historial de movimientos de stock
      GET  /api/productos/categorias/            — lista de categorías únicas
      GET  /api/productos/proveedores/           — lista de proveedores únicos
      GET  /api/productos/export_excel/          — descarga Excel
      GET  /api/productos/export_pdf/            — descarga PDF
    """

    serializer_class = ProductoSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['categoria']
    search_fields = ['codigo', 'codigo_proveedor', 'codigo_barras', 'nombre', 'categoria', 'proveedor']
    ordering_fields = ['nombre', 'precio_fabrica', 'precio_almacen', 'stock', 'fecha_actualizacion']

    def get_queryset(self):
        qs = Producto.objects.filter(activo=True).order_by('-fecha_actualizacion')
        bajo_stock = self.request.query_params.get('bajo_stock')
        if bajo_stock == 'true':
            from django.db.models import F
            qs = qs.filter(stock__lt=F('stock_minimo'))
        return qs

    def get_serializer_class(self):
        if self.action == 'list':
            return ProductoListSerializer
        return ProductoSerializer

    def perform_destroy(self, instance):
        """Soft delete — marca como inactivo en vez de borrar."""
        instance.activo = False
        instance.save()

    # ------------------------------------------------------------------ #
    #  Acción: historial de precios de un producto específico             #
    # ------------------------------------------------------------------ #

    @action(detail=True, methods=['get'], url_path='historial')
    def historial(self, request, pk=None):
        producto = self.get_object()
        qs = producto.historial_precios.all().order_by('-fecha_cambio')
        serializer = HistorialPrecioSerializer(qs, many=True)
        return Response(serializer.data)

    # ------------------------------------------------------------------ #
    #  Acción: registrar movimiento de stock (entrada / salida)           #
    # ------------------------------------------------------------------ #

    @action(detail=True, methods=['post'], url_path='movimiento')
    def registrar_movimiento(self, request, pk=None):
        producto = self.get_object()
        serializer = MovimientoStockSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        tipo = serializer.validated_data['tipo']
        cantidad = serializer.validated_data['cantidad']
        notas = serializer.validated_data.get('notas', '')

        if tipo == MovimientoStock.TIPO_SALIDA and cantidad > producto.stock:
            return Response(
                {'error': f'Stock insuficiente. Stock actual: {producto.stock} u.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            stock_anterior = producto.stock
            if tipo == MovimientoStock.TIPO_ENTRADA:
                producto.stock += cantidad
            else:
                producto.stock -= cantidad
            producto.save(update_fields=['stock'])

            movimiento = MovimientoStock.objects.create(
                producto=producto,
                tipo=tipo,
                cantidad=cantidad,
                stock_anterior=stock_anterior,
                stock_posterior=producto.stock,
                notas=notas,
            )

        return Response(
            {
                'movimiento': MovimientoStockSerializer(movimiento).data,
                'stock_actual': producto.stock,
            },
            status=status.HTTP_201_CREATED
        )

    # ------------------------------------------------------------------ #
    #  Acción: historial de movimientos de stock                         #
    # ------------------------------------------------------------------ #

    @action(detail=True, methods=['get'], url_path='movimientos')
    def movimientos(self, request, pk=None):
        producto = self.get_object()
        qs = producto.movimientos.all().order_by('-fecha')
        serializer = MovimientoStockSerializer(qs, many=True)
        return Response(serializer.data)

    # ------------------------------------------------------------------ #
    #  Acción: categorías únicas                                          #
    # ------------------------------------------------------------------ #

    @action(detail=False, methods=['get'], url_path='categorias')
    def categorias(self, request):
        cats = (
            Producto.objects
            .filter(activo=True)
            .values_list('categoria', flat=True)
            .distinct()
            .order_by('categoria')
        )
        return Response(list(cats))

    # ------------------------------------------------------------------ #
    #  Acción: proveedores únicos                                         #
    # ------------------------------------------------------------------ #

    @action(detail=False, methods=['get'], url_path='proveedores')
    def proveedores(self, request):
        provs = (
            Producto.objects
            .filter(activo=True)
            .exclude(proveedor='')
            .values_list('proveedor', flat=True)
            .distinct()
            .order_by('proveedor')
        )
        return Response(list(provs))

    # ------------------------------------------------------------------ #
    #  Acción: exportar Excel                                             #
    # ------------------------------------------------------------------ #

    @action(detail=False, methods=['get'], url_path='export_excel')
    def export_excel(self, request):
        qs = self._get_filtered_queryset(request)
        wb = generate_excel(qs)

        filename = f"inventario_{datetime.now().strftime('%Y%m%d_%H%M')}.xlsx"
        response = HttpResponse(
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        wb.save(response)
        return response

    # ------------------------------------------------------------------ #
    #  Acción: exportar PDF                                               #
    # ------------------------------------------------------------------ #

    @action(detail=False, methods=['get'], url_path='export_pdf')
    def export_pdf(self, request):
        qs = self._get_filtered_queryset(request)
        buffer = generate_pdf(qs)

        filename = f"inventario_{datetime.now().strftime('%Y%m%d_%H%M')}.pdf"
        response = HttpResponse(buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response

    # ------------------------------------------------------------------ #
    #  Helpers                                                            #
    # ------------------------------------------------------------------ #

    def _get_filtered_queryset(self, request):
        """Aplica los mismos filtros del listado a la exportación."""
        qs = Producto.objects.filter(activo=True).order_by('-fecha_actualizacion')
        categoria = request.query_params.get('categoria')
        bajo_stock = request.query_params.get('bajo_stock')
        search = request.query_params.get('search')
        if categoria:
            qs = qs.filter(categoria=categoria)
        if bajo_stock == 'true':
            from django.db.models import F
            qs = qs.filter(stock__lt=F('stock_minimo'))
        if search:
            qs = qs.filter(
                nombre__icontains=search
            ) | qs.filter(
                codigo__icontains=search
            ) | qs.filter(
                codigo_proveedor__icontains=search
            ) | qs.filter(
                codigo_barras__icontains=search
            ) | qs.filter(
                proveedor__icontains=search
            )
        return qs


class HistorialPrecioViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet de solo lectura para ver todo el historial global de cambios de precio."""

    queryset = HistorialPrecio.objects.select_related('producto').order_by('-fecha_cambio')
    serializer_class = HistorialPrecioSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['producto']
    search_fields = ['producto__codigo', 'producto__nombre']


class MovimientoStockViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet de solo lectura para todos los movimientos de stock globales."""

    queryset = MovimientoStock.objects.select_related('producto').order_by('-fecha')
    serializer_class = MovimientoStockSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['producto', 'tipo']
    search_fields = ['producto__codigo', 'producto__nombre']
