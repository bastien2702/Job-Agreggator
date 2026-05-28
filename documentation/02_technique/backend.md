# Documentation Backend — JobAero

## 1. Vue d'ensemble

Le backend de JobAero est une API REST développée en **Node.js** avec le framework **Express 5**. Il gère l'ensemble de la logique métier : offres d'emploi, utilisateurs, candidatures, chatbot IA, analyse de CV, et synchronisation des webhooks Clerk.

**URL de développement** : http://localhost:3000  
**Dossier source** : `backend/src/`

---

## 2. Stack technique

| Technologie | Version | Rôle |
|---|---|---|
| Node.js | LTS | Runtime JavaScript serveur |
| Express | 5.x | Framework HTTP |
| mysql2 | 3.x | Connexion MySQL (pool) |
| @clerk/backend | 3.x | Validation des JWT Clerk |
| express-rate-limit | 8.x | Protection anti-spam |
| helmet | 8.x | Headers HTTP de sécurité |
| multer | 1.x | Upload de fichiers (buffer mémoire) |
| pdf-parse | 2.x | Extraction de texte PDF |
| svix | 1.x | Validation des webhooks Clerk |
| dotenv | 17.x | Variables d'environnement |
| jest | 30.x | Tests unitaires |

---

## 3. Structure des fichiers

```
backend/src/
├── app.js                        # Point d'entrée Express
├── config/
│   └── db.js                     # Pool de connexions MySQL
├── middlewares/
│   ├── auth.js                   # Validation JWT Clerk
│   ├── Spam.js                   # Rate limiting
│   └── error.js                  # Gestionnaire d'erreurs global
└── routes/
    ├── auth.js                   # /auth — Login/Register (legacy)
    ├── offres.js                 # /offres — Offres d'emploi
    ├── admin.js                  # /admin — Interface d'administration
    ├── applications.js           # /applications — Candidatures
    ├── users.js                  # /users — Gestion des utilisateurs
    ├── chat.js                   # /chat — Chatbot Fruti + analyse CV
    ├── cv.js                     # /cv — Analyse de CV (local)
    ├── importer.js               # /ingestion — Pipeline Data/IA
    └── clerkWebhooks.js          # /webhooks/clerk — Synchronisation Clerk
```

---

## 4. Configuration (`app.js`)

```js
app.set('trust proxy', 1)           // Nécessaire pour rate-limit derrière Nginx
app.use(cors({ origin: '*' }))       // CORS permissif (à restreindre en prod)
app.use(globalLimiter)               // 100 req/min global
app.use(helmet())                    // Headers de sécurité HTTP
app.use(express.json())              // Parser JSON
```

Les webhooks Clerk sont montés **avant** `express.json()` pour recevoir le body brut nécessaire à la vérification de signature.

---

## 5. Routes API

### Offres — `/offres`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/offres` | Non | Liste des offres (filtres, pagination) |
| GET | `/offres/:id` | Non | Détail d'une offre |

**Paramètres de filtrage (GET /offres)** :

| Param | Type | Description |
|-------|------|-------------|
| `search` | string | Recherche dans titre, société, description |
| `location` | string | Filtrer par ville (LIKE) |
| `contract_type` | string | CDI, CDD, Stage, Alternance... |
| `category` | string | Catégorie IA |
| `page` | int | Numéro de page (défaut : 1) |
| `limit` | int | Résultats par page (défaut : 89, `0` = tout) |
| `sort_by` | string | `color` (tri par catégorie) ou `date` |

### Candidatures — `/applications`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/applications` | Oui | Postuler à une offre |
| GET | `/applications/me` | Oui | Mes candidatures |

### Utilisateurs — `/users`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/users/sync` | Oui | Synchroniser profil Clerk → MySQL |

### Admin — `/admin`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| GET | `/admin/users` | Admin | Liste des utilisateurs |
| GET | `/admin/stats` | Admin | Statistiques globales |
| DELETE | `/admin/users/:id` | Admin | Supprimer un utilisateur |

### Chat / IA — `/chat`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/chat/message` | Non | Envoyer un message au chatbot Fruti |
| POST | `/chat/analyze-cv` | Non | Analyser un CV via Groq (JSON texte) |
| POST | `/chat/analyze-pdf` | Non | Analyser un CV PDF |

