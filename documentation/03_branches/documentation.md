# Branche `documentation`

## Objectif

Rédiger l'ensemble de la documentation du projet : business, technique, UX/design, éthique et landing page.

---

## Ce qui a été fait

### Structure de la documentation

```
documentation/
├── 01_business/
│   ├── chaine_de_valeur.md     # Chaîne de valeur du produit
│   ├── cible_et_besoins.md     # Personas et besoins utilisateurs
│   ├── kpis.md                 # Indicateurs clés de performance
│   ├── objectifs_chatbot.md    # Objectifs métier du chatbot Fruti
│   └── roi.md                  # Retour sur investissement
├── 02_technique/
│   ├── architecture.md         # Architecture complète (4 services Docker)
│   ├── choix_technologiques.md # Justification des choix tech
│   └── deploiement.md          # Guide de déploiement Docker Compose
├── 03_branches/                # Ce dossier — historique des branches
├── 04_ethique/
│   ├── gestion_donnes.md       # RGPD, données personnelles
│   ├── mesures_attenuation.md  # Mesures contre les biais IA
│   └── risques_identifies.md   # Risques identifiés et gestion
└── 05_landing_page/
    ├── contenu.md              # Contenu éditorial de la landing page
    └── structure.md            # Structure et maquette de la landing page
```

### Documents produits

#### Business
- Analyse de la chaîne de valeur et du modèle économique
- Définition des cibles (étudiants, jeunes diplômés) et de leurs besoins
- KPIs pour mesurer le succès de la plateforme
- Objectifs et cas d'usage du chatbot Fruti
- Calcul du ROI et projection de la valeur créée

#### Technique (ADR — Architecture Decision Records)
- `ADR-003-ai-feature.md` : décision d'utiliser Groq + llama pour le chatbot
- `ADR-004-data-feature.md` : décision d'utiliser spaCy pour l'extraction de compétences

#### UX/Design
- Documentation de l'identité visuelle (Frutiger Aero, palette de couleurs)
- Maquettes des pages principales
- Documentation des fonctionnalités interactives (carte, chatbot)

#### Éthique
- Gestion des données personnelles (conformité RGPD)
- Risques identifiés liés à l'IA (biais dans les recommandations)
- Mesures d'atténuation (transparence, données anonymisées)

#### Landing Page
- Structure de la page d'accueil marketing
- Contenu éditorial pour présenter la plateforme

---

## Progression de la branche

1. Identité visuelle et maquettes (structure, couleurs)
2. Fichiers business (KPIs, ROI)
3. Fonctionnalités chatbot et carte interactive
4. Documentation complète intégrée dans les branches de code
