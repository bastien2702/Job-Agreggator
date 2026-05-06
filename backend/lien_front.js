const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors()); // Autorise les requêtes de votre Frontend

app.get('/offres', (req, res) => {
    // Votre requête SQL vers la base MySQL Docker ici
    db.query("SELECT * FROM jobs", (err, results) => {
        res.json(results);
    });
});

app.listen(3000, () => console.log("Backend sur le port 3000"));