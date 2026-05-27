require('dotenv').config()
const express = require('express')
const cors = require('cors')
const app = express()
const helmet = require('helmet')

const { globalLimiter } = require('./middlewares/Spam')

app.set('trust proxy', 1)

app.use(cors({
  origin: '*',
  credentials: true
}))

app.use('/webhooks/clerk', express.raw({ type: 'application/json' }), require('./routes/clerkWebhooks'))

app.use(express.json())
app.use(globalLimiter)
app.use(helmet())

app.use('/offres', require('./routes/offres'))
app.use('/admin', require('./routes/admin'))
app.use('/ingestion', require('./routes/importer'))
app.use('/users', require('./routes/users'))
app.use('/applications', require('./routes/applications'))
app.use('/chat', require('./routes/chat'))
app.use('/cv', require('./routes/cv'))

app.use(require('./middlewares/error'))

app.listen(process.env.PORT || 3000, '0.0.0.0', () => {
  console.log(`Serveur lancé sur le port ${process.env.PORT || 3000}`)
})