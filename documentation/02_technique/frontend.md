# Documentation Frontend — JobAero

## 1. Vue d'ensemble

Le frontend de JobAero est une Single Page Application (SPA) développée en **React 18** avec **Vite** comme bundler. Il est servi en production par **Nginx** dans un conteneur Docker.

**URL de développement** : http://localhost:8080  
**Dossier source** : `frontend/src/`

---

## 2. Stack technique

| Technologie | Version | Rôle |
|---|---|---|
| React | 18.x | Framework UI |
| Vite | 5.x | Bundler + serveur de dev |
| react-router-dom | v6 | Routing SPA |
| @clerk/clerk-react | v5 | Authentification |
| leaflet + react-leaflet | 1.9.x / 4.2.x | Carte interactive |
| recharts | 2.x | Graphiques (Dashboard) |
| axios | 1.7.x | Requêtes HTTP |
| Nginx | alpine | Serveur de production |

---

## 3. Structure des fichiers

```
frontend/src/
├── api.js                    # Fonctions d'appel API centralisées
├── App.jsx                   # Composant racine + routing
├── index.css                 # Styles globaux
├── main.jsx                  # Point d'entrée React
├── components/
│   ├── Navbar.jsx            # Barre de navigation
│   └── OfferCard.jsx         # Carte d'affichage d'une offre
├── pages/
│   ├── Home.jsx              # Page d'accueil
│   ├── Offres.jsx            # Liste des offres avec filtres
│   ├── OfferDetail.jsx       # Détail d'une offre
│   ├── Dashboard.jsx         # Statistiques et graphiques
│   ├── Chat.jsx              # Chatbot Fruti
│   ├── CVBot.jsx             # Analyse de CV
│   ├── MapView.jsx           # Carte des offres (Leaflet)
│   ├── Quiz.jsx              # Quiz de personnalité (couleurs)
│   ├── Profile.jsx           # Profil utilisateur
│   ├── Admin.jsx             # Interface d'administration
│   ├── Login.jsx             # Connexion
│   ├── Register.jsx          # Inscription
│   └── ColorsGuide.jsx       # Guide des couleurs de personnalité
└── images/
    └── aero.png              # Logo de l'application
```

---

## 4. Routing et pages

### Table des routes

| Route | Composant | Accès |
|-------|-----------|-------|
| `/` | `Home` | Public |
| `/offres` | `Offres` | Public |
| `/offres/:id` | `OfferDetail` | Public |
| `/carte` | `MapView` | Public |
| `/chat` | `Chat` | Public |
| `/cv-bot` | `CVBot` | Public |
| `/quiz` | `Quiz` | Public |
| `/dashboard` | `Dashboard` | Connecté |
| `/profil` | `Profile` | Connecté |
| `/admin` | `Admin` | Rôle `admin` uniquement |
| `/login` | `Login` | Non connecté |
| `/register` | `Register` | Non connecté |
| `/sso-callback` | Clerk redirect | Interne |

### Guards de navigation

Les routes protégées redirigent vers `/login` si l'utilisateur n'est pas connecté. La route `/admin` vérifie en plus que `user.role === 'admin'`.

---

## 5. Authentification (Clerk)

L'authentification est gérée par **Clerk**. Le composant racine est enveloppé dans `<ClerkProvider publishableKey={clerkPubKey}>`.

### Hooks utilisés

| Hook | Usage |
|------|-------|
| `useUser()` | Récupère l'utilisateur connecté et son rôle |
| `useAuth()` | Obtient `getToken()` pour les appels API |
| `useClerk()` | Accès à `signOut()` |

### Gestion du token JWT

- À la connexion, le token est stocké dans `localStorage` sous la clé `token`
- Il est rafraîchi automatiquement toutes les **50 minutes** via un `setInterval`
- Toutes les requêtes API authentifiées l'envoient dans le header `Authorization: Bearer <token>`

### Données utilisateur

Le rôle (`user`, `admin`) est lu depuis `clerkUser.publicMetadata.role`. Les données utilisateur sont également stockées dans `localStorage` sous la clé `user` pour un accès synchrone.

---

## 6. Appels API (`api.js`)

Toutes les requêtes API passent par le fichier `src/api.js`. En production, Nginx proxy les requêtes `/api/*` vers le backend Express (port 3000).

```
Frontend → /api/offres → Nginx → http://backend:3000/offres
```

### Exemple de requête authentifiée

```js
const token = localStorage.getItem('token')
await fetch('/api/applications', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({ offer_id: id })
})
```

---

## 7. Pages principales

### Offres (`/offres`)

- Affiche la liste des offres avec pagination (89 offres par défaut)
- Filtres : recherche textuelle, localisation, type de contrat, catégorie IA
- Tri par défaut : catégories prioritaires (Data/IA en premier)
- Chaque offre est affichée dans un `<OfferCard>`

### Dashboard (`/dashboard`)

- Graphiques en barres et camembert via **Recharts**
- Stats : répartition par localisation, type de contrat, catégorie IA
- Données chargées depuis `GET /api/offres?limit=0` (toutes les offres)
- Couleurs de catégories cohérentes avec le quiz de personnalité

### Chat — Fruti (`/chat`)

- Interface de chat avec le chatbot IA **Fruti**
- Envoi de messages en `POST /api/chat/message` avec l'historique des échanges
- Affiche les offres pertinentes renvoyées par le backend lors de recherches d'emploi
- Support de l'upload PDF pour analyse de CV via drag & drop

### CVBot (`/cv-bot`)

- Zone d'upload de CV (texte ou PDF)
- Analyse les compétences hard/soft et génère des suggestions d'amélioration
- Score CV sur 100 points

### MapView (`/carte`)

- Carte interactive **Leaflet.js** avec les offres géolocalisées
- Marqueurs cliquables avec popup affichant le titre, la société et le type de contrat

### Quiz (`/quiz`)

- Quiz de personnalité basé sur les **4 couleurs** (vert, bleu, jaune, rouge)
- Résultat stocké en base via `POST /api/users/sync`

### Admin (`/admin`)

- Accessible uniquement aux utilisateurs avec `role === 'admin'`
- Stats globales : nombre d'utilisateurs, d'offres, répartition par catégorie et contrat
- Liste des utilisateurs avec possibilité de suppression
- Déclenchement manuel du pipeline d'ingestion des offres

---

## 8. Build et déploiement

### Développement local

```bash
cd frontend
npm install
npm run dev       # http://localhost:5173
```

### Build de production

```bash
npm run build     # Génère frontend/dist/
```

Le dossier `dist/` est copié dans l'image Nginx lors du build Docker.

### Configuration Nginx (`nginx.conf`)

Nginx sert les fichiers statiques et proxifie les appels `/api/*` vers le backend :

```nginx
location /api/ {
    proxy_pass http://backend:3000/;
}
```

---

## 9. Tests

Les tests sont écrits avec **Jest** et **React Testing Library**.

```bash
cd frontend
npm test          # Lance Jest avec couverture
```

Fichiers de test : `src/api.test.js`, `src/components/OfferCard.test.js`

---

## 10. Variables d'environnement

| Variable | Description |
|----------|-------------|
| `VITE_CLERK_PUBLISHABLE_KEY` | Clé publique Clerk (injectée au build via Docker ARG) |
| `VITE_API_URL` | URL de l'API backend (optionnel si Nginx est configuré) |
