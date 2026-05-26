# Objectifs du chatbot — Fruti

## 1. Présentation de Fruti

Fruti est le chatbot intelligent intégré à la plateforme JobAero. Son nom est un clin d'œil direct au Frutiger Aero, l'aesthetic visuel qui guide l'identité de la plateforme. Fruti se présente sous la forme d'une mascotte robot — une icône cliquable située directement sur le site JobAero, qui ouvre une interface de chat style SMS, intuitive et familière pour tous les utilisateurs.

Fruti n'est pas un simple assistant générique : c'est un conseiller emploi intelligent, conçu spécifiquement pour accompagner les développeurs, designers et artistes digitaux dans leur recherche d'opportunités professionnelles. Son objectif principal est de cibler la meilleure offre possible pour chaque utilisateur, grâce à un dialogue guidé et personnalisé.

---

## 2. Objectifs principaux

### Objectif 1 — Recherche guidée par dialogue

Le premier objectif de Fruti est d'accompagner l'utilisateur dans sa recherche d'emploi de manière progressive et personnalisée. Lorsque Fruti détecte dans la conversation des mots clés liés à la recherche d'emploi — comme "offre", "emploi", "job", "trouver", "cherche" — il engage automatiquement un dialogue guidé avec l'utilisateur.

Ce dialogue se déroule en plusieurs étapes :

**Étape 1 — Domaine de recherche**
Fruti demande à l'utilisateur dans quel domaine il recherche un emploi : développement web, mobile, data, design UI/UX, illustration, 3D, DevOps, etc.

**Étape 2 — Type de contrat**
Fruti demande quel type de contrat l'utilisateur recherche : CDI, CDD, stage, alternance, freelance.

**Étape 3 — Formation et niveau d'expérience**
Fruti demande le niveau d'études et d'expérience de l'utilisateur afin d'affiner les résultats et d'éviter de proposer des offres inadaptées à son profil.

**Étape 4 — Localisation**
Fruti détecte automatiquement la localisation mentionnée par l'utilisateur dans la conversation. Si l'utilisateur écrit "je suis à Marseille" ou "je cherche dans le 13ème arrondissement", Fruti extrait cette information et filtre les offres en conséquence, en remontant uniquement les offres dont la localisation correspond exactement à la ville ou au secteur mentionné.

**Étape 5 — Mobilité et permis**
Fruti demande si l'utilisateur est mobile géographiquement et s'il possède le permis de conduire, afin d'élargir ou de restreindre les résultats selon sa situation.

**Résultat — Offres ciblées**
Une fois toutes les informations collectées, Fruti interroge l'API WeLoveDevs et retourne une sélection d'offres personnalisées, avec pour chaque offre : le nom de l'employeur, la localisation précise, les conditions de travail, le type de contrat et un lien direct vers la page de l'offre.

---

### Objectif 2 — Analyse et évaluation du CV

Le deuxième objectif de Fruti est d'aider l'utilisateur à évaluer la qualité de son CV et à identifier les offres les plus adaptées à son profil.

Lorsque l'utilisateur souhaite faire analyser son CV, Fruti lui demande de le lui envoyer. Le bot analyse ensuite le CV selon un ensemble de critères prédéfinis :

**Critères d'évaluation d'un bon CV :**
- Présence des informations essentielles (nom, prénom, coordonnées, email, LinkedIn/GitHub)
- Clarté et lisibilité de la mise en page
- Présence d'une accroche ou d'un résumé professionnel
- Liste des compétences techniques clairement identifiées
- Expériences professionnelles avec dates, entreprises et descriptions
- Formation et diplômes mentionnés
- Projets personnels ou portfolio (particulièrement important pour les profils tech et créatifs)

En fonction de cette analyse, Fruti donne un feedback structuré à l'utilisateur :
- Si le CV répond aux critères → Fruti valide et suggère des offres correspondant au profil détecté
- Si des éléments manquent → Fruti indique précisément ce qui pourrait être amélioré et pourquoi

