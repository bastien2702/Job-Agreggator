const express = require('express')
const router = express.Router()
const pool = require('../config/db')
const authMiddleware = require('../middlewares/auth')

const normalizeWldOffer = (o) => ({
  id: o.id,
  title: o.title || 'Sans titre',
  company: o.smallCompany?.companyName || o.company?.name || 'Inconnue',
  location: o.formattedPlaces?.[0]?.split(',')[0]?.trim() || o.city || 'Non précisé',
  contract_type: o.contractTypes?.[0] || o.contractType || 'Non précisé',
  salary: o.details?.salary ? `${o.details.salary.min || '?'}€ - ${o.details.salary.max || '?'}€` : 'Non précisé',
  description: o.descriptionPreview || o.description || '',
  tags: (o.skillsList || []).map(s => s.name).slice(0, 5),
  source: 'welovedevs'
})

router.get('/', async (req, res, next) => {
  try {
    const { location, contract_type, search, date, page = 1, limit = 20 } = req.query

    let query = 'SELECT * FROM offers WHERE 1=1'
    const params = []

    if (search) {
      query += ' AND (title LIKE ? OR company LIKE ? OR description LIKE ?)'
      params.push(`%${search}%`, `%${search}%`, `%${search}%`)
    }

    if (location) {
      query += ' AND location LIKE ?'
      params.push(`%${location}%`)
    }

    if (contract_type && contract_type !== 'Tous types') {
      query += ' AND LOWER(contract_type) = LOWER(?)'
      params.push(contract_type)
    }

    if (date) {
      query += ' AND date >= ?'
      params.push(date)
    }

    const offset = (page - 1) * limit
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?'
    params.push(Number(limit), Number(offset))

    const [offers] = await pool.query(query, params)

    let countQuery = 'SELECT COUNT(*) as total FROM offers WHERE 1=1'
    const countParams = []
    if (search) {
      countQuery += ' AND (title LIKE ? OR company LIKE ? OR description LIKE ?)'
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`)
    }
    if (location) {
      countQuery += ' AND location LIKE ?'
      countParams.push(`%${location}%`)
    }
    if (contract_type && contract_type !== 'Tous types') {
      countQuery += ' AND LOWER(contract_type) = LOWER(?)'
      countParams.push(contract_type)
    }
    if (date) {
      countQuery += ' AND date >= ?'
      countParams.push(date)
    }
    const [countResult] = await pool.query(countQuery, countParams)
    const total = countResult[0].total

    if (total === 0 && process.env.WELOVEDEVS_API_KEY) {
      try {
        const wldRes = await fetch('https://epi-api.welovedevs.com/v1', {
          headers: { 'X-API-KEY': process.env.WELOVEDEVS_API_KEY }
        })
        if (wldRes.ok) {
          const data = await wldRes.json()
          const rawOffers = data.values || data.jobs || []
          return res.status(200).json({
            offers: rawOffers.map(normalizeWldOffer),
            pagination: { page: 1, limit: rawOffers.length, total: rawOffers.length, totalPages: 1 }
          })
        }
      } catch (_) {}
    }

    return res.status(200).json({
      offers,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params

    const [offers] = await pool.query(
      'SELECT * FROM offers WHERE id = ?',
      [id]
    )

    if (offers.length === 0) {
      return res.status(404).json({ error: 'Offre introuvable' })
    }

    return res.status(200).json({ offer: offers[0] })

  } catch (err) {
    next(err)
  }
})

module.exports = router