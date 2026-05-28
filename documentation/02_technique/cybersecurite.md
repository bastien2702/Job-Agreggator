# Cybersécurité — JobAero

## 1. Vue d'ensemble

JobAero intègre plusieurs couches de sécurité couvrant l'authentification, la protection des API, la validation des entrées et la sécurisation des communications. Ce document recense toutes les mesures de sécurité en place.

---

## 2. Authentification — Clerk + JWT

### Choix de Clerk

L'authentification est déléguée à **Clerk**, un service SaaS spécialisé. Ce choix évite les erreurs classiques d'un système d'auth maison (stockage des mots de passe en clair, tokens non expirés, gestion des sessions...).

### Validation côté serveur

Chaque requête API protégée passe par le middleware `auth.js` :

```js
const payload = await clerkClient.verifyToken(token)
```

La vérification est effectuée côté serveur via l'SDK `@clerk/backend`, qui valide la signature cryptographique du JWT. Un token modifié ou expiré est immédiatement rejeté (**403 Forbidden**).

### Rotation des tokens

Le frontend rafraîchit automatiquement le token JWT toutes les **50 minutes** via `getToken()` de Clerk. Les tokens ont une durée de vie courte pour limiter la fenêtre d'exploitation en cas de vol.

### Contrôle d'accès par rôle (RBAC)

Le rôle de chaque utilisateur (`user` ou `admin`) est stocké dans les `publicMetadata` Clerk. Il est lu à chaque requête depuis le payload du JWT :

```js
req.user = { userId: payload.sub, role: payload.metadata?.role || 'user' }
```

Les routes admin vérifient explicitement `req.user.role === 'admin'` avant d'autoriser l'accès.

---

## 3. Protection des webhooks Clerk (Svix)

Les webhooks Clerk (événements `user.created`, `user.deleted`) sont validés par signature cryptographique via la bibliothèque **Svix** :

```js
const wh = new Webhook(WEBHOOK_SECRET)
evt = wh.verify(payload, { 'svix-id', 'svix-timestamp', 'svix-signature' })
```

Si la signature est invalide ou si les headers Svix sont absents → **400 Bad Request**. Cela empêche toute injection de faux événements Clerk depuis un tiers.

Le body du webhook est reçu en **raw** (`express.raw()`) **avant** le middleware `express.json()` pour que la vérification de signature porte bien sur le payload brut original.

---

## 4. Rate Limiting — Protection anti-spam et anti-brute force

Deux niveaux de rate limiting sont appliqués via `express-rate-limit` :

### Limiteur global

```js
windowMs: 60 * 1000   // 1 minute
max: 100              // 100 requêtes maximum
```

Appliqué à **toutes** les routes. Bloque les clients qui dépassent 100 requêtes par minute. Retourne **429 Too Many Requests**.

### Limiteur d'authentification

```js
windowMs: 15 * 60 * 1000   // 15 minutes
max: 5                      // 5 tentatives maximum
```

Disponible pour les routes de login/register sensibles. Protège contre les attaques par force brute sur les mots de passe.

### Configuration proxy

```js
app.set('trust proxy', 1)
```

Indispensable derrière Nginx pour que le rate limiter utilise l'IP réelle du client (header `X-Forwarded-For`) plutôt que l'IP du proxy.

---

## 5. Headers HTTP de sécurité — Helmet.js

Le middleware **Helmet** injecte automatiquement une série de headers HTTP de sécurité :

| Header | Protection |
|--------|-----------|
| `Content-Security-Policy` | Bloque l'injection de ressources non autorisées (XSS) |
| `X-Frame-Options: DENY` | Empêche le clickjacking via iframes |
| `X-Content-Type-Options: nosniff` | Empêche le MIME sniffing |
| `Strict-Transport-Security` | Force HTTPS (HSTS) |
| `X-XSS-Protection` | Protection XSS des anciens navigateurs |
| `Referrer-Policy` | Contrôle les informations de référent |

---

## 6. Prévention des injections SQL

Toutes les requêtes SQL utilisent des **requêtes paramétrées** via `mysql2` :

