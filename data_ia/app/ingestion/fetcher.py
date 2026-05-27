import httpx
from app.config import settings

PAGE_SIZE = 89


def fetch_offers(page=1):
    url = "https://epi-api.welovedevs.com/v1"
    headers = {"X-Api-Key": settings.welovedevs_api_key}
    params = {"page": page, "size": PAGE_SIZE}
    response = httpx.get(url, headers=headers, params=params, timeout=15.0)
    response.raise_for_status()
    data = response.json()
    return data.get("values") or data.get("jobs") or data.get("data") or []


def fetch_all_offers(max_pages=200):
    all_offers = []
    for page in range(1, max_pages + 1):
        try:
            offers = fetch_offers(page=page)
            if not offers:
                break
            all_offers.extend(offers)
            if len(offers) < PAGE_SIZE:
                break
        except Exception:
            break
    return all_offers
