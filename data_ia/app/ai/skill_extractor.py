"""
skill_extractor.py
------------------
Extrait les compétences techniques d'une description d'offre.
Utilise spaCy PhraseMatcher — léger, local, < 50 MB, < 1s/offre.

Contraintes respectées :
  ✓ Modèle < 500 MB
  ✓ Résultat < 5 secondes par offre
  ✓ Pas d'API externe
  ✓ Pas de fine-tuning au démarrage
"""

from __future__ import annotations
import spacy
from spacy.matcher import PhraseMatcher
from app.ai.skills_list import SKILLS

# ── Initialisation du modèle (une seule fois au démarrage) ────────────────
_nlp     = spacy.load("fr_core_news_sm")
_matcher = PhraseMatcher(_nlp.vocab, attr="LOWER")

# Ajoute tous les patterns depuis la liste
_patterns = [_nlp.make_doc(skill) for skill in SKILLS]
_matcher.add("SKILLS", _patterns)

# Map lowercase → forme canonique pour la restitution propre
_skill_lower_map: dict[str, str] = {s.lower(): s for s in SKILLS}


def extract_skills(text: str) -> list[str]:
    """
    Extrait les skills mentionnés dans un texte.

    Args:
        text: description brute de l'offre

    Returns:
        list[str]: liste de skills dédupliqués, forme canonique
    """
    if not text or not text.strip():
        return []

    doc     = _nlp(text[:5000])  # limite à 5000 chars pour garantir < 5s
    matches = _matcher(doc)

    found: set[str] = set()
    for _, start, end in matches:
        span  = doc[start:end].text.lower()
        canon = _skill_lower_map.get(span, span)
        found.add(canon)

    return sorted(found)
