from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from watchlist_app.models import Review, WatchList
from watchlist_app.ratings import recalculate_ratings


def _refresh(movie_id):
    # Skipped when the movie itself is going away (cascade delete).
    movie = WatchList.objects.filter(pk=movie_id).first()
    if movie is not None:
        recalculate_ratings(movie)


@receiver(post_save, sender=Review)
def review_saved(sender, instance, **kwargs):
    _refresh(instance.watchlist_id)


@receiver(post_delete, sender=Review)
def review_deleted(sender, instance, **kwargs):
    _refresh(instance.watchlist_id)



# This file was made by a coding agent
