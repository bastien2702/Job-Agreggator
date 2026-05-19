// backend/index.js

// ERREUR VOLONTAIRE : Cette variable n'existe pas, Node va crash direct
console.log(variableQuiNExistePasAilleurs); 

// Le reste de ton code...
const express = require('express');
require('dotenv').config()
const express = require('express')
const app = express()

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
