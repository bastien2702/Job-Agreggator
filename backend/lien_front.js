const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors()); 

app.get('/offres', (req, res) => {
    
    db.query("SELECT * FROM jobs", (err, results) => {
        res.json(results);
    });
});

app.listen(3000, () => console.log("Backend sur le port 3000"));