require('dotenv').config()
const express = require('express')
const app = express()
const express = require('express');
const cors = require('cors');


const { globalLimiter } = require('./middlewares/Spam')

app.use(express.json())
app.use(globalLimiter)

app.use('/auth', require('./routes/auth'))
app.use('/offres', require('./routes/offres'))
app.use('/admin', require('./routes/admin'))
app.use('/ingestion', require('./routes/importer'))

app.use(require('./middlewares/error'))

app.listen(process.env.PORT || 3000, () => {
  console.log(`Serveur lancé sur le port ${process.env.PORT || 3000}`)
})


app.use(cors()); // C'EST CE QUI LIE LE FRONT AU BACK
app.use(express.json());

// Exemple de route pour les offres
app.get('/api/offres', async (req, res) => {
    // Ici, vous faites votre requête SQL vers la base MySQL
    // const data = await db.query("SELECT * FROM jobs");
    // res.json(data);
});

app.listen(3000, () => console.log("Backend sur port 3000"));