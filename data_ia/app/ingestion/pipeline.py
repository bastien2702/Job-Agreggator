import logging
import time
from urllib.parse import urlparse

import mysql.connector

from app.config import settings
from app.ingestion.fetcher import fetch_offers
from app.ingestion.normalizer import normalize_offer


logger = logging.getLogger(__name__)


def _get_db_connection():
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
        "SELECT id FROM offers WHERE title = %s AND company = %s",
        (title, company),
    )
    return cursor.fetchone() is not None


def _categorize(title: str, description: str) -> dict:
    import re
    content = f"{title} {description}".lower()
    if re.search(r'devops|cloud|kubernetes|docker|infra|sre|terraform|ansible|ci.?cd|helm|gitlab.?ci', content):
        category = "DevOps & Cloud"
    elif re.search(r'data|machine.?learning|deep.?learning|\bia\b|nlp|datascience|data.?science|data.?engineer|analyst|mlops|pytorch|tensorflow|spark|pandas', content):
        category = "Data Science / IA"
    elif re.search(r'frontend|front.?end|react|vue|angular|ux|ui|design|figma|css|html|svelte|next.?js|nuxt', content):
        category = "UI/UX & Frontend"
    elif re.search(r'fullstack|full.?stack|node|backend|back.?end|api|php|java|golang|ruby|symfony|django|spring|fastapi|express|laravel|kotlin|scala', content):
        category = "Web Engineering"
    else:
        category = "Opérations Aéro"
    score = 90 if re.search(r'cloud|api|microservice|senior|lead|architecte', content) else 70
    return {"category": category, "score": score, "summary": f"Poste en {category}. Profil recherché : {title}."}


def _insert_offer(cursor, offer: dict) -> None:
    salary_min = offer.get("salary_min")
    salary_max = offer.get("salary_max")
    if salary_min and salary_max:
        salary = f"{salary_min}€ - {salary_max}€"
    elif salary_min:
        salary = f"{salary_min}€"
    else:
        salary = "Non précisé"

    ai = _categorize(offer.get("title") or "", offer.get("description") or "")

    cursor.execute(
        """INSERT INTO offers (title, company, location, contract_type, salary, description, source, ai_category, relevance_score, ai_summary)
           VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
        (
            offer.get("title") or "Sans titre",
            offer.get("company") or "Inconnue",
            offer.get("location") or "Non précisé",
            offer.get("contract_type") or "Non précisé",
            salary,
            offer.get("description") or "",
            "welovedevs",
            ai["category"],
            ai["score"],
            ai["summary"],
        ),
    )


PAGE_SIZE = 89


def run_pipeline(pages: int = 200) -> dict:
    inserted = 0
    skipped = 0
    errors = 0

    try:
        conn = _get_db_connection()
        cursor = conn.cursor()
    except Exception as e:
        logger.error("Connexion DB impossible : %s", e)
        return {"inserted": 0, "skipped": 0, "errors": 1, "detail": str(e)}

    try:
        for page in range(1, pages + 1):
            try:
                raw_offers = fetch_offers(page=page)
            except Exception as e:
                logger.warning("Erreur fetch page %d : %s", page, e)
                errors += 1
                break

            if not raw_offers:
                break

            for raw in raw_offers:
                try:
                    offer = normalize_offer(raw)
                    title = offer.get("title") or "Sans titre"
                    company = offer.get("company") or "Inconnue"

                    if _offer_exists(cursor, title, company):
                        skipped += 1
                        continue

                    _insert_offer(cursor, offer)
                    inserted += 1

                except Exception as e:
                    logger.warning("Erreur traitement offre : %s", e)
                    errors += 1

            conn.commit()
            logger.info("Page %d terminée : %d insérées, %d skippées", page, inserted, skipped)

            if len(raw_offers) < PAGE_SIZE:
                break

            time.sleep(1)
    except Exception as e:
        conn.rollback()
        logger.error("Erreur pipeline, rollback : %s", e)
        errors += 1
    finally:
        cursor.close()
        conn.close()

    return {"inserted": inserted, "skipped": skipped, "errors": errors}
