# Documentation Data & IA — JobAero

## 1. Vue d'ensemble

Le service **Data/IA** de JobAero est une API REST développée en **Python** avec le framework **FastAPI**. Il est responsable de trois fonctions principales :

1. **Ingestion** : Récupération et normalisation des offres d'emploi depuis l'API WeLoveDevs
2. **Analytics** : Analyse statistique des offres (compétences, salaires, localisations, contrats)
3. **IA** : Extraction de compétences par NLP et évaluation de la compatibilité candidat/offre

**URL de développement** : http://localhost:8001  
**Documentation interactive** : http://localhost:8001/docs (Swagger UI auto-générée par FastAPI)  
**Dossier source** : `data_ia/`

---

## 2. Stack technique

| Technologie | Version | Rôle |
|---|---|---|
| Python | 3.12 | Langage de développement |
| FastAPI | - | Framework API REST asynchrone |
| uvicorn | - | Serveur ASGI |
| httpx | - | Requêtes HTTP vers WeLoveDevs API |
| mysql-connector-python | - | Connexion à MySQL |
| spaCy | - | NLP — extraction de compétences |
| pydantic | - | Validation des données entrantes |
| pytest | 9.x | Tests |

---

## 3. Structure des fichiers

```
data_ia/
├── Dockerfile
├── requirements.txt
├── app/
│   ├── __init__.py
│   ├── main.py                   # Point d'entrée FastAPI
│   ├── config.py                 # Paramètres (Pydantic BaseSettings)
│   ├── ingestion/
│   │   ├── fetcher.py            # Appels API WeLoveDevs
│   │   ├── normalizer.py         # Normalisation des données brutes
│   │   ├── pipeline.py           # Orchestration du pipeline complet
│   │   ├── deduplicator.py       # Détection des doublons
│   │   └── rate_limiter.py       # Limitation des requêtes
│   ├── analytics/
│   │   ├── skill_trends.py       # Tendances des compétences
│   │   ├── salary_stats.py       # Statistiques salariales
│   │   ├── location_stats.py     # Répartition géographique
│   │   └── contract_trends.py    # Répartition par type de contrat
│   └── ai/
│       ├── skill_extractor.py    # Extraction NLP (spaCy)
│       ├── evaluator.py          # Évaluation candidat/offre
│       └── skills_list.py        # Liste de référence des compétences
├── docs/
│   ├── ADR-003-ai-feature.md     # Architecture Decision Record — IA
│   └── ADR-004-data-feature.md   # Architecture Decision Record — Data
└── tests/
    ├── test_fetcher.py
    ├── test_normalizer.py
    ├── test_skill_extractor.py
    └── test_evaluator.py
```

---

## 4. Endpoints API

| Méthode | Route | Description |
|---------|-------|-------------|
| GET | `/` | Health check |
| POST | `/pipeline/run?pages=N` | Lance le pipeline d'ingestion (N pages) |
| GET | `/analyze/skills?top=N` | Top N compétences des offres |
| GET | `/analyze/salaries` | Statistiques salariales (min, max, moyenne, médiane) |
| GET | `/analyze/locations?top=N` | Top N localisations des offres |
| GET | `/analyze/contracts` | Répartition par type de contrat |
| POST | `/ai/extract-skills` | Extraction de compétences depuis un texte |
| POST | `/ai/evaluate` | Évaluation de compatibilité candidat/offre |

---

## 5. Pipeline d'ingestion

### Source de données

Les offres proviennent de l'**API WeLoveDevs** (`https://epi-api.welovedevs.com/v1`), une plateforme d'offres d'emploi pour développeurs. L'accès est authentifié via une clé API (`WELOVEDEVS_API_KEY`).

### Étapes du pipeline (`pipeline.py`)

```
1. fetch_offers(page)
   └─ Appel HTTP vers WeLoveDevs API (89 offres par page)
   └─ Boucle sur plusieurs pages jusqu'à épuisement ou limite atteinte

2. normalize_offer(raw)
   └─ Extraction du titre, société, localisation
   └─ Mapping du type de contrat (INTERNSHIP → Stage, FULL_TIME → CDI...)
   └─ Formatage du salaire (min/max en texte "X€ - Y€")
   └─ Extraction de la description (descriptionPreview)

3. _offer_exists(cursor, title, company)
   └─ Vérification doublon par (title, company) en base
   └─ Si existant → skip (l'offre n'est pas réinsérée)

4. _categorize(title, description)
   └─ Classification par regex sur le contenu textuel
   └─ 5 catégories : DevOps & Cloud, Data Science/IA, UI/UX & Frontend, Web Engineering, Opérations Aéro
   └─ Score de pertinence : 90 (senior/cloud/architecte) ou 70 (standard)

5. _insert_offer(cursor, offer)
   └─ INSERT INTO offers (avec toutes les colonnes IA)

6. conn.commit() + time.sleep(1)
   └─ Commit par page + pause d'1 seconde entre les pages (rate limiting)
```

