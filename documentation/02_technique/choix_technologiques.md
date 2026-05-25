# Choix Technologiques — JobAero

## 1. Vue d'ensemble

JobAero est une application full-stack organisée en quatre couches distinctes : frontend, backend, data/IA et base de données. Chaque technologie a été choisie pour sa pertinence par rapport aux besoins du projet, sa maturité et sa facilité de déploiement.

---

## 2. Frontend — React + Vite

### Pourquoi React ?

React est la bibliothèque frontend la plus utilisée au monde dans les projets tech. Elle permet de construire des interfaces utilisateur dynamiques via un système de composants réutilisables. Dans le cadre de JobAero, React permet de gérer efficacement :

- L'affichage dynamique des offres d'emploi avec filtres
- La mise à jour en temps réel de l'interface du chatbot Fruti
- La gestion de l'état utilisateur (connecté/déconnecté, rôle admin/user)
- Le rendu conditionnel des pages selon les droits d'accès

### Pourquoi Vite ?

Vite remplace Create React App en offrant un serveur de développement ultra-rapide et un build de production optimisé. La différence de performance en développement est significative — le hot-reload est quasi instantané, ce qui améliore la productivité.

### Bibliothèques Frontend

| Bibliothèque | Usage |
|---|---|
| `react-router-dom` v6 | Navigation entre les pages (SPA) |
| `@clerk/clerk-react` | Authentification (login, register, gestion des sessions) |
| `leaflet` + `react-leaflet` | Carte interactive des offres |
| `vite` | Bundler et serveur de développement |

### Hébergement Frontend

En production, le build React (`dist/`) est servi par **Nginx** à l'intérieur d'un conteneur Docker. Nginx gère le reverse proxy et la distribution des fichiers statiques.

---

## 3. Backend — Node.js + Express

### Pourquoi Node.js ?

Node.js est parfaitement adapté à une API REST orientée I/O (base de données, appels externes). Son modèle asynchrone non-bloquant permet de gérer efficacement les requêtes simultanées sans overhead significatif. L'écosystème npm offre toutes les bibliothèques nécessaires au projet.

### Pourquoi Express ?

Express 5 est un framework minimaliste et flexible qui permet de monter une API REST rapidement. Il ne surcharge pas le projet avec des conventions inutiles et laisse la liberté d'organiser le code selon les besoins.

### Dépendances Backend

| Package | Usage |
|---|---|
| `express` v5 | Framework HTTP |
| `mysql2` | Connexion à MySQL (pool de connexions) |
| `@clerk/backend` | Validation des JWT Clerk côté serveur |
| `express-rate-limit` | Protection anti-spam (rate limiting global) |
| `multer` | Gestion des uploads de fichiers (buffer mémoire uniquement) |
| `pdf-parse` | Extraction du texte brut des CV PDF |
| `svix` | Validation des signatures des webhooks Clerk |
| `dotenv` | Gestion des variables d'environnement |

### LLM — Groq API

Le chatbot Fruti et l'analyse de CV utilisent l'**API Groq** avec le modèle **`llama-3.3-70b-versatile`**. Groq a été choisi pour :

- **Vitesse** : Groq est l'une des API LLM les plus rapides du marché grâce à ses puces LPU
- **Coût** : Tarification compétitive par rapport à OpenAI GPT-4o
- **Qualité** : Llama 3.3 70B offre un excellent niveau de compréhension du français

---

## 4. Base de données — MySQL 8

### Pourquoi MySQL ?

MySQL est la base de données relationnelle la plus déployée en production. Elle est robuste, bien documentée et parfaitement adaptée aux données structurées comme les offres d'emploi (champs fixes : titre, société, localisation, contrat, salaire).

Le schéma de JobAero est simple (2 tables principales : `users` et `offers`), ce qui ne nécessite pas une base NoSQL.

### Connexion

Le backend Node.js se connecte via `mysql2` en mode pool de connexions pour optimiser les performances. Le service Python `data_ia` utilise `mysql-connector-python`.

---

## 5. Data/IA — Python FastAPI

### Pourquoi Python ?

Python est le langage de référence pour le traitement de données et l'intelligence artificielle. Il offre l'écosystème le plus riche pour :

- Le scraping et la normalisation de données (WeLoveDevs API)
- L'extraction de compétences via NLP (spaCy)
- Les analytics (tendances, stats salariales, répartition géographique)

### Pourquoi FastAPI ?

FastAPI est un framework Python moderne, performant et typé. Il génère automatiquement la documentation OpenAPI (`/docs`) et est plus rapide que Flask grâce à son support natif de l'asynchrone. Il est parfaitement adapté à une API de microservice comme `data_ia`.

### Bibliothèques Data/IA

| Package | Usage |
|---|---|
| `fastapi` | Framework API REST |
| `mysql-connector-python` | Connexion à MySQL |
| `spacy` | NLP — extraction de compétences depuis les descriptions d'offres |
| `pydantic` | Validation des données entrantes |
| `uvicorn` | Serveur ASGI pour FastAPI |

---

## 6. Authentification — Clerk

### Pourquoi Clerk ?

Clerk est un service d'authentification SaaS clé-en-main qui gère :

- L'inscription et la connexion (email, OAuth Google/GitHub)
- La gestion des sessions et des JWT
- Les rôles utilisateurs via les `publicMetadata`
- Les webhooks pour synchroniser les utilisateurs avec MySQL

Clerk évite de développer et maintenir un système d'authentification maison, ce qui représente un gain de temps considérable et réduit le risque de failles de sécurité.

### Flux d'authentification

1. L'utilisateur se connecte via Clerk (frontend)
2. Clerk génère un JWT
3. Le frontend stocke le token dans `localStorage` et le rafraîchit toutes les 50 minutes
4. Clerk envoie un webhook signé (via Svix) au backend lors de la création d'un compte
5. Le backend valide la signature et insère l'utilisateur dans MySQL

---

## 7. Infrastructure — Docker Compose

### Pourquoi Docker ?

Docker permet de conteneuriser chaque service de manière isolée et reproductible. Avec Docker Compose, l'ensemble de l'application peut être démarré avec une seule commande : `docker-compose up`.

### Avantages pour le projet

- **Isolation** : Chaque service tourne dans son propre conteneur avec ses dépendances
- **Reproductibilité** : L'environnement est identique en développement et en production
- **Simplicité de déploiement** : Un seul fichier `docker-compose.yml` décrit toute l'infrastructure

| Service | Image | Port |
|---|---|---|
| `frontend` | Build Nginx + React | 8080 |
| `backend` | Build Node.js | 3000 |
| `data_ia` | Build Python | 8001 |
| `database` | `mysql:8` officielle | 3306 |

---

## 8. Pipeline du Chatbot IA & Parsing PDF

1. **Frontend** : Zone de Drag & Drop intégrée au chat acceptant les fichiers d'extension `.pdf`. Le fichier est transmis via un objet `FormData` au backend.
2. **Backend** :
   - Interception du fichier avec `multer` (stockage en mémoire RAM uniquement).
   - Extraction du texte brut à l'aide de la librairie `pdf-parse`.
   - Transmission du texte au LLM Groq (`llama-3.3-70b-versatile`) accompagné d'un *System Prompt* structurant l'analyse (compétences, points forts, axes d'amélioration).
   - Le buffer mémoire est libéré immédiatement après l'envoi au LLM — aucun CV n'est stocké sur le serveur.
