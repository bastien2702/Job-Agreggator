const express = require('express')
const router = express.Router()
const pool = require('../config/db')
const authMiddleware = require('../middlewares/auth')


const adminMiddleware = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Accès interdit' })
    }
    next()
}

const normalizeOffer = (job) => ({
  title: job.title || 'Sans titre',
  company: job.company?.name || 'Inconnue',
  location: job.city || job.location || 'Non précisé',
  contract_type: job.contractType || 'Non précisé',
  salary: job.salary ? `${job.salary.min}€ - ${job.salary.max}€` : 'Non précisé',
  description: job.description || '',
  source: 'welovedevs'
})


router.post('/trigger', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    const response = await fetch('https://epi-api.welovedevs.com/jobs', {
      headers: {
        'Authorization': `Bearer ${process.env.WELOVEDEVS_API_KEY}`
      }
    })

    if (!response.ok) {
      return res.status(502).json({ error: 'Erreur WeLoveDevs' })
    }

    const data = await response.json()
    const jobs = data.jobs || []

    let inserted = 0
    let skipped = 0


    for (const job of jobs) {
      const offer = normalizeOffer(job)

      const [existing] = await pool.query(
        'SELECT id FROM offers WHERE title = ? AND company = ?',
        [offer.title, offer.company]
      )

      if (existing.length > 0) {
        skipped++
        continue
      }

      await pool.query(
        `INSERT INTO offers (title, company, location, contract_type, salary, description, source)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [offer.title, offer.company, offer.location, offer.contract_type, offer.salary, offer.description, offer.source]
      )

      inserted++
      await new Promise(resolve => setTimeout(resolve, 1000))
    }

    return res.status(200).json({ message: 'Ingestion terminée', inserted, skipped })

  } catch (err) {
    next(err)
  }
})

module.exports = router

