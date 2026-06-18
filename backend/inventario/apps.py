from django.apps import AppConfig


class InventarioConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'inventario'
    verbose_name = 'Inventario de Repuestos'

    def ready(self):
        # Conecta las señales al arrancar la app
        import inventario.signals  # noqa: F401
