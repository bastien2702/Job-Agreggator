import spacy
from spacy.matcher import PhraseMatcher
from app.ai.skills_list import SKILLS

_nlp = spacy.load("fr_core_news_sm")
_matcher = PhraseMatcher(_nlp.vocab, attr="LOWER")
_matcher.add("SKILLS", [_nlp.make_doc(skill) for skill in SKILLS])


def extract_skills(text: str) -> list[str]:
    doc = _nlp(text)
    matches = _matcher(doc)
    return list({doc[start:end].text for _, start, end in matches})
