# Contenu de la Landing Page — JobAero

## 1. Textes et copywriting

### Badge hero

> ✨ Des milliers d'opportunités vous attendent

**Objectif** : Créer une accroche positive dès le premier regard. Le badge en style glassmorphique capte l'œil avant le titre principal et installe un sentiment d'abondance et d'espoir.

---

### Titre principal (H1)

> Trouvez l'emploi  
> **de vos rêves**

**Objectif** : Adresse directement le désir profond de l'utilisateur. "de vos rêves" en dégradé vert-turquoise est le point focal visuel de toute la page.

---

### Barre de recherche — Placeholders

| Champ | Placeholder |
|-------|-------------|
| Poste | `Poste, mots-clés...` |
| Ville | `Ville, région...` |
| Contrat | `Tous types` (default) |

**Options du select :** Tous types / CDI / CDD / Stage / Alternance / Freelance

---

### Stats dynamiques

Les 3 chips sous la barre de recherche affichent des données réelles depuis la base :

- `{N} offres` — nombre total d'offres dans la base MySQL
- `{N} entreprises` — nombre d'entreprises distinctes
- `50k+ candidats` — valeur fixe (social proof)

**Objectif** : Des chiffres réels rassurent l'utilisateur sur la vitalité de la plateforme.

---

### Section Catégories — Titre

> 🌟 Catégories populaires

---

### Catégories — Contenu

| Catégorie | Icône | Recherche appliquée |
|-----------|-------|---------------------|
| Développement | 💻 | `?search=développeur` |
| Design | 🎨 | `?search=design` |
| Marketing | 📈 | `?search=marketing` |
| Alternance | 🎓 | `?contract_type=Alternance` |
| IT Support | 🖥️ | `?search=support` |
| Stage | 🚀 | `?contract_type=Stage` |

Chaque catégorie affiche dynamiquement le nombre d'offres correspondantes dans la base.

---

### Section Offres récentes — Titre

> 💼 Offres récentes

Avec un lien "Voir tout →" qui redirige vers `/offres`.

---

### OfferCard — Informations affichées

Pour chaque offre dans la grille :
- **Badge** : type de contrat (CDI, Stage...) coloré selon la catégorie IA
- **Salaire** : fourchette salariale si disponible
- **Titre** : intitulé exact du poste
- **Entreprise et ville** : "NomEntreprise • Ville"
- **Catégorie IA** : libellé de la catégorie (ex: "🏷️ Web Engineering")
- **Score de pertinence** : score IA en % (ex: "85%")

---

## 2. CTAs (Call To Action)

### CTA principal — Barre de recherche

**Texte** : `Rechercher`
**Action** : Redirige vers `/offres` avec les paramètres saisis
**Style** : Bouton Frutiger Aero bleu translucide, texte bleu foncé, font-weight 800

---

### CTA secondaire — Catégories

**Action** : Clic sur une catégorie → `/offres?search=X` ou `/offres?contract_type=X`
**Style** : Cards interactives avec effet hover

---

### CTA tertiaire — Voir tout

**Texte** : `Voir tout →`
**Action** : Redirige vers `/offres` (toutes les offres sans filtre)
**Style** : Bouton glassmorphique discret, couleur verte

---

## 3. Contenu dynamique chargé depuis l'API

| Élément | Source | Endpoint |
|---------|--------|---------|
| Nombre d'offres | `pagination.total` | `GET /api/offres?limit=500` |
| Nombre d'entreprises | `Set(offers.map(o => o.company)).size` | idem |
| Compteurs catégories | Filtre local sur les offres chargées | idem |
| 4 offres récentes | `offers.slice(0, 4)` | idem |

---

## 4. États d'interface

### État de chargement

Pendant l'appel API :
- Stats : affichent `…` à la place des chiffres
- Compteurs catégories : affichent `…`
- Offres récentes : texte "Chargement des offres..." centré

### État vide (base sans offres)

Si aucune offre n'est en base :
- Stats : affichent `0 offres`, `0 entreprises`
- Offres récentes : "Aucune offre disponible pour le moment."

Cet état se règle en lançant le pipeline d'ingestion depuis `/admin`.

---

## 5. Liens et navigation

| Élément | Destination |
|---------|-------------|
| Logo | `/` |
| Emplois | `/offres` |
| Carte | `/carte` |
| Chat (Fruti) | `/chat` |
| Dashboard | `/dashboard` |
| Login | `/login` |
| Register | `/register` |
| Catégorie Alternance | `/offres?contract_type=Alternance` |
| Bouton "Voir tout" | `/offres` |
| OfferCard (clic) | `/offres/:id` |

---

## 6. Évolutions prévues

- **Section Newsletter** : encart pour collecter les emails des candidats souhaitant être alertés des nouvelles offres
- **Footer complet** : mentions légales, RGPD, réseaux sociaux, copyright
- **Section témoignages** : retours de candidats ayant trouvé un emploi via JobAero
- **Section "Comment ça marche"** : 3 étapes illustrées (Cherche → Fruti guide → Postule)
