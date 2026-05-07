from app.ingestion.normalizer import normalize_offer

def test_normalize_title():
    offer = {"title": "  Développeur Python  "}
    result = normalize_offer(offer)
    assert result["title"] == "Développeur Python"

def test_normalize_contrat():
    offer = {"contrat": "Ce modèle de contrat de travail s'inscrit dans le cadre d'une relation."}
    result = normalize_offer(offer)
    assert offer["contrat"]