### CV local — `/cv`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/cv/analyze` | Non | Analyse locale du CV (texte) sans LLM |
| POST | `/cv/analyze-pdf` | Non | Analyse locale du CV (PDF) sans LLM |

### Ingestion — `/ingestion`

| Méthode | Route | Auth | Description |
|---------|-------|------|-------------|
| POST | `/ingestion/run` | Non | Déclenche le pipeline Python Data/IA |

### Webhooks — `/webhooks/clerk`

| Méthode | Route | Description |
|---------|-------|-------------|
| POST | `/webhooks/clerk` | Reçoit les événements Clerk (user.created, user.deleted) |

---

## 6. Middlewares

### `auth.js` — Authentification Clerk

Valide le JWT Bearer envoyé dans le header `Authorization`. Utilise `@clerk/backend` pour vérifier la signature côté serveur.

```js
const payload = await clerkClient.verifyToken(token)
req.user = { userId: payload.sub, role: payload.metadata?.role || 'user' }
```

Si le token est absent → **401**. Si invalide/expiré → **403**.

### `Spam.js` — Rate Limiting

Deux limiteurs indépendants :

| Limiteur | Fenêtre | Max requêtes | Usage |
|----------|---------|-------------|-------|
| `globalLimiter` | 60 secondes | 100 | Appliqué à toutes les routes |
| `authLimiter` | 15 minutes | 5 | Réservé aux routes d'authentification sensibles |

### `error.js` — Gestion d'erreurs globale

Dernier middleware Express. Capture toutes les erreurs non gérées et retourne une réponse JSON `{ error: 'Erreur interne du serveur' }` avec le code 500.

---

## 7. Chatbot Fruti — Logique RAG

Le chatbot utilise une approche **RAG (Retrieval-Augmented Generation)** légère :

1. Le frontend envoie `{ messages: [{role, content}] }` en POST
2. Le backend détecte si le dernier message contient des mots-clés emploi (`cherche`, `offre`, `job`, `stage`, `alternance`, `cdi`, `cdd`, `travail`)
3. Si oui → requête SQL `LIKE` sur `title` et `description` pour trouver des offres pertinentes
4. Les offres trouvées sont injectées dans le `system_prompt` envoyé à Groq
5. Groq génère la réponse avec le modèle `llama-3.3-70b-versatile`
6. Réponse retournée : `{ reply: string, offers: [] }`

**System prompt** : Fruti est présenté comme l'assistant IA de JobAero, expert en recherche d'emploi, CV, entretiens et types de contrats.

---

## 8. Analyse de CV (`/cv`)

### Analyse locale (sans LLM)

Le module `cv.js` effectue une analyse 100% locale :

1. **Correction orthographique** : Dictionnaire de corrections courantes (JavaScipt → JavaScript, etc.)
2. **Extraction hard skills** : Matching sur 40+ technologies (langages, frameworks, cloud, IA...)
3. **Extraction soft skills** : Matching sur 12 catégories (communication, leadership, etc.)
4. **Détection de catégorie** : Classifie le profil (Data/IA, Frontend, Web, DevOps, Aéro)
5. **Score** : Calculé sur 100 (40 base + 5 par hard skill + 4 par soft skill)
6. **Suggestions** : Recommandations personnalisées selon les lacunes détectées

### Analyse via Groq (`/chat/analyze-cv`)

Utilise le LLM Groq avec un prompt "expert RH" pour une analyse plus approfondie et contextuelle.

---

## 9. Base de données

### Connexion (`config/db.js`)

Utilise `mysql2` en mode **pool de connexions**. Les paramètres sont injectés via les variables d'environnement.

### Variables requises

```env
DB_HOST=database
DB_PORT=3306
DB_USER=root
DB_PASSWORD=<mot_de_passe>
DB_NAME=job_aggregator
CLERK_SECRET_KEY=sk_...
CLERK_WEBHOOK_SECRET=whsec_...
GROQ_API_KEY=gsk_...
PORT=3000
```

---

## 10. Tests

```bash
cd backend
npm test          # Jest avec couverture (jest --coverage)
```

Fichiers de test : `src/middlewares/auth.test.js`, `src/middlewares/error.test.js`, `src/middlewares/Spam.test.js`

---

## 11. Lancer en développement

```bash
cd backend
npm install
node src/app.js    # ou npm start si script défini
```

Le serveur écoute sur `0.0.0.0:3000` par défaut.
