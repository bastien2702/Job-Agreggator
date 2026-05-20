import logging
from urllib.parse import urlparse

import mysql.connector

from app.config import settings
from app.ingestion.fetcher import fetch_offers
from app.ingestion.normalizer import normalize_offer
from app.ingestion.rate_limiter import wait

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


def _insert_offer(cursor, offer: dict) -> None:
    salary_min = offer.get("salary_min")
    salary_max = offer.get("salary_max")
    if salary_min and salary_max:
        salary = f"{salary_min}€ - {salary_max}€"
    elif salary_min:
        salary = f"{salary_min}€"
    else:
        salary = "Non précisé"

    cursor.execute(
        """INSERT INTO offers (title, company, location, contract_type, salary, description, source)
           VALUES (%s, %s, %s, %s, %s, %s, %s)""",
        (
            offer.get("title") or "Sans titre",
            offer.get("company") or "Inconnue",
            offer.get("location") or "Non précisé",
            offer.get("contract_type") or "Non précisé",
            salary,
            offer.get("description") or "",
            "welovedevs",
        ),
    )


def run_pipeline(pages: int = 1) -> dict:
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
                continue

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
                    wait()

                except Exception as e:
                    logger.warning("Erreur traitement offre : %s", e)
                    errors += 1

        conn.commit()
    except Exception as e:
        conn.rollback()
        logger.error("Erreur pipeline, rollback : %s", e)
        errors += 1
    finally:
        cursor.close()
        conn.close()

    return {"inserted": inserted, "skipped": skipped, "errors": errors}
