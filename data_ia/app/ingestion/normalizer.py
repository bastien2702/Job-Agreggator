def normalize_offer(offer):
    if "title" in offer:
        offer["title"] = offer["title"].strip()
    if "contrat" in offer:
        offer["contrat"] = offer["contrat"].strip().lower()
    if "salary" not in offer or offer["salary"] is None:
        offer["salary"] = None
    if "location" in offer:
        offer["location"] = offer["location"].strip()
    return offer