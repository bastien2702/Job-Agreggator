# Gestion des Données — JobAero (RGPD)

## 1. Cadre légal

JobAero collecte et traite des données personnelles dans le cadre du **Règlement Général sur la Protection des Données (RGPD)** de l'Union Européenne (Règlement (UE) 2016/679). Ce règlement impose des obligations strictes à tout service numérique manipulant des données de citoyens européens.

Les principes fondamentaux du RGPD appliqués à JobAero :

- **Licéité** : les données sont collectées avec le consentement explicite de l'utilisateur (inscription)
- **Minimisation** : seules les données strictement nécessaires au fonctionnement sont collectées
- **Limitation de la conservation** : les données ne sont pas conservées indéfiniment
- **Intégrité et confidentialité** : les données sont protégées contre tout accès non autorisé
- **Transparence** : les utilisateurs savent quelles données sont collectées et pourquoi

---

## 2. Données collectées

### Données des utilisateurs (table `users`)

| Donnée | Type | Origine | Finalité |
|--------|------|---------|---------|
| `clerk_id` | Identifiant unique | Clerk (auth) | Lier le compte Clerk au profil MySQL |
| `email` | Email | Inscription | Identification de l'utilisateur |
| `role` | Enum (user/admin) | Assigné manuellement | Contrôle d'accès |
| `personality` | Varchar | Quiz JobAero | Personnalisation de l'expérience |
| `created_at` | Timestamp | Automatique | Gestion des comptes |

**Ce qui n'est PAS collecté :** nom complet, date de naissance, numéro de téléphone, adresse postale, données bancaires.

### Données des offres (table `offers`)

Les offres proviennent exclusivement de l'API WeLoveDevs et ne contiennent aucune donnée personnelle d'utilisateur. Ce sont des données publiques (offres d'emploi publiées par des entreprises).

### Données de session

- **Token JWT Clerk** : stocké dans `localStorage`, expiré toutes les 50 minutes et rafraîchi automatiquement
- **Profil utilisateur** : stocké dans `localStorage` (`user` clé JSON) pour éviter les rechargements API inutiles

Ces données sont supprimées à la déconnexion (`localStorage.removeItem`).

---

## 3. Données sensibles — CV

### Traitement du CV (analyse par Fruti)

C'est la donnée la plus sensible traitée par JobAero. Un CV contient des données personnelles hautement confidentielles : nom, prénom, adresse, numéro de téléphone, parcours professionnel et personnel, parfois situation familiale.

**Principe appliqué : traitement volatile (en mémoire uniquement)**

1. Le fichier PDF est transmis via HTTPS au backend
2. `multer` l'intercepte en `memoryStorage()` — **jamais écrit sur le disque**
3. `pdf-parse` extrait le texte en RAM
4. Le texte est transmis à l'API Groq via HTTPS pour analyse
5. **Le buffer mémoire est libéré immédiatement** après la transmission
6. Aucun CV n'est stocké en base de données, sur le serveur ou dans un fichier

**Durée de conservation** : **0 seconde** — le CV n'est jamais persisté.

---

## 4. Droits des utilisateurs (RGPD Art. 15-22)

| Droit | Description | Comment l'exercer chez JobAero |
|-------|-------------|-------------------------------|
| Droit d'accès | Obtenir une copie de ses données | Page `/profil` — affichage des données du compte |
| Droit de rectification | Corriger ses données | Modification via le profil Clerk |
| Droit à l'effacement | Supprimer son compte | Suppression du compte Clerk + suppression en base |
| Droit à la portabilité | Exporter ses données | Export JSON disponible sur demande |
| Droit d'opposition | S'opposer au traitement | Déconnexion + suppression du compte |
| Droit à la limitation | Restreindre le traitement | Suspension du compte possible |

---

## 5. Sécurité des données

### Authentification

Gérée intégralement par **Clerk**, un service d'authentification certifié SOC 2 Type II. Clerk gère :
- Le hachage et stockage sécurisé des mots de passe
- La rotation des sessions
- La détection des connexions suspectes
- L'envoi d'emails de vérification

JobAero **ne stocke jamais** de mot de passe.

### Base de données

- Accès restreint au réseau interne Docker (le port MySQL 3306 n'est pas exposé publiquement en production)
- Requêtes paramétrées exclusivement (protection contre les injections SQL)
- Mot de passe DB stocké dans les variables d'environnement (`.env`)

### Communications

- Toutes les communications client ↔ serveur via HTTPS en production
- Les tokens JWT sont transmis dans les headers Authorization, jamais dans les URLs
- Les webhooks Clerk sont validés par signature HMAC (bibliothèque `svix`)

---

## 6. Tiers et sous-traitants

| Tiers | Rôle | Données transmises | Localisation |
|-------|------|--------------------|-------------|
| **Clerk** | Authentification | Email, identité | États-Unis (EU Data Residency disponible) |
| **Groq** | LLM (chatbot + CV) | Texte des messages, texte extrait du CV | États-Unis |
| **WeLoveDevs** | Source des offres | Aucune donnée utilisateur | France |
| **MySQL** | Base de données | Toutes les données utilisateurs | Hébergement propre (Docker) |

**Clause RGPD** : Clerk et Groq proposent des DPA (Data Processing Agreements) conformes au RGPD. Le transfert de données vers les États-Unis est couvert par les Clauses Contractuelles Types (CCT) de la Commission européenne.

---

## 7. Durée de conservation

| Donnée | Durée de conservation |
|--------|-----------------------|
| Compte utilisateur | Jusqu'à suppression par l'utilisateur |
| Token JWT | 50 minutes (puis rafraîchi ou invalidé) |
| CV soumis | 0 seconde (traitement en mémoire, non persisté) |
| Offres d'emploi | Indéfiniment (données publiques non personnelles) |
| Logs serveur | 30 jours maximum |

---

## 8. Contact et DPO

Pour toute question relative à la gestion des données personnelles ou pour exercer vos droits RGPD, contacter l'équipe JobAero via GitHub Issues du projet :

**Dépôt** : github.com/EpitechBachelorPromo2028/B-YEP-200-MAR-2-1-jobaggregator-4
