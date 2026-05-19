def evaluate_offer(offer: dict, candidate_skills: list[str]) -> dict:
    raw_skills = offer.get("skills") or []
    if isinstance(raw_skills, str):
        raw_skills = [s.strip() for s in raw_skills.split(",") if s.strip()]

    offer_skills_lower = [s.lower() for s in raw_skills]
    candidate_set = {s.lower() for s in candidate_skills}

    matched = [s for s in raw_skills if s.lower() in candidate_set]
    missing = [s for s in raw_skills if s.lower() not in candidate_set]

    total = len(offer_skills_lower)
    score = round(len(matched) / total * 100, 1) if total > 0 else 0.0

    level = "Excellent" if score >= 80 else "Bon" if score >= 50 else "Partiel" if score >= 25 else "Faible"

    return {
        "score": score,
        "level": level,
        "matched_skills": matched,
        "missing_skills": missing,
        "total_required": total,
    }
