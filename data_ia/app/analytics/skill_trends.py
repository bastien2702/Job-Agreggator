from collections import Counter


def get_skill_trends(offers, top_n=20):
    all_skills = []
    for o in offers:
        skills = o.get("skills") or []
        if isinstance(skills, str):
            skills = [s.strip() for s in skills.split(",") if s.strip()]
        all_skills.extend(skills)

    counter = Counter(all_skills)
    return [{"skill": skill, "count": count} for skill, count in counter.most_common(top_n)]
