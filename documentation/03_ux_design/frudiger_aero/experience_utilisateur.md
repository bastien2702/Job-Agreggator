# Expérience Utilisateur — JobAero

## 1. Principes UX fondamentaux

L'expérience utilisateur de JobAero est construite autour d'un constat simple : **la recherche d'emploi est anxiogène**. Chaque décision de design — visuelle, interactive ou architecturale — vise à réduire ce stress et transformer une expérience souvent décourageante en quelque chose de fluide, lumineux et motivant.

Les trois principes qui guident l'ensemble des choix UX :

- **Clarté** — Chaque information est immédiatement lisible. Aucun élément ne crée de friction cognitive inutile.
- **Fluidité** — Le chemin entre l'arrivée sur le site et la candidature à une offre comporte le moins d'étapes possible.
- **Apaisement** — L'aesthetic Frutiger Aero, les animations douces et le ton bienveillant de Fruti créent une atmosphère de confiance.

---

## 2. Parcours utilisateur principal

### Candidat en recherche active

```
Arrivée sur la Home
       ↓
Barre de recherche (poste + ville + type de contrat)
       ↓
Page /offres — liste filtrée avec catégories colorées
       ↓
Clic sur une OfferCard
       ↓
Page /offres/:id — détail complet de l'offre
       ↓
Bouton "Postuler maintenant" → redirection WeLoveDevs
```

### Candidat guidé par le chatbot Fruti

```
Arrivée sur la Home ou /chat
       ↓
Dialogue guidé : domaine → contrat → localisation → niveau
       ↓
Fruti propose des offres depuis la base de données (RAG)
       ↓
Clic sur l'offre suggérée → /offres/:id
       ↓
Candidature
```

### Candidat via la carte interactive

```
Page /carte
       ↓
Vue cartographique des offres (markers par ville)
       ↓
Filtres : type de contrat, région
       ↓
Clic sur un marker → pop-up avec résumé de l'offre
       ↓
"Voir l'offre" → /offres/:id
```

---

## 3. Principes d'interaction

### Navigation

La barre de navigation (Navbar) est persistante sur toutes les pages. Elle propose les accès directs aux sections clés : Emplois, Carte, Chat, Dashboard. Sur mobile, elle se réduit.

### Chargement

Les états de chargement sont toujours indiqués : spinner animé ou texte "Chargement des offres…" pendant les appels API. L'utilisateur sait toujours que quelque chose se passe.

### Feedback immédiat

- Les filtres de recherche appliquent les résultats dès qu'on clique "Filtrer" ou qu'on appuie sur Entrée
- Les erreurs API affichent un message explicite ("Aucune offre trouvée. Essaie d'autres filtres.")
- Le chatbot affiche un indicateur typing pendant que Fruti génère sa réponse

### Accessibilité

- Contraste élevé entre le texte foncé (`#1a3a4a`) et le fond blanc/translucide
- Les boutons ont des états hover/focus visibles
- Les cards d'offres sont cliquables dans leur totalité (pas seulement un lien)

---

## 4. Pages clés — détail UX

### Home (`/`)

La page d'accueil est le point d'entrée principal. Elle se compose de :

1. **Hero** — Titre "Trouvez l'emploi de vos rêves" avec barre de recherche centrale (poste + ville + contrat). Stats dynamiques (nombre d'offres, entreprises) chargées depuis l'API.
2. **Catégories populaires** — 6 catégories de métiers (Développement, Design, Marketing, Alternance, IT Support, Stage) avec le nombre d'offres correspondant. Un clic redirige vers `/offres` filtré.
3. **Offres récentes** — Les 4 dernières offres ingérées, en grille 2 colonnes. Bouton "Voir tout →" vers `/offres`.

### Offres (`/offres`)

Page de liste principale avec :
- Filtres par catégorie (boutons colorés en chips)
- Barre de recherche texte + localisation + type de contrat
- Grille d'OfferCards responsive (`auto-fill, minmax 300px`)
- Compteur d'offres trouvées

### OfferDetail (`/offres/:id`)

Page de détail d'une offre avec layout deux colonnes :
- **Colonne principale** : logo entreprise, titre, meta (lieu, contrat, salaire), description complète
- **Sidebar** : carte "Postuler" avec CTA principal + bouton Sauvegarder + récapitulatif des infos clés

### Chat (`/chat`)

Interface chatbot style SMS :
- Bulle de messages alternées (utilisateur / Fruti)
- Upload de CV par drag & drop (PDF uniquement)
- Les offres suggérées par Fruti apparaissent en cartes cliquables dans le chat

### MapView (`/carte`)

Carte interactive Leaflet :
- Markers circulaires groupés par ville, colorés par type de contrat
- Pop-up au clic avec titre, entreprise, contrat et lien direct vers l'offre
- Filtres par contrat et par région en overlay sur la carte
- Calcul de distance et coût carburant entre deux points

### Dashboard (`/dashboard`)

Tableau de bord analytique (utilisateur connecté) :
- 4 KPIs en cards (total offres, score moyen IA, villes distinctes, catégories)
- Graphique bâtons "Top villes de recrutement"
- Pie chart "Répartition par catégorie"
- Pie chart "Types de contrats"
- Liste filtrée des offres avec panneau IA (catégorie + score + résumé)

---

## 5. Animations et micro-interactions

- **Cards** : légère élévation au hover (transform + box-shadow)
- **Fruti FAB** : animation de lévitation (flottement continu)
- **Buttons** : transition couleur 0.15s ease
- **Filter chips** : transition background/color avec ombre colorée au clic
- **Carte** : zoom fluide, markers avec animation d'apparition

---

## 6. Responsive design

| Breakpoint | Comportement |
|---|---|
| Desktop (>1024px) | Grille 3-4 colonnes, layout sidebar, catégories 6 colonnes |
| Tablette (768-1024px) | Grille 2 colonnes, filtres en wrap |
| Mobile (<768px) | Grille 1 colonne, barre de recherche en stack vertical |

---

## 7. Ton éditorial

Le ton de JobAero est **bienveillant, direct et encourageant**. Quelques exemples :

- "Trouvez l'emploi de vos rêves" (pas "Cherchez des offres")
- "Aucune offre trouvée. Essaie d'autres filtres." (pas "0 résultats")
- Fruti : "Je suis JobBot, l'assistant IA de JobAero. Je t'aide à trouver des offres !" (tutoyement)
- "✨ Des milliers d'opportunités vous attendent" (badge hero)

Ce ton transforme chaque interaction en moment positif, cohérent avec l'aesthetic Frutiger Aero qui promet un futur lumineux et accessible.
