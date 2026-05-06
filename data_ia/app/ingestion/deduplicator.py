"""
deduplicator.py
---------------
Détecte les doublons avant insertion en base.
Stratégie : même title + company + posted_at = doublon.
"""

import hashlib
import json
from typing import Optional


def compute_fingerprint(offer: dict) -> str:
    """
    Calcule une empreinte unique pour une offre normalisée.
    Utilisée pour détecter les doublons.

    Args:
        offer: offre normalisée (sortie de normalize_offer)

    Returns:
        str: hash MD5 de la combinaison title+company+posted_at
    """
    key = json.dumps({
        "title":      offer.get("title", ""),
        "company":    offer.get("company", ""),
        "posted_at":  offer.get("posted_at", ""),
    }, sort_keys=True)
    return hashlib.md5(key.encode()).hexdigest()


def is_duplicate(fingerprint: str, existing_fingerprints: set) -> bool:
    """
    Vérifie si une offre est déjà présente.

    Args:
        fingerprint: empreinte de l'offre à tester
        existing_fingerprints: ensemble des empreintes déjà en base

    Returns:
        bool: True si doublon
    """
    return fingerprint in existing_fingerprints


def filter_new_offers(offers: list[dict], existing_fingerprints: set) -> tuple[list[dict], int]:
    """
    Filtre une liste d'offres et ne garde que les nouvelles.

    Returns:
        tuple: (liste des nouvelles offres, nb de doublons détectés)
    """
    new_offers = []
    duplicates_count = 0

    for offer in offers:
        fp = compute_fingerprint(offer)
        if is_duplicate(fp, existing_fingerprints):
            duplicates_count += 1
        else:
            offer["_fingerprint"] = fp
            new_offers.append(offer)
            existing_fingerprints.add(fp)

    return new_offers, duplicates_count
