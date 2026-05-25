# Architecture Technique — JobAero

## 1. Vue d'ensemble

JobAero est une application multi-services conteneurisée via Docker Compose. Elle repose sur quatre services distincts qui communiquent entre eux :

```
┌──────────────────────────────────────────────────────────┐
│                      Utilisateur                          │
└───────────────────────────┬──────────────────────────────┘
                            │ HTTPS
┌───────────────────────────▼──────────────────────────────┐
│           Frontend — React + Vite (Port 8080)             │
│  Servi par Nginx en production                            │
│  Authentification via Clerk SDK React                     │
│  Carte interactive via Leaflet.js / react-leaflet         │
└──────────────┬────────────────────────────┬──────────────┘
               │ REST API                   │ Webhooks
┌──────────────▼──────────┐    ┌────────────▼─────────────┐
│  Backend — Express.js   │    │   Clerk (Auth SaaS)       │
│  Node.js  (Port 3000)   │◄───│   /webhooks/clerk         │
└──────────────┬──────────┘    └──────────────────────────┘
               │ mysql2
┌──────────────▼──────────────────────────────────────────┐
│            MySQL 8 — Base de données (Port 3306)         │
│            Tables : users, offers                        │
└──────────────┬──────────────────────────────────────────┘
               │ mysql-connector-python
┌──────────────▼──────────────────────────────────────────┐
│        Data/IA — FastAPI Python (Port 8001)              │
│        Ingestion WeLoveDevs + Analytics + IA             │
└─────────────────────────────────────────────────────────┘
```

---

## 2. Services Docker

Le fichier `docker-compose.yml` orchestre 4 conteneurs :

| Service    | Technologie         | Port | Rôle |
|------------|---------------------|------|------|
| `frontend` | React + Nginx       | 8080 | Interface utilisateur |
| `backend`  | Node.js + Express   | 3000 | API REST + Chatbot |
| `data_ia`  | Python + FastAPI    | 8001 | Ingestion des offres + IA |
| `database` | MySQL 8             | 3306 | Stockage persistant |

---

## 3. Frontend — React + Vite

### Stack

- **Framework** : React 18 avec Vite comme bundler
- **Routing** : react-router-dom v6
- **Auth** : `@clerk/clerk-react` — gestion des sessions, tokens JWT rafraîchis toutes les 50 minutes
- **Carte** : `leaflet` + `react-leaflet` pour la vue cartographique des offres
- **HTTP** : `fetch` natif via le fichier `src/api.js`
- **Build de production** : Nginx sert le dossier `dist/`

### Pages

| Route | Composant | Accès |
|-------|-----------|-------|
| `/` | `Home` | Public |
| `/offres` | `Offres` | Public |
| `/offres/:id` | `OfferDetail` | Public |
| `/carte` | `MapView` | Public |
| `/chat` | `Chat` (Fruti) | Public |
| `/cv-bot` | `CVBot` | Public |
| `/quiz` | `Quiz` | Public |
| `/dashboard` | `Dashboard` | Connecté |
| `/profil` | `Profile` | Connecté |
| `/admin` | `Admin` | Admin uniquement |
| `/login` | `Login` | Non connecté |
| `/register` | `Register` | Non connecté |

### Authentification

L'app utilise **Clerk** pour l'auth. Le composant racine `App.jsx` est enveloppé dans `<ClerkProvider>`. Le rôle de l'utilisateur (`user`, `admin`) est stocké dans les `publicMetadata` Clerk et lu côté frontend via `useUser()`.

---

## 4. Backend — Node.js + Express

### Stack

- **Runtime** : Node.js
- **Framework** : Express 5
- **DB** : `mysql2` en mode pool de connexions
- **Auth** : `@clerk/backend` pour valider les JWT Clerk
- **Rate limiting** : `express-rate-limit` (middleware `Spam.js`)
- **Upload** : `multer` (buffer mémoire uniquement, jamais disque)
- **PDF** : `pdf-parse` pour extraire le texte des CV
- **LLM** : Groq API (`llama-3.3-70b-versatile`) via `fetch`
- **Webhooks** : `svix` pour valider les signatures des webhooks Clerk

### Routes API

```
POST /webhooks/clerk          → Synchronisation des utilisateurs Clerk → MySQL
GET  /offres                  → Liste des offres (filtres : search, location, contract_type, category, page)
GET  /offres/:id              → Détail d'une offre
GET  /admin                   → Dashboard admin (réservé rôle admin)
POST /ingestion/run           → Déclenche le pipeline Python Data/IA
POST /chat/message            → Chatbot Fruti (RAG offres + LLM Groq)
POST /chat/analyze-cv         → Analyse PDF de CV via Groq
GET  /cv                      → Routes CV utilisateur
```

### Chatbot Fruti — Logique RAG

1. Le frontend envoie un tableau de messages `[{role, content}]`
2. Le backend détecte si le dernier message contient des mots-clés emploi (`cherche`, `offre`, `job`, `stage`...)
3. Si oui → requête SQL sur la table `offers` pour trouver des offres correspondantes (LIKE sur title/description)
4. Les offres trouvées sont injectées dans le `system_prompt` envoyé à Groq
5. Groq (`llama-3.3-70b-versatile`) génère la réponse
6. Le backend retourne `{ reply, offers }` au frontend

