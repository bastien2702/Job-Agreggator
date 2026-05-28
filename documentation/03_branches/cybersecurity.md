# Branche `cybersecurity` / `Cyber-V1`

## Objectif

Auditer et renforcer la sécurité de l'application : protection des routes, sécurisation des headers, gestion des droits d'accès, et conformité aux bonnes pratiques OWASP.

---

## Ce qui a été fait

### Middlewares de sécurité (Backend)

- **`helmet`** : ajout automatique des headers HTTP sécurisés (Content-Security-Policy, X-Frame-Options, HSTS, etc.)
- **Rate limiting** (`express-rate-limit`) : middleware `Spam.js` appliqué globalement pour limiter le nombre de requêtes par IP et prévenir les attaques par force brute
- **Validation des webhooks Clerk** : utilisation de `svix` pour vérifier la signature HMAC des webhooks entrants — empêche les requêtes forgées

### Authentification et Autorisation

- Validation des JWT Clerk côté backend via `@clerk/backend` avant chaque route protégée
- Contrôle de rôle : les routes `/admin` vérifient que l'utilisateur a le rôle `admin` dans ses `publicMetadata`
- Séparation claire des routes publiques et protégées

### Protection des données

- Les fichiers PDF de CV sont traités en **buffer mémoire uniquement** (jamais écrits sur disque) via `multer`
- Aucune donnée sensible du CV n'est persistée en base de données
- Les clés API sont stockées exclusivement dans les `.env` (jamais dans le code)

### Headers et CORS

- CORS configuré sur le backend (`cors` package)
- `trust proxy` activé pour la lecture correcte des IPs derrière Nginx/reverse proxy

### Audit de la surface d'attaque

- Suppression des `.env` commités accidentellement (commit `Delete .env`)
- Nettoyage du code (`nettoyage`, `cleaning`) pour retirer les informations sensibles

---

## Recommandations appliquées (OWASP Top 10)

| Risque OWASP | Mesure appliquée |
|--------------|-----------------|
| A01 — Broken Access Control | Vérification JWT + contrôle de rôle sur toutes les routes admin |
| A02 — Cryptographic Failures | Pas de stockage de données sensibles, HTTPS en production |
| A03 — Injection | Requêtes SQL paramétrées via `mysql2` (pas de concaténation) |
| A04 — Insecure Design | Traitement CV en mémoire, pas de persistence |
| A05 — Security Misconfiguration | `helmet` + headers sécurisés, suppression des `.env` publics |
| A07 — Identification Failures | Auth déléguée à Clerk (provider certifié) |
| A08 — Software Integrity | Validation signature webhooks via `svix` |
| A09 — Logging Failures | Rate limiting pour détecter les abus |
