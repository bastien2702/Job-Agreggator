## 🛠️ Implémentation Technique des Nouvelles Features

### Architecture de la Carte Interactive
1.  **Backend (Géocodage) :** Lors de l'agrégation des offres, les adresses textuelles brutes sont converties en coordonnées `[latitude, longitude]` via l'API *OpenStreetMap Nominatim* (ou Mapbox Geocoding) et stockées dans MySQL.
2.  **Frontend (Rendu) :** Utilisation de la bibliothèque **Leaflet.js** encapsulée dans React. Les marqueurs de données sont chargés de manière asynchrone via la route dédiée `GET /api/offers/spatial` afin d'optimiser les performances de rendu.

## 🗄️ Évolutions du Schéma de Base de Données

### Table `offers` (Modifications pour la Carte)
Pour permettre l'affichage cartographique, deux nouveaux champs ont été ajoutés à la structure des offres d'emploi :
* `latitude` (DECIMAL(10, 8), NULL) : Stocke la latitude géocodée de l'offre.
* `longitude` (DECIMAL(11, 8), NULL) : Stocke la longitude géocodée de l'offre.

*Un index spatial ou composite peut être appliqué sur ces colonnes pour accélérer les requêtes de filtrage par rayon.*