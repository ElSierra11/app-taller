from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from .models import Producto, HistorialPrecio


@receiver(pre_save, sender=Producto)
def detectar_cambio_precio_fabrica(sender, instance, **kwargs):
    """
    Antes de guardar un Producto, verifica si cambió el precio_fabrica.
    Si cambió, almacena el precio anterior en el instance para usarlo en post_save.
    """
    if instance.pk:
        try:
            old = Producto.objects.get(pk=instance.pk)
            if old.precio_fabrica != instance.precio_fabrica:
                instance._precio_cambio = True
                instance._precio_anterior = old.precio_fabrica
            else:
                instance._precio_cambio = False
        except Producto.DoesNotExist:
            instance._precio_cambio = False
    else:
        instance._precio_cambio = False


@receiver(post_save, sender=Producto)
def registrar_historial_precio(sender, instance, created, **kwargs):
    """
    Después de guardar, si hubo cambio de precio_fabrica crea el registro
    de historial automáticamente.
    """
    if not created and getattr(instance, '_precio_cambio', False):
        HistorialPrecio.objects.create(
            producto=instance,
            precio_fabrica_anterior=instance._precio_anterior,
            precio_fabrica_nuevo=instance.precio_fabrica,
        )
