from app.ai.skill_extractor import extract_skills

def test_extract_known_skills():
    text = "Nous cherchons un dev Python avec Docker et React"
    result = extract_skills(text)
    assert "Python" in result
    assert "Docker" in result
    assert "React" in result

def test_extract_no_skills():
    text = "Bonjour comment allez vous"
    result = extract_skills(text)
    assert result == []

def test_extract_no_duplicates():
    text = "Python et encore Python et Python"
    result = extract_skills(text)
    assert result.count("Python") == 1