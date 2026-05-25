# Risques Identifiés — JobAero

## 1. Pourquoi identifier les risques éthiques ?

Tout projet numérique manipulant des données personnelles ou intégrant de l'intelligence artificielle doit anticiper ses risques éthiques. Pour JobAero, qui traite des CV, des données utilisateurs et utilise un LLM pour analyser des profils, cette réflexion est indispensable. Un risque non anticipé peut devenir une faille de confiance avec les utilisateurs — ou une violation légale.

---

## 2. Risques liés aux données personnelles

### Risque 1 — Fuite de données utilisateurs (RGPD)

**Description** : La plateforme stocke des données personnelles dans MySQL (email, rôle, identifiant Clerk). Une faille de sécurité (injection SQL, accès non autorisé) pourrait exposer ces données.

**Niveau de risque** : Élevé

**Impact** : Violation du RGPD, perte de confiance des utilisateurs, sanctions légales potentielles.

---

### Risque 2 — Stockage non désiré des CV

**Description** : Lors de l'analyse de CV, les utilisateurs transmettent des documents contenant des données hautement sensibles (nom, adresse, numéro de téléphone, parcours professionnel). Un stockage accidentel ou malveillant de ces fichiers constitue une violation grave de la vie privée.

**Niveau de risque** : Élevé

**Impact** : Violation du RGPD (données sensibles), perte de confiance massive, risque juridique.

---

### Risque 3 — Transmission non sécurisée des données

**Description** : Les communications entre le frontend et le backend, ou entre le backend et l'API Groq (LLM), pourraient être interceptées si elles ne sont pas chiffrées.

**Niveau de risque** : Moyen

**Impact** : Interception des CV et des messages de chat, exposition des tokens d'authentification.

---

## 3. Risques liés à l'intelligence artificielle

### Risque 4 — Biais algorithmique dans les recommandations d'offres

**Description** : Le LLM (Llama 3.3 70B via Groq) qui alimente Fruti peut reproduire des biais présents dans ses données d'entraînement. Il pourrait involontairement favoriser certains profils (genre, origine, école) dans ses recommandations d'offres ou son analyse de CV.

**Niveau de risque** : Moyen

**Impact** : Discrimination indirecte, recommandations non pertinentes ou injustes, atteinte à l'égalité des chances.

---

### Risque 5 — Hallucinations du LLM

**Description** : Les LLM peuvent générer des informations incorrectes avec une apparente confiance (hallucinations). Fruti pourrait donner des conseils carrière erronés, inventer des offres d'emploi inexistantes, ou fournir des analyses de CV incorrectes.

**Niveau de risque** : Moyen

**Impact** : Décisions professionnelles mal informées, perte de crédibilité de la plateforme.

---

### Risque 6 — Dépendance à une API LLM externe

**Description** : Fruti et l'analyse de CV dépendent entièrement de l'API Groq. Si Groq subit une panne, modifie ses conditions d'utilisation ou devient payant à un tarif prohibitif, la fonctionnalité centrale de JobAero devient indisponible.

**Niveau de risque** : Moyen

**Impact** : Indisponibilité du chatbot, dégradation majeure de l'expérience utilisateur.

---

## 4. Risques liés aux données des offres d'emploi

### Risque 7 — Offres obsolètes ou incorrectes

**Description** : Le pipeline d'ingestion récupère les offres depuis WeLoveDevs à un instant T. Si une offre est pourvue ou modifiée sur WeLoveDevs après l'ingestion, JobAero affichera des informations obsolètes.

**Niveau de risque** : Faible à Moyen

**Impact** : Mauvaise expérience utilisateur, perte de temps des candidats, manque de fiabilité perçue.

---

### Risque 8 — Dépendance à l'API WeLoveDevs

**Description** : L'ensemble du catalogue d'offres provient exclusivement de WeLoveDevs. Un changement dans les conditions d'accès à cette API ou une modification de sa structure de données pourrait bloquer entièrement l'ingestion.

**Niveau de risque** : Moyen

**Impact** : Absence d'offres sur la plateforme, impossibilité d'alimenter la base de données.

---

## 5. Risques liés à la sécurité applicative

### Risque 9 — Injection SQL

**Description** : Les filtres de recherche des offres (location, contract_type, search...) construisent des requêtes SQL dynamiques. Une saisie malveillante non sanitisée pourrait permettre une injection SQL.

**Niveau de risque** : Élevé (si non mitigé)

**Impact** : Lecture ou destruction de la base de données, exfiltration de données utilisateurs.

---

### Risque 10 — Abus du chatbot (spam / prompt injection)

**Description** : Le endpoint `/chat/message` est public (non authentifié). Un acteur malveillant pourrait spammer le chatbot pour épuiser le quota de l'API Groq, ou tenter des attaques de prompt injection pour contourner le system prompt de Fruti.

**Niveau de risque** : Moyen

**Impact** : Coûts API excessifs, comportement imprévu du chatbot, indisponibilité du service.

---

## 6. Synthèse des risques

| # | Risque | Domaine | Niveau |
|---|--------|---------|--------|
| 1 | Fuite de données utilisateurs | RGPD | Élevé |
| 2 | Stockage non désiré des CV | RGPD | Élevé |
| 3 | Transmission non sécurisée | Sécurité | Moyen |
| 4 | Biais algorithmique IA | Éthique IA | Moyen |
| 5 | Hallucinations du LLM | Éthique IA | Moyen |
| 6 | Dépendance API Groq | Technique | Moyen |
| 7 | Offres obsolètes | Données | Faible-Moyen |
| 8 | Dépendance API WeLoveDevs | Technique | Moyen |
| 9 | Injection SQL | Sécurité | Élevé |
| 10 | Spam / Prompt injection | Sécurité | Moyen |
