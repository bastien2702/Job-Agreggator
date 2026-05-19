### Pipeline du Chatbot IA & Parsing PDF
1.  **Frontend :** Zone de Drag & Drop intégrée au chat acceptant les fichiers d'extension `.pdf`. Le fichier est transmis via un objet `FormData` au backend.
2.  **Backend :** * Interception du fichier avec `multer`.
    * Extraction du texte brut à l'aide de la librairie `pdf-parse`.
    * Transmission du texte au LLM (API OpenAI GPT-4o ou instance locale Llama-3) accompagné d'un *System Prompt* strict structurant l'analyse (compétences manquantes, points faibles).