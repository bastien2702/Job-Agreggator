# Cible et besoins

## 1. Identification de la cible

JobAero s'adresse à un public précis, ancré dans la culture numérique et créative. Le choix du Frutiger Aero comme aesthetic visuel n'est pas anodin : il reflète directement l'univers de notre cible, une génération qui a grandi avec Windows Vista, les premiers iPhones et les interfaces glossy des années 2000, et qui aujourd'hui évolue dans les métiers de la tech et du digital.

### Cible principale — les candidats

Notre cible principale regroupe trois profils distincts mais complémentaires :

**Les développeurs** — développeurs web (front-end, back-end, full-stack), développeurs mobile (iOS, Android), développeurs data, DevOps, ingénieurs logiciel. Ce sont des profils techniques qui cherchent des offres adaptées à leurs compétences spécifiques et qui ont peu de temps à consacrer à une recherche fastidieuse.

**Les designers** — UI/UX designers, graphistes, motion designers, product designers. Des profils créatifs et exigeants visuellement, sensibles à l'expérience utilisateur et à l'esthétique d'une plateforme. Le Frutiger Aero parle directement à leur sensibilité artistique.

**Les artistes digitaux** — illustrateurs numériques, artistes 3D, créatifs en reconversion ou en freelance. Des profils souvent à la recherche d'opportunités dans des entreprises qui valorisent la créativité et l'innovation.

Ces trois profils partagent des caractéristiques communes : ils sont à l'aise avec les outils numériques, habitués aux interfaces modernes, actifs sur les réseaux sociaux et sensibles à l'expérience utilisateur. Ils constituent le cœur de cible de JobAero.

### Cible secondaire — les recruteurs

Notre cible secondaire regroupe les entreprises et recruteurs qui cherchent à pourvoir des postes dans les domaines de la tech et du digital : startups, agences créatives, ESN (Entreprises de Services du Numérique), grands groupes avec des équipes tech, studios de jeux vidéo, agences de communication digitale.

### Tranche d'âge et profil

- **18 à 35 ans** principalement — jeunes diplômés, personnes en reconversion, profils juniors et mid-level
- Actifs sur TikTok, Instagram, GitHub, Behance, LinkedIn
- Familiers avec les aesthetics numériques et la culture tech
- En recherche active ou en veille passive sur le marché de l'emploi


## 2. Besoins identifiés

### Besoins des candidats

#### Trouver des offres rapidement et de manière ciblée

La recherche d'emploi est chronophage. Les candidats perdent un temps considérable à parcourir des plateformes généralistes qui mélangent toutes les offres sans distinction. JobAero répond à ce besoin en proposant une plateforme spécialisée dans la tech et le digital, couplée à un chatbot intelligent qui affine la recherche selon le profil de l'utilisateur.

#### Accéder à des informations complètes sur chaque offre

Un candidat a besoin de savoir immédiatement si une offre lui correspond. Cela implique d'avoir accès aux conditions de travail (télétravail, horaires, avantages), à la localisation précise du poste, au nom et au profil de l'employeur, ainsi qu'au type de contrat et à la fourchette salariale. JobAero, via l'API WeLoveDevs, fournit ces informations de manière structurée et lisible.

#### Être guidé dans sa recherche

Tous les candidats ne savent pas exactement ce qu'ils cherchent, ou ne savent pas comment formuler leur recherche efficacement. Le chatbot de JobAero répond à ce besoin en engageant un dialogue guidé avec l'utilisateur : il détecte les intentions (mots clés comme "offre", "emploi", "job", "trouver") et pose des questions ciblées pour affiner la recherche — domaine, localisation, type de contrat, niveau d'expérience. Le résultat est une sélection d'offres personnalisée, directement adaptée au profil de l'utilisateur.

#### Accéder directement à l'offre

Une fois les offres identifiées, le candidat doit pouvoir accéder directement à la page de l'offre sans friction supplémentaire. Le chatbot fournit un lien direct vers chaque offre, réduisant le nombre d'étapes entre la recherche et la candidature.

#### Vivre une expérience utilisateur agréable

La recherche d'emploi est souvent une période de stress et d'incertitude. JobAero répond à ce besoin émotionnel en proposant une interface apaisante, inspirée du Frutiger Aero, qui transforme une expérience anxiogène en quelque chose de doux, de lumineux et d'encourageant.

---

### Besoins des recruteurs

#### Toucher des profils qualifiés dans la tech et le créatif

Les recruteurs qui cherchent des développeurs, designers ou artistes digitaux peinent souvent à trouver des plateformes spécialisées. JobAero leur offre une visibilité directe auprès d'une audience ciblée et qualifiée.

#### Réduire le temps de recrutement

En centralisant les offres et en les rendant facilement accessibles via le chatbot, JobAero réduit le délai entre la publication d'une offre et la réception de candidatures pertinentes.

#### Publier des offres simplement

Les recruteurs ont besoin d'un processus de publication rapide et intuitif, sans friction technique. JobAero s'appuie sur l'API WeLoveDevs pour structurer et diffuser les offres de manière efficace.


## 3. L'API WeLoveDevs — un choix stratégique

JobAero s'appuie sur l'API WeLoveDevs (OpenAPI 3.0) pour alimenter sa base d'offres d'emploi. Ce choix est stratégique à plusieurs niveaux :

**Spécialisation** — WeLoveDevs est une plateforme spécialisée dans les métiers de la tech et du digital, parfaitement alignée avec notre cible. Les offres disponibles via cette API sont directement pertinentes pour nos utilisateurs.

**Qualité des données** — Les offres issues de WeLoveDevs sont structurées et complètes : nom de l'employeur, localisation, conditions de travail, type de contrat, description du poste. Toutes les informations dont le candidat a besoin sont disponibles et exploitables par le chatbot.

**Cohérence avec le projet** — Utiliser une API réelle plutôt que des données fictives donne à JobAero une dimension concrète et déployable. Le chatbot peut interroger l'API en temps réel pour fournir des résultats toujours à jour.


## 4. Chaîne de valeur

```
Utilisateur → Chatbot → Détection d'intention → Questions ciblées → API WeLoveDevs → Offres filtrées → Lien direct vers l'offre → Candidature
```

Chaque étape de cette chaîne répond à un besoin identifié et apporte une valeur mesurable : gain de temps, pertinence des résultats, fluidité de l'expérience, réduction du stress lié à la recherche d'emploi.
