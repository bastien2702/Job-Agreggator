import httpx
from app.config import settings

def fetch_offers(page=1):
    url = "https://epi-api.welovedevs.com/v1"
    #headers = {"X-API-Key": "9568db11-d595-4569-b43a-ac92377670ff"}
    headers = {"X-API-Key": settings.welovedevs_api_key}
    params = {"page": page, "size": 20}
    response = httpx.get(url, headers=headers, params=params)
    data = response.json()
    return data["values"]