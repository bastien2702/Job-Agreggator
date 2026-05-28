# Branche `backend`

## Objectif

Mettre en place l'API REST du projet en Node.js/Express avec la connexion à la base de données MySQL et la configuration Docker.

---

## Ce qui a été fait

### Structure du projet

```
backend/
├── src/
│   ├── app.js              # Point d'entrée Express
│   ├── config/
│   │   └── db.js           # Pool de connexions MySQL2
│   ├── routes/
│   │   ├── offres.js       # GET /offres, GET /offres/:id
│   │   ├── users.js        # Gestion des utilisateurs
│   │   ├── applications.js # Candidatures
│   │   ├── admin.js        # Dashboard admin
│   │   ├── chat.js         # Chatbot Fruti (RAG + Groq)
│   │   ├── cv.js           # Upload et analyse PDF de CV
│   │   ├── importer.js     # Déclenchement pipeline Data/IA
│   │   └── clerkWebhooks.js # Synchronisation Clerk → MySQL
│   └── middlewares/
│       ├── Spam.js         # Rate limiting (express-rate-limit)
│       └── error.js        # Handler d'erreurs global
├── Dockerfile
└── package.json
```

### Fonctionnalités développées

- **API offres** : endpoints de liste et détail avec filtres (recherche, localisation, type de contrat, catégorie, pagination)
- **Authentification Clerk** : validation des JWT via `@clerk/backend`, synchronisation des utilisateurs via webhooks svix
- **Chatbot Fruti** : logique RAG — détection de mots-clés emploi, requête SQL contextuelle, envoi à l'API Groq (`llama-3.3-70b-versatile`), retour `{ reply, offers }`
- **Analyse CV** : réception PDF via `multer` (buffer mémoire), extraction texte via `pdf-parse`, analyse expert RH via Groq
- **Sécurité** : `helmet` pour les headers HTTP, `cors`, rate limiting global, jamais d'écriture de fichiers sur disque

### Configuration Docker

- Image Node.js Alpine
- Port interne : **3000**
- Dépend du service `database` (healthcheck MySQL avant démarrage)
- Restart `on-failure`

### Variables d'environnement

```env
PORT=3000
DB_HOST=database
DB_USER=root
DB_PASSWORD=<mot_de_passe>
DB_NAME=job_aggregator
CLERK_SECRET_KEY=<clé_clerk>
CLERK_WEBHOOK_SECRET=<secret_webhook>
XAI_API_KEY=<clé_groq>
WELOVEDEVS_API_KEY=<clé_welovedevs>
```

---

## Technologies utilisées

| Package | Version | Usage |
|---------|---------|-------|
| `express` | ^5.2.1 | Framework HTTP |
| `mysql2` | ^3.22.3 | Connexion MySQL (pool) |
| `@clerk/backend` | ^3.4.13 | Validation JWT |
| `helmet` | ^8.2.0 | Sécurisation headers |
| `express-rate-limit` | ^8.4.1 | Anti-spam |
| `multer` | ^1.4.5 | Upload fichiers |
| `pdf-parse` | ^2.4.5 | Extraction texte PDF |
| `svix` | ^1.24.0 | Validation webhooks |

---

## Tests

```bash
cd backend
npm test
# Lance Jest avec couverture de code (coverage/)
```
