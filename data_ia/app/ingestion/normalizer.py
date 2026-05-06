"""
normalizer.py
-------------
Nettoie et standardise les offres brutes avant stockage.
C'est cette fonction qui est testée dans la CI.
"""

import re
from datetime import datetime
from typing import Optional


CONTRACT_MAP = {
    "stage":        "stage",
    "internship":   "stage",
    "alternance":   "alternance",
    "apprentissage":"alternance",
    "cdi":          "cdi",
    "full-time":    "cdi",
    "cdd":          "cdd",
    "part-time":    "cdd",
    "freelance":    "freelance",
}


def _clean_text(value: Optional[str]) -> Optional[str]:
    """Strip whitespace et lowercase."""
    if value is None:
        return None
    return value.strip().lower()


def _normalize_contract(raw: Optional[str]) -> Optional[str]:
    """Mappe les types de contrat vers un ensemble standard."""
    if raw is None:
        return None
    key = raw.strip().lower()
    return CONTRACT_MAP.get(key, key)


def _normalize_location(raw: Optional[str]) -> Optional[str]:
    """Nettoie la localisation, détecte 'Remote'."""
    if raw is None:
        return None
    cleaned = raw.strip()
    if re.search(r"remote|télétravail|teletravail", cleaned, re.IGNORECASE):
        return "Remote"
    return cleaned.title()


def _normalize_salary(raw) -> tuple[Optional[int], Optional[int]]:
    """
    Extrait salary_min et salary_max depuis différents formats.
    Retourne (None, None) si indisponible.
    """
    if raw is None:
        return None, None

    # Format dict {"min": 30000, "max": 45000}
    if isinstance(raw, dict):
        return raw.get("min"), raw.get("max")

    # Format string "30000-45000" ou "30K-45K"
    if isinstance(raw, str):
        raw = raw.replace("k", "000").replace("K", "000")
        numbers = re.findall(r"\d+", raw)
        if len(numbers) >= 2:
            return int(numbers[0]), int(numbers[1])
        if len(numbers) == 1:
            return int(numbers[0]), None

    # Format int direct
    if isinstance(raw, (int, float)):
        return int(raw), None

    return None, None


def _normalize_date(raw: Optional[str]) -> Optional[str]:
    """Convertit en ISO 8601. Retourne None si invalide."""
    if raw is None:
        return None
    try:
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        return dt.isoformat()
    except (ValueError, AttributeError):
        return raw


def normalize_offer(raw: dict) -> dict:
    """
    Fonction principale de normalisation.
    Prend une offre brute et retourne un dict propre prêt à stocker.

    Args:
        raw: offre brute depuis l'API WeLoveDevs

    Returns:
        dict: offre normalisée
    """
    salary_min, salary_max = _normalize_salary(
        raw.get("salary") or raw.get("remuneration")
    )

    return {
        "title":          _clean_text(raw.get("title") or raw.get("name")),
        "description":    (raw.get("description") or "").strip(),
        "company":        _clean_text(raw.get("company") or raw.get("poster")),
        "location":       _normalize_location(raw.get("location") or raw.get("city")),
        "contract_type":  _normalize_contract(raw.get("contract_type") or raw.get("contractType")),
        "posted_at":      _normalize_date(raw.get("posted_at") or raw.get("createdAt") or raw.get("date")),
        "salary_min":     salary_min,
        "salary_max":     salary_max,
        "source":         "welovedevs",
        "raw_data":       raw,
    }
