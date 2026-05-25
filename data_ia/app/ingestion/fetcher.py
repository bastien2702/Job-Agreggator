import httpx
from app.config import settings

def fetch_offers(page=1):
    url = "https://epi-api.welovedevs.com/v1"
    headers = {"X-API-Key": settings.welovedevs_api_key}
    params = {"page": page, "size": 20}
    response = httpx.get(url, headers=headers, params=params, timeout=15.0)
    response.raise_for_status()
    data = response.json()
    return data.get("values", [])

def fetch_all_offers(max_pages=10):
    all_offers = []
    for page in range(1, max_pages + 1):
        try:
            offers = fetch_offers(page=page)
            if not offers:
                break
            all_offers.extend(offers)
            if len(offers) < 20:
                break
        except Exception:
            break
    return all_offers
