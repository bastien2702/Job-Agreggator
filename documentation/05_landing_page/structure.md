# Structure de la Landing Page — JobAero

## 1. Vue d'ensemble

La landing page de JobAero est la page d'accueil (`/`) du site. Elle est construite dans le composant `frontend/src/pages/Home.jsx` et constitue la première impression de l'utilisateur sur la plateforme. Sa structure est pensée pour convertir immédiatement le visiteur : lui donner envie de chercher une offre et de rester sur le site.

---

## 2. Structure générale

```
┌──────────────────────────────────────────────────┐
│                   NAVBAR                          │
│  Logo | Emplois | Carte | Chat | Dashboard | Auth │
├──────────────────────────────────────────────────┤
│                                                   │
│                   SECTION HERO                    │
│  Badge "Des milliers d'opportunités"              │
│  Titre principal H1                               │
│  Barre de recherche (poste + ville + contrat)     │
│  Stats (offres, entreprises, candidats)           │
│                                                   │
├──────────────────────────────────────────────────┤
│                                                   │
│              SECTION CATÉGORIES                   │
│  Titre "Catégories populaires"                    │
│  Grille 6 catégories avec icônes et compteurs     │
│                                                   │
├──────────────────────────────────────────────────┤
│                                                   │
│              SECTION OFFRES RÉCENTES              │
│  Titre "Offres récentes" + lien "Voir tout →"     │
│  Grille 2x2 des dernières offres (OfferCards)     │
│                                                   │
├──────────────────────────────────────────────────┤
│                   FOOTER                          │
└──────────────────────────────────────────────────┘
```

---

## 3. Détail de chaque section

### Section 1 — Navbar

Composant persistant (`Navbar.jsx`) présent sur toutes les pages. Sur la landing page, il est transparent et laisse transparaître le fond Frutiger Aero.

**Éléments :**
- Logo JobAero (texte ou image)
- Liens : Emplois (`/offres`), Carte (`/carte`), Chat (`/chat`), Dashboard (`/dashboard`)
- Bouton Profil (si connecté) ou boutons Login / Register (si non connecté)

---

### Section 2 — Hero

C'est la section la plus importante de la landing page. Elle occupe le haut de l'écran et concentre la proposition de valeur principale.

**Sous-éléments :**

**Badge introductif**
- Pastille glassmorphique : "✨ Des milliers d'opportunités vous attendent"
- Style : fond blanc translucide, bordure fine, texte vert menthe

**Titre principal (H1)**
- Texte : "Trouvez l'emploi de vos rêves"
- "de vos rêves" en dégradé vert-turquoise (gradient text)
- Police : Varela Round, 68px, font-weight 900

**Barre de recherche**
- Fond glassmorphique (rgba blanc + backdrop-filter blur)
- 3 champs : Poste/mots-clés | Ville/région | Type de contrat (select)
- Bouton "Rechercher" en style Frutiger Aero (dégradé bleu translucide)
- Action : redirige vers `/offres?search=...&location=...&contract_type=...`

**Stats en temps réel**
- 3 chips glassmorphiques : `{total} offres` | `{companies} entreprises` | `50k+ candidats`
- Les 2 premiers sont dynamiques (chargés depuis `/api/offres?limit=500`)

---

### Section 3 — Catégories populaires

Grille de 6 catégories de métiers. Permet une navigation rapide vers les offres par domaine.

**Catégories :**

| Icône | Label | Filtrage |
|-------|-------|---------|
| 💻 | Développement | `?search=développeur` |
| 🎨 | Design | `?search=design` |
| 📈 | Marketing | `?search=marketing` |
| 🎓 | Alternance | `?contract_type=Alternance` |
| 🖥️ | IT Support | `?search=support` |
| 🚀 | Stage | `?contract_type=Stage` |

**Design :**
- Cards glassmorphiques avec fond dégradé coloré propre à chaque catégorie
- Icône emoji (24px) + label + compteur dynamique d'offres
- Effet de brillance (shine) en overlay en haut de chaque card
- Clic → navigation vers `/offres` avec les filtres correspondants

---

### Section 4 — Offres récentes

Affiche les 4 dernières offres ingérées pour donner un aperçu immédiat du contenu disponible.

**Structure :**
- Header : titre "💼 Offres récentes" + bouton "Voir tout →" (lien vers `/offres`)
- Grille 2 colonnes de `OfferCard`
- État de chargement : texte "Chargement des offres..."
- État vide : texte "Aucune offre disponible pour le moment."

**OfferCard — contenu affiché :**
- Badge coloré type de contrat
- Salaire (si disponible)
- Titre du poste
- Entreprise + ville
- Catégorie IA + score de pertinence

---

### Section 5 — Footer

Footer minimal en bas de page. Actuellement en cours de développement.

**Contenu prévu :**
- Liens légaux (mentions légales, RGPD, politique de confidentialité)
- Liens vers les réseaux sociaux
- Copyright JobAero

---

## 4. Layout et responsive

| Zone | Desktop | Mobile |
|------|---------|--------|
| Hero | Centré, padding 80px top | Padding 40px, titre 36px |
| Barre de recherche | Flex horizontal, max-width 820px | Stack vertical |
| Catégories | Grille 6 colonnes | Grille 2 colonnes |
| Offres récentes | Grille 2 colonnes | Grille 1 colonne |

---

## 5. Background Frutiger Aero (couches)

Le fond de la landing page est une composition en 6 couches superposées :

1. **Image de fond** (`aero.png`) — image pleine page, `background-attachment: fixed`, `z-index: -10`
2. **Layer 1** — radial gradient blanc en haut à gauche (effet lumière), `z-index: -9`
3. **Layer 2** — radial gradient turquoise en bas à droite, `z-index: -9`
4. **Layer 3** — radial gradient blanc central (adoucit l'ensemble), `z-index: -9`
5. **Orbes** — 4 cercles floutés (bleu ciel, vert menthe, bleu clair, vert pâle) positionnés aux coins, `z-index: -8`
6. **Shine bar** — gradient vertical blanc en haut de page (effet reflet vitré), `z-index: -7`

Toutes ces couches sont en `position: fixed` et `pointer-events: none` pour ne pas interférer avec les interactions utilisateur.
