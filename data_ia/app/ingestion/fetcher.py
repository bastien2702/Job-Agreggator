"""
fetcher.py
----------
Récupère les offres depuis l'API WeLoveDevs.
Respecte le rate limit : 1 requête/seconde.
"""

import os
import time
import requests
from typing import Generator

API_BASE  = "https://epi-api.welovedevs.com"
API_KEY   = os.getenv("WELOVEDEVS_API_KEY", "")
PAGE_SIZE = 20


def _headers() -> dict:
    return {
        "Authorization": f"Bearer {API_KEY}",
        "Accept": "application/json",
    }


def fetch_offers(max_pages: int = 10) -> Generator[dict, None, None]:
    """
    Générateur qui yield chaque offre brute page par page.
    Attend 1 seconde entre chaque appel pour respecter le rate limit.

    Args:
        max_pages: nombre maximum de pages à récupérer

    Yields:
        dict: offre brute telle que retournée par l'API
    """
    for page in range(1, max_pages + 1):
        print(f"[fetcher] Récupération page {page}/{max_pages}...")

        try:
            response = requests.get(
                f"{API_BASE}/jobs",
                headers=_headers(),
                params={"page": page, "limit": PAGE_SIZE},
                timeout=10,
            )
            response.raise_for_status()
        except requests.exceptions.RequestException as e:
            print(f"[fetcher] Erreur page {page}: {e}")
            break

        data = response.json()
        offers = data.get("data", data) if isinstance(data, dict) else data

        if not offers:
            print(f"[fetcher] Plus d'offres à la page {page}, arrêt.")
            break

        for offer in offers:
            yield offer

        # ── Rate limit obligatoire : 1 req/sec ──
        time.sleep(1)
