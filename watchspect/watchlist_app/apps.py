from django.apps import AppConfig


class WatchlistAppConfig(AppConfig):
    name = 'watchlist_app'

    def ready(self):
        from watchlist_app import signals  # noqa: F401
