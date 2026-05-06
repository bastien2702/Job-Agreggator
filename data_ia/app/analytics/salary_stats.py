"""
salary_stats.py
---------------
Calcule les statistiques salariales par type de contrat.
Alimente le widget dashboard côté frontend.
"""

from statistics import mean, median
from collections import defaultdict
from typing import Any


def compute_salary_stats(offers: list[dict]) -> dict[str, Any]:
    """
    Calcule moyenne, médiane, min et max salaires par type de contrat.

    Args:
        offers: liste d'offres normalisées depuis la DB

    Returns:
        dict: stats groupées par contract_type
    """
    buckets: dict[str, list[int]] = defaultdict(list)

    for offer in offers:
        s_min = offer.get("salary_min")
        s_max = offer.get("salary_max")
        ctype = offer.get("contract_type", "inconnu")

        # Utilise la moyenne min/max comme valeur représentative
        if s_min is not None and s_max is not None:
            buckets[ctype].append((s_min + s_max) // 2)
        elif s_min is not None:
            buckets[ctype].append(s_min)

    result: dict[str, Any] = {}
    for ctype, salaries in buckets.items():
        if salaries:
            result[ctype] = {
                "count":   len(salaries),
                "mean":    round(mean(salaries)),
                "median":  round(median(salaries)),
                "min":     min(salaries),
                "max":     max(salaries),
            }

    return result
