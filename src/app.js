require('dotenv').config()
const express = require('express')
const app = express()

app.use(express.json())

app.use('/auth', require('./routes/auth'))
app.use('/offers', require('./routes/offers'))
app.use('/admin', require('./routes/admin'))
app.use('/ingestion', require('./routes/ingestion'))

app.use(require('./middlewares/error'))

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`)
})