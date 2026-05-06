"""
skill_trends.py
---------------
Calcule les skills les plus demandés sur l'ensemble des offres.
Alimente le widget "Top Skills" du dashboard.
"""

from collections import Counter


def compute_skill_trends(offers: list[dict], top_n: int = 10) -> list[dict]:
    """
    Retourne les N skills les plus fréquents dans les offres.

    Args:
        offers: liste d'offres normalisées (avec champ 'skills')
        top_n:  nombre de skills à retourner

    Returns:
        list[dict]: [{"skill": "Python", "count": 42}, ...]
    """
    counter: Counter = Counter()

    for offer in offers:
        skills = offer.get("skills", [])
        counter.update(skills)

    return [
        {"skill": skill, "count": count}
        for skill, count in counter.most_common(top_n)
    ]
