from collections import Counter


def get_contract_trends(offers: list) -> list:
    types = [o.get("contract_type", "").strip() for o in offers if o.get("contract_type")]
    types = [t for t in types if t and t.lower() not in ("non précisé", "")]
    counter = Counter(types)
    return [{"type": t, "count": c} for t, c in counter.most_common()]