---

## 5. Base de données — MySQL 8

### Schéma

**Table `users`**

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | INT AUTO_INCREMENT | Clé primaire |
| `clerk_id` | VARCHAR(255) UNIQUE | Identifiant Clerk |
| `email` | VARCHAR(255) UNIQUE | Email de l'utilisateur |
| `role` | ENUM('user', 'admin') | Rôle sur la plateforme |
| `personality` | VARCHAR(50) | Résultat du quiz (couleur de personnalité) |
| `created_at` | TIMESTAMP | Date de création |

**Table `offers`**

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | INT AUTO_INCREMENT | Clé primaire |
| `title` | VARCHAR(255) | Intitulé du poste |
| `company` | VARCHAR(255) | Nom de l'entreprise |
| `location` | VARCHAR(255) | Localisation |
| `contract_type` | VARCHAR(50) | CDI, CDD, Stage, Alternance... |
| `salary` | VARCHAR(100) | Fourchette salariale (texte) |
| `description` | TEXT | Description du poste |
| `source` | VARCHAR(100) | Source de l'offre (ex: `welovedevs`) |
| `ai_category` | VARCHAR(100) | Catégorie IA attribuée |
| `relevance_score` | INT | Score de pertinence (0-100) |
| `ai_summary` | TEXT | Résumé généré par IA |
| `created_at` | TIMESTAMP | Date d'ingestion |

> Pour la carte interactive, deux colonnes `latitude (DECIMAL 10,8)` et `longitude (DECIMAL 11,8)` sont ajoutées à la table `offers`.

---

## 6. Data/IA — Python FastAPI

### Stack

- **Framework** : FastAPI
- **DB** : `mysql-connector-python`
- **NLP** : spaCy (extraction de compétences)
- **Source données** : API WeLoveDevs

### Pipeline d'ingestion

```
fetch_offers(page)         → Récupère les offres brutes depuis WeLoveDevs
       ↓
normalize_offer(raw)       → Normalise les champs (titre, société, localisation, contrat, salaire)
       ↓
_offer_exists(title, co.)  → Vérifie les doublons (titre + société) en base
       ↓
_insert_offer(offer)       → Insère l'offre dans MySQL si elle n'existe pas
       ↓
wait()                     → Rate limiter entre les requêtes
```

### Endpoints API

| Endpoint | Méthode | Description |
|----------|---------|-------------|
| `/` | GET | Health check |
| `/pipeline/run` | POST | Lance le pipeline d'ingestion (param `pages`) |
| `/analyze/skills` | GET | Top compétences extraites des offres |
| `/analyze/salaries` | GET | Statistiques salariales |
| `/analyze/locations` | GET | Répartition géographique des offres |
| `/analyze/contracts` | GET | Répartition par type de contrat |
| `/ai/extract-skills` | POST | Extraction de compétences depuis un texte |
| `/ai/evaluate` | POST | Évaluation de compatibilité candidat/offre |

---

## 7. Flux de données complet

```
1. Pipeline (déclenché manuellement ou via /ingestion/run)
   data_ia → WeLoveDevs API → normalisation → MySQL (table offers)

2. Consultation des offres
   Utilisateur → Frontend → GET /offres → Backend → MySQL → JSON → Frontend

3. Chatbot Fruti
   Utilisateur → Frontend → POST /chat/message → Backend
     → SQL SELECT offres pertinentes
     → Groq API (llama-3.3-70b) avec contexte offres
     → { reply, offers } → Frontend

4. Analyse CV
   Utilisateur → Frontend (upload PDF) → POST /chat/analyze-cv → Backend
     → multer (buffer mémoire) → pdf-parse (extraction texte)
     → Groq API (analyse expert RH)
     → { analysis } → Frontend (buffer libéré immédiatement)

5. Carte interactive
   Utilisateur → Frontend → GET /offres (avec coords GPS) → Leaflet.js → Marqueurs sur carte

6. Authentification
   Utilisateur → Clerk (login/register) → JWT → Frontend localStorage
   Clerk webhook → POST /webhooks/clerk → Backend → upsert MySQL (table users)
```

---

## 8. Implémentation Technique des Nouvelles Features

### Architecture de la Carte Interactive

1. **Backend (Géocodage)** : Lors de l'agrégation des offres, les adresses textuelles brutes sont converties en coordonnées `[latitude, longitude]` via l'API *OpenStreetMap Nominatim* et stockées dans MySQL.
2. **Frontend (Rendu)** : Utilisation de la bibliothèque **Leaflet.js** encapsulée dans React. Les marqueurs de données sont chargés de manière asynchrone via la route dédiée `GET /api/offers/spatial` afin d'optimiser les performances de rendu.

### Évolutions du Schéma de Base de Données

Pour permettre l'affichage cartographique, deux nouveaux champs ont été ajoutés à la structure des offres d'emploi :

- `latitude` (DECIMAL(10, 8), NULL) : Stocke la latitude géocodée de l'offre.
- `longitude` (DECIMAL(11, 8), NULL) : Stocke la longitude géocodée de l'offre.

*Un index spatial ou composite peut être appliqué sur ces colonnes pour accélérer les requêtes de filtrage par rayon.*

