# Branches `devops` / `CI-backend` / `CI/workflows`

## Objectif

Mettre en place l'intégration continue (CI) via GitHub Actions pour automatiser la validation du code à chaque push.

---

## Ce qui a été fait

### GitHub Actions — Workflows CI

Les workflows sont définis dans `.github/workflows/` et s'exécutent automatiquement sur chaque `push` et `pull_request`.

#### Workflow Backend (`CI-backend`)

Étapes configurées :
1. Checkout du dépôt
2. Installation des dépendances Node.js (`npm install`)
3. Exécution des tests Jest avec couverture (`npm test`)
4. Audit de sécurité des dépendances (`npm audit`)

Itérations de correction : plusieurs versions testées (`CI workflow test for back 1 → 5`) pour stabiliser la configuration YAML.

#### Workflow Frontend (`CI/workflows`)

Étapes configurées :
1. Checkout du dépôt
2. Installation des dépendances (`npm install`)
3. Build Vite de production (`npm run build`)
4. Exécution des tests frontend

Plusieurs passes de correction (`test → test7`) pour adapter la configuration à la structure du projet.

### Linter

Ajout d'un linter dans le workflow pour s'assurer de la cohérence du style de code à chaque commit.

### Secrets GitHub

Les clés API (Clerk, WeLoveDevs, Groq) sont stockées dans les **Secrets GitHub Actions** et injectées comme variables d'environnement lors des workflows CI — elles ne sont jamais présentes dans le code source.

---

## Structure des workflows

```
.github/
└── workflows/
    ├── CI_back.yml     # Tests + audit backend Node.js
    └── CI_front.yml    # Build + tests frontend React
```

---

## Commandes locales équivalentes

```bash
# Backend
cd backend
npm install
npm test
npm audit

# Frontend
cd frontend
npm install
npm run build
npm test
```

---

## Conteneurisation (Docker Compose)

Le `docker-compose.yml` à la racine orchestre les 5 services :

| Service | Port externe | Image/Build |
|---------|-------------|-------------|
| `frontend` | 8080 | Nginx multi-stage |
| `backend` | 3000 | Node.js Alpine |
| `data_ia` | 8001 | Python Slim |
| `database` | 3306 | mysql:8 officielle |
| `adminer` | 3001 | adminer (interface BDD) |

Le service `database` utilise un **healthcheck** (ping MySQL) — les autres services ne démarrent qu'une fois la base de données prête.
