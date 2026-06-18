from django.contrib import admin
from .models import Producto, HistorialPrecio, MovimientoStock


@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = [
        'codigo', 'codigo_proveedor', 'nombre', 'categoria',
        'precio_fabrica', 'iva', 'precio_almacen', 'activo', 'fecha_actualizacion'
    ]
    list_filter = ['categoria', 'activo']
    search_fields = ['codigo', 'codigo_proveedor', 'nombre']
    list_editable = ['activo']
    readonly_fields = ['fecha_creacion', 'fecha_actualizacion']
    ordering = ['-fecha_actualizacion']


@admin.register(HistorialPrecio)
class HistorialPrecioAdmin(admin.ModelAdmin):
    list_display = [
        'producto', 'precio_fabrica_anterior', 'precio_fabrica_nuevo',
        'variacion_porcentaje', 'fecha_cambio'
    ]
    list_filter = ['fecha_cambio']
    search_fields = ['producto__codigo', 'producto__nombre']
    readonly_fields = ['fecha_cambio']

    def variacion_porcentaje(self, obj):
        return f"{obj.variacion_porcentaje}%"
    variacion_porcentaje.short_description = "Variación %"


@admin.register(MovimientoStock)
class MovimientoStockAdmin(admin.ModelAdmin):
    list_display = [
        'producto', 'tipo', 'cantidad', 'stock_anterior', 'stock_posterior', 'fecha'
    ]
    list_filter = ['tipo', 'fecha']
    search_fields = ['producto__codigo', 'producto__nombre', 'notas']
    readonly_fields = ['stock_anterior', 'stock_posterior', 'fecha']

