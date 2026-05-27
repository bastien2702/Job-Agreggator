CONTRACT_MAP = {
    "INTERNSHIP": "Stage",
    "APPRENTICESHIP": "Alternance",
    "FULL_TIME": "CDI",
    "PART_TIME": "CDI",
    "PARTTIME": "CDI",
    "PERMANENT": "CDI",
    "CDI": "CDI",
    "CDD": "CDD",
    "FIXEDTERM": "CDD",
    "FIXED_TERM": "CDD",
    "FREELANCE": "Freelance",
    "CONTRACTOR": "Freelance",
    "TEMPORARY": "CDD",
    "INTERNSHIP": "Stage",
    "INTERN": "Stage",
    "APPRENTICESHIP": "Alternance",
    "APPRENTICE": "Alternance",
}


def _map_contract(raw) -> str:
    if not raw:
        return "Non précisé"
    key = str(raw).upper().replace("-", "_").replace(" ", "_")
    return CONTRACT_MAP.get(key, raw)


def normalize_offer(offer):
    offer["title"] = (offer.get("title") or "Sans titre").strip()

    raw_contract = None
    if offer.get("contractTypes"):
        raw_contract = offer["contractTypes"][0]
    elif offer.get("contractType"):
        raw_contract = offer["contractType"]
    offer["contract_type"] = _map_contract(raw_contract)

    details = offer.get("details") or {}
    salary = details.get("salary") or {}
    offer["salary_min"] = salary.get("min")
    offer["salary_max"] = salary.get("max")

    if offer.get("formattedPlaces"):
        offer["location"] = offer["formattedPlaces"][0].split(",")[0].strip()
    elif not offer.get("location"):
        offer["location"] = "Non précisé"

    if "id" in offer:
        offer["offer_id"] = offer["id"]

    if offer.get("descriptionPreview"):
        offer["description"] = offer["descriptionPreview"].strip()
    elif not offer.get("description"):
        offer["description"] = ""

    small = offer.get("smallCompany") or {}
    company = small.get("companyName") or (offer.get("company") or {})
    if isinstance(company, dict):
        company = company.get("name", "Inconnue")
    offer["company"] = (company or "Inconnue").strip()

    if "publishDate" in offer:
        offer["date"] = offer["publishDate"]

    if offer.get("skillsList"):
        offer["skills"] = [s["name"] for s in offer["skillsList"]]

    return offer