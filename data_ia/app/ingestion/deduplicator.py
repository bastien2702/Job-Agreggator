def is_duplicate(offer: dict, existing_ids: set) -> bool:
    return offer.get("offer_id") in existing_ids
