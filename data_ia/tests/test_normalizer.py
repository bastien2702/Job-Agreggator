"""
test_normalizer.py
------------------
Tests de la fonction normalize_offer.
Requis par la CI GitHub Actions (au moins 1 fonction de normalisation testée).
"""

import pytest
from app.ingestion.normalizer import normalize_offer


# ── Titre ────────────────────────────────────────────────────────────────

def test_normalize_title_strips_whitespace():
    raw = {"title": "  Développeur Python  "}
    result = normalize_offer(raw)
    assert result["title"] == "développeur python"


def test_normalize_title_lowercase():
    raw = {"title": "DATA ENGINEER"}
    result = normalize_offer(raw)
    assert result["title"] == "data engineer"


def test_normalize_title_none_when_missing():
    result = normalize_offer({})
    assert result["title"] is None


# ── Type de contrat ───────────────────────────────────────────────────────

def test_normalize_contract_stage():
    raw = {"contract_type": "STAGE"}
    result = normalize_offer(raw)
    assert result["contract_type"] == "stage"


def test_normalize_contract_alternance():
    raw = {"contract_type": "alternance"}
    result = normalize_offer(raw)
    assert result["contract_type"] == "alternance"


def test_normalize_contract_cdi():
    raw = {"contract_type": "full-time"}
    result = normalize_offer(raw)
    assert result["contract_type"] == "cdi"


# ── Salaire ───────────────────────────────────────────────────────────────

def test_normalize_salary_none_when_missing():
    raw = {"salary": None}
    result = normalize_offer(raw)
    assert result["salary_min"] is None
    assert result["salary_max"] is None


def test_normalize_salary_dict_format():
    raw = {"salary": {"min": 30000, "max": 45000}}
    result = normalize_offer(raw)
    assert result["salary_min"] == 30000
    assert result["salary_max"] == 45000


def test_normalize_salary_string_format():
    raw = {"salary": "30000-45000"}
    result = normalize_offer(raw)
    assert result["salary_min"] == 30000
    assert result["salary_max"] == 45000


# ── Date ──────────────────────────────────────────────────────────────────

def test_normalize_date_iso_format():
    raw = {"posted_at": "2024-01-15T00:00:00Z"}
    result = normalize_offer(raw)
    assert "T" in result["posted_at"]
    assert "2024" in result["posted_at"]


def test_normalize_date_none_when_missing():
    result = normalize_offer({})
    assert result["posted_at"] is None


# ── Localisation ─────────────────────────────────────────────────────────

def test_normalize_location_remote():
    raw = {"location": "full remote"}
    result = normalize_offer(raw)
    assert result["location"] == "Remote"


def test_normalize_location_title_case():
    raw = {"location": "marseille"}
    result = normalize_offer(raw)
    assert result["location"] == "Marseille"


# ── Source ────────────────────────────────────────────────────────────────

def test_normalize_source_always_welovedevs():
    result = normalize_offer({"title": "test"})
    assert result["source"] == "welovedevs"


# ── Raw data conservée ────────────────────────────────────────────────────

def test_normalize_raw_data_preserved():
    raw = {"title": "Dev", "custom_field": "valeur"}
    result = normalize_offer(raw)
    assert result["raw_data"] == raw
