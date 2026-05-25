## 🔒 Sécurité et Confidentialité (RGPD) - Analyse de CV

### Why (Pourquoi ?)
Les CV téléversés par les utilisateurs dans le Chatbot contiennent des données personnelles hautement sensibles (Noms, adresses, numéros de téléphone, parcours). Il est impératif d'empêcher toute fuite de données (PII) et de respecter la conformité RGPD.

### How & What (Comment ?)
1.  **Traitement Volatile (En Mémoire) :** Les fichiers PDF envoyés au serveur backend ne sont **jamais stockés de manière persistante** sur le disque dur. Ils sont interceptés et traités directement sous forme de tampons mémoire (*Buffers / RAM*).
2.  **Cycle de vie :** Dès que la librairie `pdf-parse` a fini d'extraire le texte pour l'envoyer au LLM via une connexion chiffrée (HTTPS), le buffer est immédiatement libéré de la mémoire, garantissant qu'aucune trace du CV physique ne reste sur nos serveurs.