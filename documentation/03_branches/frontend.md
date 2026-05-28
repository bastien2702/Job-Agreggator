# Branche `frontend`

## Objectif

Créer l'interface utilisateur React avec Vite, configurée pour être servie en production via Nginx avec un reverse proxy vers le backend.

---

## Ce qui a été fait

### Structure du projet

```
frontend/
├── src/
│   ├── main.jsx          # Point d'entrée React
│   ├── App.jsx           # Router principal + ClerkProvider
│   ├── api.js            # Fonctions fetch vers /api/
│   ├── index.css         # Styles globaux
│   └── ...composants/    # Pages et composants
├── index.html
├── nginx.conf            # Config Nginx production
├── Dockerfile            # Build multi-stage Vite → Nginx
├── package.json
└── .env                  # VITE_CLERK_PUBLISHABLE_KEY
```

### Nginx — Reverse Proxy

Le fichier `nginx.conf` configure :
- **Port 80** (interne) → mappé sur **port 8080** en externe
- `/api/*` → proxy vers `http://backend:3000` (suppression du préfixe `/api`)
- `/` → fichiers statiques du build Vite (`dist/`)
- `try_files` pour le routing SPA (react-router-dom)

```nginx
location /api/ {
    rewrite ^/api/(.*)$ /$1 break;
    proxy_pass http://backend:3000;
}
location / {
    root /usr/share/nginx/html;
    try_files $uri $uri/ /index.html;
}
```

### Pages de l'application

| Route | Composant | Accès |
|-------|-----------|-------|
| `/` | Home | Public |
| `/offres` | Offres | Public |
| `/offres/:id` | OfferDetail | Public |
| `/carte` | MapView (Leaflet) | Public |
| `/chat` | Chat (Fruti) | Public |
| `/cv-bot` | CVBot | Public |
| `/quiz` | Quiz personnalité | Public |
| `/dashboard` | Dashboard | Connecté |
| `/profil` | Profile | Connecté |
| `/admin` | Admin | Admin uniquement |
| `/login` | Login (Clerk) | Non connecté |
| `/register` | Register (Clerk) | Non connecté |

### Authentification Clerk

- `App.jsx` enveloppé dans `<ClerkProvider publishableKey={...}>`
- JWT stocké et rafraîchi automatiquement par Clerk (toutes les 50 min)
- Rôle (`user`, `admin`) lu via `useUser()` depuis les `publicMetadata`
- Routes protégées avec redirection si non authentifié

### Carte Interactive

- `react-leaflet` + `leaflet` pour afficher les offres sur une carte
- Marqueurs chargés via `GET /api/offres` (coordonnées GPS dans les offres)
- Clustering des marqueurs pour les performances

---

## Build Docker

Le `Dockerfile` est **multi-stage** :

1. **Stage build** : image Node.js → `npm run build` → génère `dist/`
2. **Stage run** : image Nginx alpine → copie `dist/` + `nginx.conf`

L'argument `VITE_CLERK_PUBLISHABLE_KEY` est injecté au moment du build via `docker-compose.yml`.

---

## Technologies utilisées

| Package | Usage |
|---------|-------|
| `react` + `vite` | Framework + bundler |
| `react-router-dom` v6 | Routing SPA |
| `@clerk/clerk-react` | Authentification |
| `leaflet` + `react-leaflet` | Carte interactive |
| `nginx` | Serveur de production |

---

## Tests

```bash
cd frontend
npm test
# Lance Jest/Vitest avec couverture (coverage/)
```
