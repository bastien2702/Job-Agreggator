# Déploiement — JobAero

## 1. Vue d'ensemble

JobAero est entièrement conteneurisé via **Docker Compose**. L'ensemble de l'application (frontend, backend, data/IA, base de données) peut être démarré avec une seule commande depuis la racine du projet.

---

## 2. Prérequis

- Docker Desktop (ou Docker Engine + Docker Compose) installé
- Git pour cloner le dépôt
- Variables d'environnement configurées (voir section 4)

---

## 3. Lancer l'application

```bash
# Cloner le dépôt
git clone https://github.com/EpitechBachelorPromo2028/B-YEP-200-MAR-2-1-jobaggregator-4.git
cd B-YEP-200-MAR-2-1-jobaggregator-4

# Configurer les variables d'environnement (voir section 4)
cp backend/.env.example backend/.env
cp data_ia/.env.example data_ia/.env

# Lancer tous les services
docker-compose up --build
```

L'application est ensuite accessible sur :

| Service | URL |
|---------|-----|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:3000 |
| Data/IA API | http://localhost:8001 |
| Adminer (BDD) | http://localhost:3001 |
| MySQL | localhost:3306 |

---

## 4. Variables d'environnement

### Backend (`backend/.env`)

```env
PORT=3000
DB_HOST=database
DB_PORT=3306
DB_USER=root
DB_PASSWORD=<mot_de_passe_mysql>
DB_NAME=job_aggregator
CLERK_SECRET_KEY=<clé_secrète_clerk>
CLERK_WEBHOOK_SECRET=<secret_webhook_clerk>
GROQ_API_KEY=<clé_api_groq>
```

### Data/IA (`data_ia/.env`)

```env
DATABASE_URL=mysql://root:<mot_de_passe>@database:3306/job_aggregator
```

### Racine (`.env`)

```env
DB_PASSWORD=<mot_de_passe_mysql>
```

---

## 5. Services Docker

### `frontend`

- **Build** : Multi-stage — Vite build puis copie dans un conteneur Nginx
- **Port exposé** : 8080
- **Argument de build** : `VITE_CLERK_PUBLISHABLE_KEY` (clé publique Clerk injectée au build)
- **Dépend de** : `backend`

### `backend`

- **Build** : Image Node.js alpine
- **Port exposé** : 3000
- **Dépend de** : `database`
- **Restart** : `on-failure`

### `data_ia`

- **Build** : Image Python slim
- **Port exposé** : 8001
- **Dépend de** : `database`
- **Restart** : `on-failure`

### `database`

- **Image** : `mysql:8` officielle
- **Port exposé** : 3306
- **Init SQL** : `Bd.sql` est monté dans `/docker-entrypoint-initdb.d/` pour créer les tables au premier démarrage
- **Volume** : `db_data` pour la persistance des données

### `adminer`

- **Image** : `adminer` officielle (interface web légère pour MySQL)
- **Port exposé** : **3001** → interne 8080
- **Accès** : http://localhost:3001
- **Connexion** : Serveur `database`, Utilisateur `root`, Mot de passe dans `.env`, Base `job_aggregator`
- **Dépend de** : `database` (healthcheck)

---

## 6. Initialisation de la base de données

Au premier démarrage, MySQL exécute automatiquement le fichier `Bd.sql` qui :

1. Crée la base de données `job_aggregator` si elle n'existe pas
2. Crée la table `users` (id, clerk_id, email, role, personality, created_at)
3. Crée la table `offers` (id, title, company, location, contract_type, salary, description, source, ai_category, relevance_score, ai_summary, created_at)

Aucune migration manuelle n'est nécessaire — tout est automatisé au démarrage.

---

## 7. Pipeline d'ingestion des offres

Une fois l'application démarrée, les offres d'emploi ne sont pas présentes par défaut. Il faut déclencher le pipeline d'ingestion :

```bash
# Via l'API Data/IA (importer 3 pages d'offres depuis WeLoveDevs)
curl -X POST "http://localhost:8001/pipeline/run?pages=3"
```

Ou depuis l'interface admin du frontend (`/admin`).

---

## 8. CI/CD — GitHub Actions

Un workflow CI est configuré dans `.github/workflows/CI_front.yml`. Il s'exécute automatiquement à chaque push et vérifie que le build frontend se complète sans erreur.

---

## 9. Arrêter l'application

```bash
# Arrêter les conteneurs
docker-compose down

# Arrêter et supprimer les volumes (réinitialise la base de données)
docker-compose down -v
```
