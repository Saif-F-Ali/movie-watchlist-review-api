import django_filters

from watchlist_app.models import WatchList


class WatchListFilter(django_filters.FilterSet):
    # `?min_rating=4` keeps the movies whose average is 4.0 or better. Ratings
    # are aggregated into avg_rating, so a threshold is the whole scale:
    # 3 (3+), 4 (4+), 5 (5.0 only).
    min_rating = django_filters.NumberFilter(
        field_name='avg_rating', lookup_expr='gte', min_value=0, max_value=5
    )

    class Meta:
        model = WatchList
        fields = ['min_rating']

# This file was made by a coding agent