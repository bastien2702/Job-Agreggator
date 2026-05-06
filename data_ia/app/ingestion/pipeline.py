"""
pipeline.py
-----------
Orchestre le processus complet d'ingestion :
  fetch → normalize → deduplicate → extract skills → store

Appelé par le trigger manuel admin via POST /ingest
"""

import os
from app.ingestion.fetcher import fetch_offers
from app.ingestion.normalizer import normalize_offer
from app.ingestion.deduplicator import filter_new_offers, compute_fingerprint
from app.ai.skill_extractor import extract_skills

# En prod, remplace par un vrai appel DB (SQLAlchemy)
_mock_db: list[dict] = []
_known_fingerprints: set = set()


def _save_to_db(offer: dict) -> None:
    """Stub de sauvegarde — à remplacer par SQLAlchemy insert."""
    _mock_db.append(offer)


def run_pipeline(max_pages: int = 5) -> dict:
    """
    Lance le pipeline complet d'ingestion.

    Returns:
        dict: rapport d'ingestion {fetched, inserted, duplicates, errors}
    """
    print("[pipeline] Démarrage de l'ingestion...")

    fetched     = 0
    inserted    = 0
    duplicates  = 0
    errors      = 0

    raw_offers = []

    # ── 1. Fetch ──────────────────────────────────────────────────────
    for raw in fetch_offers(max_pages=max_pages):
        fetched += 1
        try:
            normalized = normalize_offer(raw)
            raw_offers.append(normalized)
        except Exception as e:
            print(f"[pipeline] Erreur normalisation: {e}")
            errors += 1

    # ── 2. Déduplique ─────────────────────────────────────────────────
    new_offers, duplicates = filter_new_offers(raw_offers, _known_fingerprints)

    # ── 3. Extraction skills + sauvegarde ─────────────────────────────
    for offer in new_offers:
        try:
            offer["skills"] = extract_skills(offer.get("description", ""))
            _save_to_db(offer)
            inserted += 1
        except Exception as e:
            print(f"[pipeline] Erreur skill extraction / save: {e}")
            errors += 1

    report = {
        "fetched":    fetched,
        "inserted":   inserted,
        "duplicates": duplicates,
        "errors":     errors,
    }
    print(f"[pipeline] Terminé: {report}")
    return report
