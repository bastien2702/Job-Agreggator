import mysql.connector
from urllib.parse import urlparse

from app.config import settings
from app.ingestion.fetcher import fetch_offers
from app.ingestion.normalizer import normalize_offer
from app.ingestion.deduplicator import is_duplicate
from app.ingestion.rate_limiter import wait
from app.ai.skill_extractor import extract_skills


def _get_connection():
    parsed = urlparse(settings.database_url)
    return mysql.connector.connect(
        host=parsed.hostname or "database",
        port=parsed.port or 3306,
        user=parsed.username or "root",
        password=parsed.password or "",
        database=parsed.path.lstrip("/") or "job_aggregator",
    )


def _offer_exists(cursor, title: str, company: str) -> bool:
    cursor.execute(
        "SELECT id FROM offers WHERE title = %s AND company = %s LIMIT 1",
        (title, company),
    )
    return cursor.fetchone() is not None


def _insert_offer(cursor, offer: dict) -> None:
    skills = offer.get("skills", [])
    skills_str = ", ".join(skills) if isinstance(skills, list) else (skills or "")

    salary = None
    if offer.get("salary_min") and offer.get("salary_max"):
        salary = f"{offer['salary_min']}€ - {offer['salary_max']}€"
    elif offer.get("salary_min"):
        salary = f"{offer['salary_min']}€+"

    cursor.execute(
        """
        INSERT INTO offers (title, company, location, contract_type, salary, description, source)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """,
        (
            offer.get("title", "Sans titre"),
            offer.get("company", "Inconnue"),
            offer.get("location", "Non précisé"),
            offer.get("contract_type", "Non précisé"),
            salary or "Non précisé",
            offer.get("description", ""),
            "welovedevs",
        ),
    )


def run_pipeline(pages: int = 1) -> dict:
    conn = _get_connection()
    cursor = conn.cursor()
    existing_ids: set = set()
    inserted = 0
    skipped = 0
    errors = 0

    try:
        for page in range(1, pages + 1):
            raw_offers = fetch_offers(page=page)

            for raw in raw_offers:
                try:
                    wait()
                    offer = normalize_offer(raw)

                    if is_duplicate(offer, existing_ids):
                        skipped += 1
                        continue

                    existing_ids.add(offer.get("offer_id"))

                    if _offer_exists(cursor, offer.get("title", ""), offer.get("company", "")):
                        skipped += 1
                        continue

                    desc = offer.get("description", "")
                    if desc and not offer.get("skills"):
                        offer["skills"] = extract_skills(desc)

                    _insert_offer(cursor, offer)
                    conn.commit()
                    inserted += 1

                except Exception:
                    errors += 1
                    continue

    finally:
        cursor.close()
        conn.close()

    return {"inserted": inserted, "skipped": skipped, "errors": errors}
