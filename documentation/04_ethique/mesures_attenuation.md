# Mesures d'Atténuation — JobAero

## 1. Introduction

Pour chaque risque identifié dans le fichier `risques_identifies.md`, des mesures concrètes ont été mises en place ou planifiées pour réduire la probabilité d'occurrence et limiter l'impact en cas d'incident.

---

## 2. Mesures liées aux données personnelles

### Mesure 1 — Protection contre les fuites de données (Risque 1)

**Actions mises en place :**

- Utilisation de **requêtes paramétrées** (`?` placeholders) avec `mysql2` dans tout le backend — aucune concaténation de chaînes pour les requêtes SQL
- Authentification centralisée via **Clerk** — JobAero ne stocke jamais de mots de passe en clair ni de tokens de session
- Les variables sensibles (clés API, mots de passe DB) sont gérées via des fichiers `.env` exclus du dépôt Git (`.gitignore`)
- Les conteneurs Docker sont isolés dans un réseau interne — seuls les ports nécessaires sont exposés à l'extérieur

---

### Mesure 2 — Traitement volatile des CV (Risque 2)

**Actions mises en place :**

- `multer` est configuré en mode **stockage mémoire** (`memoryStorage()`) — les fichiers PDF ne touchent jamais le disque dur
- Dès que `pdf-parse` extrait le texte et que la requête Groq est envoyée, le buffer est **immédiatement libéré** de la mémoire Node.js
- Aucun CV n'est sauvegardé en base de données, ni dans un système de fichiers — zéro persistance
- Le texte extrait n'est transmis qu'à Groq via une **connexion HTTPS chiffrée**

---

### Mesure 3 — Chiffrement des communications (Risque 3)

**Actions mises en place :**

- Toutes les communications entre le frontend et le backend sont chiffrées via **HTTPS** en production
- Les appels vers l'API Groq et l'API WeLoveDevs utilisent exclusivement **HTTPS**
- Les tokens JWT Clerk sont transmis dans les headers Authorization (`Bearer <token>`) et jamais dans les URLs

---

## 3. Mesures liées à l'intelligence artificielle

### Mesure 4 — Réduction des biais algorithmiques (Risque 4)

**Actions mises en place :**

- Le **system prompt** de Fruti est soigneusement rédigé pour encourager des réponses neutres, inclusives et non discriminatoires
- Fruti ne demande jamais d'informations sur le genre, l'origine ou la situation familiale de l'utilisateur — seuls les critères professionnels pertinents sont collectés (domaine, contrat, localisation, expérience)
- La sélection des offres est basée sur des **critères objectifs** (titre, description, localisation) et non sur des attributs personnels

---

### Mesure 5 — Gestion des hallucinations (Risque 5)

**Actions mises en place :**

- Le system prompt de Fruti lui enjoint explicitement de **ne mentionner que les offres réellement présentes** dans la base de données (injectées dans le contexte via RAG)
- Les offres affichées dans les réponses de Fruti proviennent directement d'une **requête SQL vérifiée** — Fruti ne peut pas inventer d'offres
- Un message de disclaimer peut être ajouté dans l'interface pour rappeler que Fruti est une IA et que ses conseils ne remplacent pas un professionnel RH

---

### Mesure 6 — Résilience face à la dépendance Groq (Risque 6)

**Actions mises en place :**

- Le backend retourne une erreur HTTP `503` claire avec un message explicite si la clé Groq n'est pas configurée ou si l'API est indisponible
- La plateforme reste entièrement fonctionnelle sans le chatbot — les offres sont consultables directement via la page `/offres` et la carte `/carte`
- **Plan de fallback** : migration vers une autre API LLM (OpenAI, Mistral, Anthropic) possible en changeant uniquement l'URL et le modèle dans la route `/chat`

---

## 4. Mesures liées aux données des offres

### Mesure 7 — Fraîcheur des offres (Risque 7)

**Actions mises en place :**

- La date d'ingestion (`created_at`) est stockée pour chaque offre — les offres sont triées par date décroissante
- Le pipeline d'ingestion peut être **déclenché manuellement** depuis l'interface admin ou via l'API `/ingestion/run`
- Le système de **déduplication** (vérification titre + société avant insertion) évite les doublons lors des relances du pipeline

---

### Mesure 8 — Résilience face à WeLoveDevs (Risque 8)

**Actions mises en place :**

- Les offres sont **stockées localement dans MySQL** après ingestion — la plateforme ne dépend pas de WeLoveDevs en temps réel pour l'affichage
- Si l'API WeLoveDevs est indisponible lors d'un pipeline, les erreurs sont loguées et les offres déjà en base restent affichées
- L'architecture du pipeline (fetcher → normalizer → insert) est conçue pour être facilement adaptable à d'autres sources d'offres

---

## 5. Mesures liées à la sécurité applicative

### Mesure 9 — Protection contre les injections SQL (Risque 9)

**Actions mises en place :**

- **100% des requêtes SQL** dans le backend utilisent des **requêtes paramétrées** avec `mysql2` — aucune concaténation de chaîne
- Les filtres de recherche (`search`, `location`, `contract_type`) sont passés en tant que paramètres `?` et échappés automatiquement par le driver
- Exemple dans la route `/offres` :
  ```js
  query += ' AND location LIKE ?'
  params.push(`%${location}%`)
  // mysql2 échappe automatiquement la valeur
  ```

---

### Mesure 10 — Protection contre le spam et la prompt injection (Risque 10)

**Actions mises en place :**

- **Rate limiting global** via `express-rate-limit` (middleware `Spam.js`) appliqué sur toutes les routes du backend — limite le nombre de requêtes par IP par fenêtre de temps
- Le **system prompt** de Fruti est transmis en tant que message `system` (non modifiable par l'utilisateur) et positionné en premier dans le tableau de messages envoyé à Groq
- Le backend valide que le champ `messages` est bien un tableau non vide avant tout traitement

---

## 6. Synthèse des mesures

| Risque | Mesure principale | Statut |
|--------|-------------------|--------|
| Fuite données utilisateurs | Requêtes paramétrées + Clerk + .env | Implémenté |
| Stockage CV | multer memoryStorage + buffer libéré | Implémenté |
| Transmission non sécurisée | HTTPS + Bearer token | Implémenté |
| Biais algorithmique | System prompt neutre + critères objectifs | Implémenté |
| Hallucinations LLM | RAG SQL + offres vérifiées en contexte | Implémenté |
| Dépendance Groq | Fallback gracieux + 503 explicite | Implémenté |
| Offres obsolètes | created_at + pipeline manuel + dédup | Implémenté |
| Dépendance WeLoveDevs | Stockage local MySQL | Implémenté |
| Injection SQL | Requêtes paramétrées mysql2 | Implémenté |
| Spam / Prompt injection | Rate limiter + system prompt protégé | Implémenté |
