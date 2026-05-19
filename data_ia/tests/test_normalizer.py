from app.ingestion.normalizer import normalize_offer

def test_normalize_title():
    offer = {"title": "  Développeur Python  "}
    result = normalize_offer(offer)
    assert result["title"] == "Développeur Python"

def test_normalize_contrat():
    offer = {"contractTypes": ["Stage"]}
    result = normalize_offer(offer)
    assert result["contract_type"] == "stage"

def test_normalize_salary():
    offer = {}
    result = normalize_offer(offer)
    assert result["salary_min"] is None


def test_normalize_location():
   offer = {"formattedPlaces": ["Lille, France"]}
   result = normalize_offer(offer)
   assert result["location"] == "Lille"

def test_normalize_description():
    offer = {"descriptionPreview": "  Dev Python  "}
    result = normalize_offer(offer)
    assert result["description"] == "Dev Python"

def test_normalize_company():
    offer = {"smallCompany": {"companyName": "  Sensefuel  "}}
    result = normalize_offer(offer)
    assert result["company"] == "Sensefuel"

def test_normalize_skills():
    offer = {"skillsList": [{"name": "Python"}, {"name": "Docker"}]}
    result = normalize_offer(offer)
    assert result["skills"] == ["Python", "Docker"]