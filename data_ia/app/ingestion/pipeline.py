from app.ingestion.fetcher import fetch_offers
from app.ingestion.normalizer import normalize_offer
from app.ingestion.rate_limiter import wait
from app.ingestion.deduplicator import is_duplicate

def run_pipeline():
    offers = fetch_offers()
    existing_ids = set()
    
    for offer in offers:
        wait()
        normalized = normalize_offer(offer)
        if not is_duplicate(normalized, existing_ids):
            existing_ids.add(normalized["offer_id"])
            # stocker l'offre → sera fait par le backend
