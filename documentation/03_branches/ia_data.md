# Branche `ia/data`

## Objectif

Développer le service Python de collecte, normalisation et analyse des offres d'emploi, avec extraction de compétences par NLP et statistiques analytiques.

---

## Ce qui a été fait

### Structure du projet

```
data_ia/
├── app/
│   ├── main.py               # Point d'entrée FastAPI
│   ├── config.py             # Variables d'environnement
│   ├── ingestion/
│   │   ├── fetcher.py        # Récupération depuis WeLoveDevs API
│   │   ├── normalizer.py     # Normalisation des offres brutes
│   │   ├── pipeline.py       # Orchestration du pipeline complet
│   │   ├── deduplicator.py   # Détection des doublons en BDD
│   │   └── rate_limiter.py   # Limitation de débit des requêtes API
│   ├── ai/
│   │   ├── skill_extractor.py # Extraction de compétences (spaCy)
│   │   └── skills_list.py    # Liste de référence des compétences
│   └── analytics/
│       ├── skill_trends.py   # Tendances des compétences demandées
│       └── salary_stats.py   # Statistiques salariales
├── tests/
│   ├── test_fetcher.py
│   ├── test_normalizer.py
│   ├── test_skill_extractor.py
│   └── test_evaluator.py
├── Dockerfile
├── requirements.txt
└── .env
```

### Pipeline d'ingestion

```
fetch_offers(page)
    ↓ Récupère les offres brutes depuis WeLoveDevs
normalize_offer(raw)
    ↓ Normalise titre, société, localisation, contrat, salaire
_offer_exists(title, company)
    ↓ Vérifie les doublons (titre + société) en MySQL
_insert_offer(offer)
    ↓ Insère dans MySQL si nouvelle offre
wait()
    ↓ Rate limiter entre requêtes (respect des limites API)
```

### Endpoints FastAPI

| Endpoint | Méthode | Description |
|----------|---------|-------------|
| `/` | GET | Health check |
| `/pipeline/run?pages=N` | POST | Lance le pipeline (N pages d'offres) |
| `/analyze/skills` | GET | Top compétences extraites des offres |
| `/analyze/salaries` | GET | Statistiques salariales (min/max/médiane) |
| `/analyze/locations` | GET | Répartition géographique des offres |
| `/analyze/contracts` | GET | Répartition par type de contrat |
| `/ai/extract-skills` | POST | Extraction NLP depuis un texte libre |
| `/ai/evaluate` | POST | Évaluation compatibilité candidat/offre |

### Extraction de compétences (NLP)

- Utilisation de **spaCy** pour l'analyse linguistique
- `skill_extractor.py` compare les tokens du texte à la `skills_list.py` (liste de compétences techniques de référence)
- Résultat : liste de compétences avec fréquences

### Analytics

- **`skill_trends.py`** : agrège les compétences les plus demandées sur l'ensemble des offres en BDD
- **`salary_stats.py`** : parse les fourchettes salariales textuelles et calcule les statistiques

---

## Technologies utilisées

| Package | Usage |
|---------|-------|
| `fastapi` | Framework API REST |
| `mysql-connector-python` | Connexion MySQL |
| `spacy` | NLP extraction de compétences |
| `requests` / `httpx` | Appels API WeLoveDevs |
| `pytest` | Tests unitaires |

---

## Tests

```bash
cd data_ia
pytest tests/ -v
```

---

## Lancer manuellement le pipeline

```bash
# Via curl (service lancé via Docker Compose)
curl -X POST "http://localhost:8001/pipeline/run?pages=3"
```
