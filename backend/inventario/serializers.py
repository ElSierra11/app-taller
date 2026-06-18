from rest_framework import serializers
from .models import Producto, HistorialPrecio, MovimientoStock


class HistorialPrecioSerializer(serializers.ModelSerializer):
    variacion_porcentaje = serializers.ReadOnlyField()

    class Meta:
        model = HistorialPrecio
        fields = [
            'id',
            'precio_fabrica_anterior',
            'precio_fabrica_nuevo',
            'variacion_porcentaje',
            'fecha_cambio',
            'notas',
        ]


class MovimientoStockSerializer(serializers.ModelSerializer):
    tipo_display = serializers.CharField(source='get_tipo_display', read_only=True)
    producto_codigo = serializers.CharField(source='producto.codigo', read_only=True)
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)

    class Meta:
        model = MovimientoStock
        fields = [
            'id',
            'producto',
            'producto_codigo',
            'producto_nombre',
            'tipo',
            'tipo_display',
            'cantidad',
            'stock_anterior',
            'stock_posterior',
            'notas',
            'fecha',
        ]
        read_only_fields = ['producto', 'stock_anterior', 'stock_posterior', 'fecha']

    def validate_cantidad(self, value):
        if value <= 0:
            raise serializers.ValidationError("La cantidad debe ser mayor a 0.")
        return value


class ProductoSerializer(serializers.ModelSerializer):
    fecha_actualizacion = serializers.DateTimeField(read_only=True)
    fecha_creacion = serializers.DateTimeField(read_only=True)
    precio_total_stock = serializers.ReadOnlyField()

    class Meta:
        model = Producto
        fields = [
            'id',
            'codigo',
            'codigo_proveedor',
            'codigo_barras',
            'nombre',
            'descripcion',
            'categoria',
            'proveedor',
            'precio_fabrica',
            'iva',
            'precio_almacen',
            'stock',
            'stock_minimo',
            'precio_total_stock',
            'notas',
            'activo',
            'fecha_creacion',
            'fecha_actualizacion',
        ]

    def validate_codigo(self, value):
        instance = self.instance
        qs = Producto.objects.filter(codigo=value)
        if instance:
            qs = qs.exclude(pk=instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                f"Ya existe un producto con el código '{value}'."
            )
        return value

    def validate_precio_fabrica(self, value):
        if value <= 0:
            raise serializers.ValidationError("El precio fábrica debe ser mayor a 0.")
        return value

    def validate_precio_almacen(self, value):
        if value <= 0:
            raise serializers.ValidationError("El precio almacén debe ser mayor a 0.")
        return value

    def validate_iva(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError("El IVA debe estar entre 0 y 100.")
        return value

    def validate_stock(self, value):
        if value < 0:
            raise serializers.ValidationError("El stock no puede ser negativo.")
        return value


class ProductoListSerializer(serializers.ModelSerializer):
    """Serializer ligero para listados."""
    precio_total_stock = serializers.ReadOnlyField()

    class Meta:
        model = Producto
        fields = [
            'id',
            'codigo',
            'codigo_proveedor',
            'codigo_barras',
            'nombre',
            'categoria',
            'proveedor',
            'precio_fabrica',
            'iva',
            'precio_almacen',
            'stock',
            'stock_minimo',
            'precio_total_stock',
            'activo',
            'fecha_actualizacion',
        ]
