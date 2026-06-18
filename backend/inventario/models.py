from django.db import models


class Producto(models.Model):
    codigo = models.CharField(
        max_length=100,
        unique=True,
        verbose_name="Código interno"
    )
    codigo_proveedor = models.CharField(
        max_length=100,
        blank=True,
        verbose_name="Código proveedor/fabricante"
    )
    nombre = models.CharField(max_length=255, verbose_name="Nombre")
    descripcion = models.TextField(blank=True, verbose_name="Descripción")
    categoria = models.CharField(max_length=100, verbose_name="Categoría")
    proveedor = models.CharField(
        max_length=200,
        blank=True,
        verbose_name="Proveedor"
    )
    precio_fabrica = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        verbose_name="Precio fábrica (sin IVA)"
    )
    iva = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=19.00,
        verbose_name="IVA (%)"
    )
    precio_almacen = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        verbose_name="Precio almacén (con IVA)"
    )
    stock = models.IntegerField(
        default=0,
        verbose_name="Stock actual"
    )
    stock_minimo = models.PositiveIntegerField(
        default=5,
        verbose_name="Stock mínimo"
    )
    codigo_barras = models.CharField(
        max_length=100,
        blank=True,
        verbose_name="Código de barras"
    )
    notas = models.TextField(blank=True, verbose_name="Notas")
    activo = models.BooleanField(default=True, verbose_name="Activo")
    fecha_creacion = models.DateTimeField(
        auto_now_add=True,
        verbose_name="Fecha creación"
    )
    fecha_actualizacion = models.DateTimeField(
        auto_now=True,
        verbose_name="Última actualización"
    )

    class Meta:
        verbose_name = "Producto"
        verbose_name_plural = "Productos"
        ordering = ['-fecha_actualizacion']

    def __str__(self):
        return f"{self.codigo} — {self.nombre}"

    @property
    def precio_total_stock(self):
        """Valor total del stock: precio_almacen × stock."""
        return float(self.precio_almacen) * self.stock


class HistorialPrecio(models.Model):
    producto = models.ForeignKey(
        Producto,
        on_delete=models.CASCADE,
        related_name='historial_precios',
        verbose_name="Producto"
    )
    precio_fabrica_anterior = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        verbose_name="Precio anterior"
    )
    precio_fabrica_nuevo = models.DecimalField(
        max_digits=14,
        decimal_places=2,
        verbose_name="Precio nuevo"
    )
    fecha_cambio = models.DateTimeField(
        auto_now_add=True,
        verbose_name="Fecha del cambio"
    )
    notas = models.TextField(blank=True, verbose_name="Notas")

    class Meta:
        verbose_name = "Historial de Precio"
        verbose_name_plural = "Historial de Precios"
        ordering = ['-fecha_cambio']

    def __str__(self):
        return f"{self.producto.codigo} — {self.fecha_cambio.strftime('%Y-%m-%d %H:%M')}"

    @property
    def variacion_porcentaje(self):
        """Calcula el porcentaje de variación entre el precio anterior y el nuevo."""
        if self.precio_fabrica_anterior and self.precio_fabrica_anterior != 0:
            variacion = (
                (self.precio_fabrica_nuevo - self.precio_fabrica_anterior)
                / self.precio_fabrica_anterior
            ) * 100
            return round(float(variacion), 2)
        return 0


class MovimientoStock(models.Model):
    TIPO_ENTRADA = 'entrada'
    TIPO_SALIDA = 'salida'
    TIPO_CHOICES = [
        (TIPO_ENTRADA, 'Entrada'),
        (TIPO_SALIDA, 'Salida'),
    ]

    producto = models.ForeignKey(
        Producto,
        on_delete=models.CASCADE,
        related_name='movimientos',
        verbose_name="Producto"
    )
    tipo = models.CharField(
        max_length=10,
        choices=TIPO_CHOICES,
        verbose_name="Tipo de movimiento"
    )
    cantidad = models.PositiveIntegerField(verbose_name="Cantidad")
    stock_anterior = models.IntegerField(verbose_name="Stock anterior")
    stock_posterior = models.IntegerField(verbose_name="Stock posterior")
    notas = models.TextField(blank=True, verbose_name="Notas")
    fecha = models.DateTimeField(auto_now_add=True, verbose_name="Fecha")

    class Meta:
        verbose_name = "Movimiento de Stock"
        verbose_name_plural = "Movimientos de Stock"
        ordering = ['-fecha']

    def __str__(self):
        return (
            f"{self.get_tipo_display()} {self.cantidad} u. "
            f"— {self.producto.codigo} ({self.fecha.strftime('%Y-%m-%d')})"
        )