### Déclenchement

Le pipeline est déclenché :
- **Via l'API** : `POST /pipeline/run?pages=3`
- **Via le backend Node.js** : `POST /ingestion/run` (proxy vers le service data_ia)
- **Via l'interface admin** du frontend

### Réponse

```json
{
  "message": "Pipeline terminé",
  "inserted": 245,
  "skipped": 12,
  "errors": 0
}
```

---

## 6. Normalisation des données (`normalizer.py`)

### Mapping des types de contrat

| Valeur WeLoveDevs | Valeur normalisée |
|-------------------|-------------------|
| `INTERNSHIP` | Stage |
| `APPRENTICESHIP` | Alternance |
| `FULL_TIME` / `PERMANENT` | CDI |
| `FIXED_TERM` / `CDD` | CDD |
| `FREELANCE` / `CONTRACTOR` | Freelance |

### Extraction de la localisation

La localisation est extraite depuis `formattedPlaces[0]` (première ville listée). Le texte est découpé au premier `,` pour ne garder que la ville principale.

---

## 7. Analytics

### Tendances des compétences (`skill_trends.py`)

Compte les occurrences de chaque compétence dans le champ `skills` de toutes les offres. Retourne le top N sous forme `[{skill, count}]`.

### Statistiques salariales (`salary_stats.py`)

Extrait les fourchettes salariales depuis le texte (regex sur les nombres > 1000€). Calcule :
- Minimum, Maximum, Moyenne, Médiane
- Nombre d'offres avec salaire renseigné

### Répartition géographique (`location_stats.py`)

Compte les offres par ville. Exclut les valeurs `"Non précisé"`. Retourne le top N localisations.

### Répartition par contrat (`contract_trends.py`)

Agrège les offres par `contract_type`. Retourne la distribution complète.

---

## 8. Module IA

### Extraction de compétences — spaCy (`skill_extractor.py`)

Utilise le modèle **spaCy** `fr_core_news_sm` (français) avec un `PhraseMatcher` :

```python
_nlp = spacy.load("fr_core_news_sm")
_matcher = PhraseMatcher(_nlp.vocab, attr="LOWER")
_matcher.add("SKILLS", [_nlp.make_doc(skill) for skill in SKILLS])
```

La liste `SKILLS` (dans `skills_list.py`) contient les compétences de référence. Le matching est insensible à la casse (`LOWER`). Les compétences trouvées sont dédoublonnées (set).

**Endpoint** :
```
POST /ai/extract-skills
Body: { "text": "Je maîtrise Python, Docker et Kubernetes..." }
Response: { "skills": ["Python", "Docker", "Kubernetes"], "count": 3 }
```

### Évaluation candidat/offre (`evaluator.py`)

Compare les compétences d'un candidat avec celles requises par une offre :

```python
score = round(len(matched) / total * 100, 1)
level = "Excellent" (≥80%) | "Bon" (≥50%) | "Partiel" (≥25%) | "Faible" (<25%)
```

Retourne :
- `score` : pourcentage de compatibilité
- `level` : niveau en texte
- `matched_skills` : compétences correspondantes
- `missing_skills` : compétences manquantes
- `total_required` : nombre total de compétences requises

**Endpoint** :
```
POST /ai/evaluate
Body: {
  "offer": { "skills": ["Python", "Docker"], "description": "..." },
  "candidate_skills": ["Python", "React"]
}
Response: { "data": { "score": 50.0, "level": "Bon", ... } }
```

---

## 9. Configuration (`config.py`)

Les paramètres sont gérés via `pydantic.BaseSettings` et lus depuis les variables d'environnement :

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | URL MySQL (`mysql://user:pass@host:port/db`) |
| `WELOVEDEVS_API_KEY` | Clé API WeLoveDevs |

---

## 10. Tests

```bash
cd data_ia
pip install -r requirements.txt
pytest tests/ -v
```

Fichiers de test :
- `tests/test_fetcher.py` — Tests du module de récupération API
- `tests/test_normalizer.py` — Tests de la normalisation des données
- `tests/test_skill_extractor.py` — Tests de l'extraction NLP
- `tests/test_evaluator.py` — Tests de l'évaluateur candidat/offre

---

## 11. Lancer en développement

```bash
cd data_ia
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m spacy download fr_core_news_sm
uvicorn app.main:app --reload --port 8001
```

La documentation interactive Swagger est disponible sur http://localhost:8001/docs.

---

## 12. Variables d'environnement

```env
DATABASE_URL=mysql://root:<mot_de_passe>@localhost:3306/job_aggregator
WELOVEDEVS_API_KEY=<clé_api>
```
