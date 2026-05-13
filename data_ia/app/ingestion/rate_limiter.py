import time

def wait():
    time.sleep(1)

def is_duplicate(offer, existing_ids):
    if offer["offer_id"] in existing_ids:
        return True
    return False