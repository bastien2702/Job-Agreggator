# JobAero — Agrégateur d'Offres d'Emploi

Plateforme full-stack d'agrégation et de recommandation d'offres d'emploi dans le secteur aéronautique et tech, avec chatbot IA intégré (Grok xAI), authentification Clerk et pipeline de données Python.

---

## Architecture

```
jobaggregator/
├── frontend/        # React + Vite (port 8080)
├── backend/         # Node.js / Express (port 3000)
├── data_ia/         # FastAPI + Python / spaCy (port 8001)
├── Bd.sql           # Schéma MySQL initial
└── docker-compose.yml
```

### Services Docker

| Service   | Image / Build    | Port   | Rôle                                      |
|-----------|-----------------|--------|-------------------------------------------|
| `backend` | Node.js          | 3000   | API REST, auth Clerk, chatbot Grok        |
| `frontend`| React + Nginx    | 8080   | Interface utilisateur                     |
| `data_ia` | FastAPI + Python | 8001   | Ingestion WeLoveDevs, catégorisation spaCy|
| `database`| MySQL 8          | 3306   | Stockage offres, utilisateurs, candidatures|

---

## Prérequis

- Docker & Docker Compose
- Node.js 20+ (développement local)
- Python 3.11+ (développement local)
- Compte [Clerk](https://clerk.com) (authentification)
- Clé API [xAI](https://console.x.ai) (chatbot Grok)
- Clé API [WeLoveDevs](https://welovedevs.com) (offres)

---

## Installation

### 1. Cloner le dépôt

```bash
git clone https://github.com/EpitechBachelorPromo2028/B-YEP-200-MAR-2-1-jobaggregator-4.git
cd B-YEP-200-MAR-2-1-jobaggregator-4
```

### 2. Configurer les variables d'environnement

#### `backend/.env`

```env
PORT=3000

# Base de données MySQL
DB_HOST=database
DB_USER=root
DB_PASSWORD=<votre_mot_de_passe>
DB_NAME=job_aggregator

# Clerk
CLERK_SECRET_KEY=<sk_...>
CLERK_WEBHOOK_SECRET=<whsec_...>

# xAI Grok API (https://console.x.ai)
XAI_API_KEY=<xai-...>

# WeLoveDevs
WELOVEDEVS_API_KEY=<votre_clé>
```

#### `data_ia/app/ai/.env`

```env
WELOVEDEVS_API_KEY=<votre_clé>
DATABASE_URL=mysql://root:<password>@database:3306/job_aggregator
SECRET_KEY=<votre_secret>
```

#### `.env` (racine, pour Docker Compose)

```env
DB_PASSWORD=<votre_mot_de_passe>
```

### 3. Lancer avec Docker Compose

```bash
docker compose up --build
```

L'application sera disponible sur :
- Frontend : http://localhost:8080
- Backend API : http://localhost:3000
- Data IA API : http://localhost:8001

---

## Base de données

Le schéma est initialisé automatiquement au premier démarrage via `Bd.sql`.

### Tables

#### `users`
| Colonne      | Type          | Description                        |
|-------------|---------------|------------------------------------|
| `id`         | INT PK        | Identifiant interne                |
| `clerk_id`   | VARCHAR(255)  | ID utilisateur Clerk (unique)      |
| `email`      | VARCHAR(255)  | Email (unique)                     |
| `role`       | ENUM          | `user` ou `admin`                  |
| `personality`| VARCHAR(50)   | Profil couleur (vert, bleu, etc.)  |
| `created_at` | TIMESTAMP     | Date de création                   |

#### `offers`
| Colonne          | Type         | Description                         |
|-----------------|--------------|-------------------------------------|
| `id`             | INT PK       | Identifiant                         |
| `title`          | VARCHAR(255) | Intitulé du poste                   |
| `company`        | VARCHAR(255) | Entreprise                          |
| `location`       | VARCHAR(255) | Localisation                        |
| `contract_type`  | VARCHAR(50)  | CDI, CDD, Stage, Alternance…        |
| `salary`         | VARCHAR(100) | Rémunération                        |
| `description`    | TEXT         | Description complète                |
| `source`         | VARCHAR(100) | Source (ex: `welovedevs`)           |
| `ai_category`    | VARCHAR(100) | Catégorie IA (Data Science, DevOps…)|
| `relevance_score`| INT          | Score de pertinence (0–100)         |
| `ai_summary`     | TEXT         | Résumé généré par l'IA              |
| `created_at`     | TIMESTAMP    | Date d'import                       |

#### `applications`
| Colonne     | Type      | Description                      |
|-------------|-----------|----------------------------------|
| `id`        | INT PK    | Identifiant                      |
| `user_id`   | INT FK    | Référence `users.id`             |
| `offer_id`  | INT FK    | Référence `offers.id`            |
| `applied_at`| TIMESTAMP | Date de candidature              |

---

## API Backend

Base URL : `http://localhost:3000`

### Offres

| Méthode | Route          | Description                                       |
|---------|----------------|---------------------------------------------------|
| GET     | `/offres`       | Liste paginée avec filtres (search, location, contract_type, category) |
| GET     | `/offres/:id`   | Détail d'une offre                                |

**Paramètres GET `/offres` :**
- `search` — recherche texte (titre, entreprise, description)
- `location` — filtre par ville
- `contract_type` — type de contrat
- `category` — catégorie IA
- `page` / `limit` — pagination
- `sort_by` — `color` (par catégorie) ou `date`

### Chatbot IA (Grok xAI)

| Méthode | Route              | Description                            |
|---------|--------------------|----------------------------------------|
| POST    | `/chat/message`    | Envoie un message au chatbot JobBot    |
| POST    | `/chat/analyze-cv` | Analyse un CV PDF avec l'IA            |

**POST `/chat/message` :**
```json
{
  "messages": [
    { "role": "user", "content": "Je cherche un stage en data science" }
  ]
}
```
Réponse :
```json
{
  "reply": "Voici ce que j'ai trouvé...",
  "offers": [{ "id": 1, "title": "Data Scientist", "company": "Airbus", ... }]
}
```

Le chatbot intègre un système RAG : lorsqu'une question contient des mots-clés emploi, il interroge la base MySQL pour enrichir la réponse avec des offres réelles.

**POST `/chat/analyze-cv` :**
- Corps : `multipart/form-data` avec le champ `cv` (fichier PDF)
- Réponse : `{ "analysis": "Points forts, axes d'amélioration..." }`

### Candidatures

| Méthode | Route                    | Description                    |
|---------|--------------------------|--------------------------------|
| GET     | `/applications`          | Candidatures de l'utilisateur  |
| POST    | `/applications`          | Postuler à une offre           |
| DELETE  | `/applications/:offerId` | Retirer une candidature        |

### Utilisateurs & Auth

| Méthode | Route            | Description                        |
|---------|------------------|------------------------------------|
| GET     | `/users/me`      | Profil de l'utilisateur connecté   |
| PATCH   | `/users/me`      | Modifier son profil                |
| POST    | `/webhooks/clerk`| Webhook Clerk (création de compte) |

### Administration

| Méthode | Route         | Description               |
|---------|---------------|---------------------------|
| GET     | `/admin/users`| Liste tous les utilisateurs|
| DELETE  | `/admin/users/:id` | Supprimer un utilisateur |

---

## Pipeline IA (data_ia)

Service FastAPI qui :
1. Récupère les offres depuis l'API WeLoveDevs
2. Catégorise chaque offre avec spaCy (NLP)
3. Calcule un score de pertinence
4. Génère un résumé court
5. Insère les données en base MySQL

Endpoint : `POST http://localhost:8001/ingest`

---

## Authentification

L'authentification est gérée par [Clerk](https://clerk.com) :
- Les utilisateurs se connectent via l'interface Clerk (email, OAuth)
- À la création, un webhook Clerk notifie le backend qui crée l'entrée en base
- Les routes protégées vérifient le JWT Clerk dans le header `Authorization: Bearer <token>`

---

## Développement local (sans Docker)

### Backend

```bash
cd backend
npm install
cp .env.example .env   # puis remplir les variables
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Data IA

```bash
cd data_ia
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

---

## Tests

```bash
# Backend
cd backend
npm test
```

Les tests couvrent les middlewares d'authentification, de gestion d'erreurs et d'anti-spam.

---

## Stack technique

| Couche      | Technologie                               |
|-------------|-------------------------------------------|
| Frontend    | React, Vite, Clerk React SDK              |
| Backend     | Node.js, Express 5, mysql2, Clerk SDK     |
| IA Chatbot  | xAI Grok (`grok-3-mini`) via API REST     |
| Data / NLP  | FastAPI, spaCy, pandas, WeLoveDevs API    |
| Base de données | MySQL 8                               |
| Auth        | Clerk (JWT + Webhooks)                    |
| Infra       | Docker, Docker Compose, Nginx             |