Cette fonctionnalité transforme Fruti en véritable conseiller carrière, au-delà d'un simple moteur de recherche d'offres.

---

## 3. Interface et expérience utilisateur

Fruti est accessible directement depuis le site JobAero via une icône de mascotte robot, positionnée de manière visible sur la plateforme. Un clic sur cette icône ouvre une interface de chat style SMS — légère, intuitive et familière, que tous les utilisateurs savent utiliser instinctivement.

L'interface de Fruti respecte l'identité visuelle de JobAero : palette Frutiger Aero, tons doux et lumineux, bulles de messages épurées. L'expérience est cohérente du début à la fin — de l'arrivée sur le site jusqu'à la candidature à une offre.

Fruti possède une personnalité douce, encourageante et accessible. Il ne se contente pas de retourner des résultats : il guide, rassure et accompagne l'utilisateur tout au long de sa recherche.

---

## 4. Objectifs métier

| Objectif | Description | Impact attendu |
|----------|-------------|----------------|
| Automatisation de la recherche | Remplacer la navigation manuelle par un dialogue guidé | Réduction du temps de recherche |
| Personnalisation des résultats | Filtrer les offres selon le profil exact de l'utilisateur | Augmentation de la pertinence des offres |
| Amélioration des candidatures | Analyser et conseiller sur le CV | Meilleure qualité des candidatures |
| Engagement utilisateur | Interface chat familière et mascotte attachante | Augmentation du temps passé sur la plateforme |
| Réduction du stress | Atmosphère apaisante et dialogue bienveillant | Meilleure expérience utilisateur globale |

---

## 5. Contraintes techniques

Conformément aux règles du projet, l'intelligence et la logique de Fruti sont entièrement développées par l'équipe. Le chatbot repose sur un système de détection de mots clés et de dialogue guidé, couplé à des appels à l'API WeLoveDevs pour récupérer les offres en temps réel. Aucune API d'IA prête à l'emploi (ChatGPT, Claude, Gemini) n'est utilisée — la logique de traitement est entièrement maîtrisée et adaptée par l'équipe de développement.

## Nouvelles Fonctionnalités Produit

### 1. Carte Interactive des Offres
* **Rationale :** La recherche traditionnelle par liste manque de contexte géographique. Cette carte transforme l'expérience utilisateur en remplaçant la recherche textuelle par une exploration spatiale, permettant d'évaluer instinctivement les temps de trajet et l'attractivité des secteurs.
* **Fonctionnalités UX :**
    * **Clustering Dynamique :** Les offres sont regroupées dans des bulles numériques globales qui s'affinent en marqueurs individuels lors du zoom.
    * **Fiches Aperçu (Pop-ups) :** Un clic sur un marqueur ouvre une mini-carte affichant le titre du poste, l'entreprise, le contrat, et un bouton d'action vers l'offre complète.
    * **Filtres Spatiaux :** Possibilité de filtrer les offres par rayon kilométrique autour de la position de l'utilisateur.

### 2. Chatbot Assistant (Style WhatsApp)
* **Rationale :** Réduit la friction cognitive des formulaires classiques grâce à une interface conversationnelle familière (style WhatsApp) qui agit comme un copilote de carrière IA.
* **Parcours Utilisateur :**
    * **Interface Familière :** Design reprenant les codes de WhatsApp (bulles vertes/grises, indicateur d'écriture, avatar de la mascotte).
    * **Analyse de CV :** L'utilisateur glisse-dépose son CV en PDF. Le bot extrait les données et identifie instantanément les compétences manquantes ainsi que les axes d'amélioration.
    * **Recherche Contextuelle :** L'utilisateur exprime son besoin en langage naturel (*"Je cherche une alternance React sur Marseille"*), et le bot renvoie les offres correspondantes sous forme de cartes riches dans le chat.

