import spacy
from spacy.matcher import PhraseMatcher
from app.ai.skills_list import SKILLS

def extract_skills(text):
    nlp = spacy.load("fr_core_news_sm")
    matcher = PhraseMatcher(nlp.vocab, attr="LOWER")
    patterns = [nlp.make_doc(skill) for skill in SKILLS]
    matcher.add("SKILLS", patterns)
    doc = nlp(text)
    matches = matcher(doc)
    found_skills = []
    for match_id, start, end in matches:
        found_skills.append(doc[start:end].text)
    return list(set(found_skills))