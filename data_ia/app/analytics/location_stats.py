"""
location_stats.py
-----------------
Compte les offres par ville/région.
Alimente la carte ou le classement géographique du dashboard.
"""

from collections import Counter


def compute_location_stats(offers: list[dict], top_n: int = 15) -> list[dict]:
    """
    Retourne les N villes avec le plus d'offres.

    Args:
        offers: liste d'offres normalisées
        top_n:  nombre de villes à retourner

    Returns:
        list[dict]: [{"location": "Paris", "count": 120}, ...]
    """
    counter: Counter = Counter()

    for offer in offers:
        loc = offer.get("location")
        if loc:
            counter[loc] += 1

    return [
        {"location": loc, "count": count}
        for loc, count in counter.most_common(top_n)
    ]
