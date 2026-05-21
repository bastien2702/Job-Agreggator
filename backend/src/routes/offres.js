const express = require('express')
const router = express.Router()
const pool = require('../config/db')

router.get('/', async (req, res, next) => {
  try {
    const { location, contract_type, search, page = 1, limit = 20 } = req.query

    let query = 'SELECT id, title, company, location, contract_type, salary, description, relevance_score as relevanceScore, ai_category as aiCategory, ai_summary as aiSummary, created_at FROM offers WHERE 1=1'
    const params = []

    if (search) {
      query += ' AND (title LIKE ? OR company LIKE ? OR description LIKE ?)'
      params.push(`%${search}%`, `%${search}%`, `%${search}%`)
    }

    if (location) {
      query += ' AND location LIKE ?'
      params.push(`%${location}%`)
    }

    if (contract_type && contract_type !== 'Tous' && contract_type !== 'Tous types') {
      query += ' AND LOWER(contract_type) = LOWER(?)'
      params.push(contract_type)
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

module.exports = router