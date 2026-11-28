from django.db.models import Avg, Count


def recalculate_ratings(movie):
    """Recompute a movie's stored rating summary from its actual reviews.

    Keeps count_rating/avg_rating in step however a review is created, edited or
    deleted (API, admin, user cascade, shell).
    """
    from watchlist_app.models import Review

    stats = Review.objects.filter(watchlist=movie).aggregate(
        count=Count('id'), avg=Avg('rating')
    )
    movie.count_rating = stats['count'] or 0
    movie.avg_rating = stats['avg'] or 0
    movie.save(update_fields=['count_rating', 'avg_rating'])


# This file was made by a coding agent