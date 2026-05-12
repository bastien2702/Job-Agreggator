def normalize_offer(offer):
    if "title" in offer:
        offer["title"] = offer["title"].strip()

    if "contractTypes" in offer and offer["contractTypes"]:
        offer["contract_type"] = offer["contractTypes"][0].strip().lower()

    if "details" in offer and "salary" in offer["details"]:
        offer["salary_min"] = offer["details"]["salary"].get("min", None)
        offer["salary_max"] = offer["details"]["salary"].get("max", None)
    else:
        offer["salary_min"] = None
        offer["salary_max"] = None

    if "formattedPlaces" in offer and offer["formattedPlaces"]:
        offer["location"] = offer["formattedPlaces"][0].split(",")[0].strip()

    if "id" in offer:
        offer["offer_id"] = offer["id"]

    if "descriptionPreview" in offer:
        offer["description"] = offer["descriptionPreview"].strip()

    if "smallCompany" in offer:
        offer["company"] = offer["smallCompany"]["companyName"].strip()

    if "publishDate" in offer:
        offer["date"] = offer["publishDate"]
    
    if "skillsList" in offer:
        offer["skills"] = [s["name"] for s in offer["skillsList"]]
    
    return offer