const express = require('express')
const router = express.Router()
const pool = require('../config/db')

router.get('/', async (req, res, next) => {
  try {
    const { location, contract_type, category, search, page = 1, limit = 89, sort_by = 'color' } = req.query

    const returnAll = limit === '0' || limit === 'all'

    let query = `SELECT id, title, company, location, contract_type, salary, description,
      ai_category, relevance_score, ai_summary, created_at FROM offers WHERE 1=1`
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

    if (category && category !== 'Toutes') {
      query += ' AND ai_category = ?'
      params.push(category)
    }

    if (sort_by === 'color') {
      query += ` ORDER BY FIELD(ai_category, 'Data Science / IA', 'Opérations Aéro', 'UI/UX & Frontend', 'Web Engineering', 'DevOps & Cloud') DESC, created_at DESC`
    } else {
      query += ' ORDER BY created_at DESC'
    }

    if (!returnAll) {
      const offset = (page - 1) * limit
      query += ' LIMIT ? OFFSET ?'
      params.push(Number(limit), Number(offset))
    }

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
    if (category && category !== 'Toutes') {
      countQuery += ' AND ai_category = ?'
      countParams.push(category)
    }

    const [countResult] = await pool.query(countQuery, countParams)
    const total = countResult[0].total

    return res.status(200).json({
      offers,
      pagination: {
        page: returnAll ? 1 : Number(page),
        limit: returnAll ? total : Number(limit),
        total,
        totalPages: returnAll ? 1 : Math.ceil(total / limit)
      }
    })
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, company, location, contract_type, salary, description,
       ai_category, relevance_score, ai_summary, created_at FROM offers WHERE id = ?`,
      [req.params.id]
    )
    if (rows.length === 0) return res.status(404).json({ error: 'Offre introuvable' })
    return res.status(200).json({ offer: rows[0] })
  } catch (err) {
    next(err)
  }
})



module.exports = router
