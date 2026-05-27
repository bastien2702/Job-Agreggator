from collections import Counter


def get_location_stats(offers, top_n=15):
    locations = [o.get("location", "").strip() for o in offers if o.get("location")]
    locations = [loc for loc in locations if loc and loc.lower() != "non précisé"]

    counter = Counter(locations)
    return [{"location": loc, "count": count} for loc, count in counter.most_common(top_n)]
