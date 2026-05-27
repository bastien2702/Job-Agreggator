import mysql.connector
from urllib.parse import urlparse

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.config import settings
from app.ingestion.pipeline import run_pipeline
from app.analytics.skill_trends import get_skill_trends
from app.analytics.location_stats import get_location_stats
from app.analytics.salary_stats import get_salary_stats
from app.analytics.contract_trends import get_contract_trends
from app.ai.evaluator import evaluate_offer
from app.ai.skill_extractor import extract_skills

app = FastAPI(title="JobAero — Data & IA API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def _get_offers_from_db() -> list[dict]:
    parsed = urlparse(settings.database_url)
    conn = mysql.connector.connect(
        host=parsed.hostname or "database",
        port=parsed.port or 3306,
        user=parsed.username or "root",
        password=parsed.password or "",
        database=parsed.path.lstrip("/") or "job_aggregator",
    )
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM offers")
    rows = cursor.fetchall()
    cursor.close()
    conn.close()

    for row in rows:
        desc = row.get("description") or ""
        row["skills"] = extract_skills(desc) if desc else []

    return rows


# ── Health ────────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"service": "JobAero Data IA", "status": "ok"}


# ── Pipeline ──────────────────────────────────────────────────────────────────

@app.post("/pipeline/run")
def trigger_pipeline(pages: int = 200):
    result = run_pipeline(pages=pages)
    return {"message": "Pipeline terminé", **result}


# ── Analytics ─────────────────────────────────────────────────────────────────

@app.get("/analyze/skills")
def skills_endpoint(top: int = 89):
    try:
        offers = _get_offers_from_db()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"DB inaccessible : {e}")
    return {"data": get_skill_trends(offers, top_n=top), "total_offers": len(offers)}


@app.get("/analyze/salaries")
def salaries_endpoint():
    try:
        offers = _get_offers_from_db()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"DB inaccessible : {e}")
    stats = get_salary_stats(offers)
    return {"data": stats, "total_offers": len(offers)}


@app.get("/analyze/locations")
def locations_endpoint(top: int = 15):
    try:
        offers = _get_offers_from_db()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"DB inaccessible : {e}")
    return {"data": get_location_stats(offers, top_n=top), "total_offers": len(offers)}


@app.get("/analyze/contracts")
def contracts_endpoint():
    try:
        offers = _get_offers_from_db()
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"DB inaccessible : {e}")
    return {"data": get_contract_trends(offers), "total_offers": len(offers)}


# ── IA ────────────────────────────────────────────────────────────────────────

class ExtractRequest(BaseModel):
    text: str


class EvaluateRequest(BaseModel):
    offer: dict
    candidate_skills: list[str]


@app.post("/ai/extract-skills")
def extract_endpoint(body: ExtractRequest):
    skills = extract_skills(body.text)
    return {"skills": skills, "count": len(skills)}


@app.post("/ai/evaluate")
def evaluate_endpoint(body: EvaluateRequest):
    offer = body.offer
    if not offer.get("skills"):
        desc = offer.get("description", "")
        offer["skills"] = extract_skills(desc) if desc else []
    result = evaluate_offer(offer, body.candidate_skills)
    return {"data": result}
