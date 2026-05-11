const express = require('express')
const router = express.Router()
const pool = require('../config/db')
const authMiddleware = require('../middlewares/auth')

router.get('/', authMiddleware, async (req, res, next) => {
  try {
    const { location, contract_type, date, page = 1, limit = 20 } = req.query

    let query = 'SELECT * FROM offers WHERE 1=1'
    const params = []

    if (location) {
      query += ' AND location LIKE ?'
      params.push(`%${location}%`)
    }

    if (contract_type) {
      query += ' AND contract_type = ?'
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

    const [countResult] = await pool.query(
      'SELECT COUNT(*) as total FROM offers',
    )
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

router.get('/:id', authMiddleware, async (req, res, next) => {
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