```js
// Correct — paramètre lié
await pool.query('SELECT * FROM users WHERE email = ?', [email])

// Jamais de concaténation directe
// ❌ pool.query(`SELECT * FROM users WHERE email = '${email}'`)
```

Les valeurs utilisateur ne sont jamais interpolées directement dans les requêtes SQL. Cela élimine le risque d'injection SQL.

---

## 7. Sécurité des uploads de fichiers

### Multer en buffer mémoire uniquement

Les fichiers PDF uploadés (CV) ne sont **jamais écrits sur le disque** :

```js
const upload = multer({ storage: multer.memoryStorage() })
```

Le buffer mémoire est utilisé directement par `pdf-parse`, puis libéré automatiquement. Aucun CV n'est persisté côté serveur.

### Pas de stockage de données sensibles

Les CV des utilisateurs ne sont pas stockés en base de données. Seul le résultat de l'analyse (compétences, score, suggestions) est retourné au frontend.

---

## 8. Gestion des mots de passe (auth legacy)

Le module `auth.js` (route de login/register hors Clerk) utilise **bcrypt** avec 10 rounds de salage :

```js
const hashedPassword = await bcrypt.hash(password, 10)
```

Les mots de passe ne sont jamais stockés en clair. La comparaison se fait avec `bcrypt.compare()` qui est résistante aux attaques timing.

Contraintes de validation :
- Minimum 8 caractères
- Email obligatoire

---

## 9. Configuration CORS

```js
app.use(cors({ origin: '*', credentials: true }))
```

**Note de sécurité** : La configuration actuelle autorise toutes les origines (`*`). En production, `origin` doit être restreint au domaine du frontend pour éviter les attaques CSRF et limiter la surface d'attaque.

Recommandation :
```js
app.use(cors({ origin: 'https://jobaero.votre-domaine.com', credentials: true }))
```

---

## 10. Variables d'environnement

Les secrets ne sont jamais écrits dans le code source. Ils sont injectés via des fichiers `.env` exclus du dépôt git (`.gitignore` liste `*/.env` et `.env`).

### Secrets critiques

| Variable | Description | Risque si exposé |
|----------|-------------|-----------------|
| `CLERK_SECRET_KEY` | Clé secrète Clerk | Accès complet à la gestion des utilisateurs |
| `CLERK_WEBHOOK_SECRET` | Secret de validation des webhooks | Injection de faux événements Clerk |
| `GROQ_API_KEY` | Clé API Groq | Consommation frauduleuse du LLM |
| `DB_PASSWORD` | Mot de passe MySQL | Accès direct à la base de données |

---

## 11. Gestion des erreurs

Le middleware `error.js` capture toutes les exceptions non gérées et retourne une réponse générique :

```js
res.status(500).json({ error: 'Erreur interne du serveur' })
```

Les détails de l'erreur (stack trace, message interne) ne sont jamais exposés au client pour éviter la divulgation d'informations sensibles sur l'infrastructure. Les erreurs sont loguées côté serveur via `console.error`.

---

## 12. Résumé des protections en place

| Menace | Protection | Fichier |
|--------|-----------|---------|
| Authentification faible | JWT Clerk + validation serveur | `middlewares/auth.js` |
| Force brute | Rate limiting auth (5 req/15min) | `middlewares/Spam.js` |
| DDoS applicatif | Rate limiting global (100 req/min) | `middlewares/Spam.js` |
| Injection SQL | Requêtes paramétrées mysql2 | Tous les fichiers `routes/` |
| XSS / Clickjacking | Helmet.js (CSP, X-Frame, XSS) | `app.js` |
| Webhooks falsifiés | Vérification signature Svix | `routes/clerkWebhooks.js` |
| Stockage de CV | Buffer mémoire uniquement (multer) | `routes/cv.js`, `routes/chat.js` |
| Exposition de secrets | Variables d'environnement + .gitignore | `.gitignore`, `.env` |
| Mots de passe en clair | bcrypt (10 rounds) | `routes/auth.js` |
| Divulgation d'erreurs | Réponse générique 500 | `middlewares/error.js` |
