const express = require('express')
const router = express.Router()
const pool = require('../config/db')
const authMiddleware = require('../middlewares/auth')

router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.user
    const { offer_id } = req.body

    if (!offer_id) return res.status(400).json({ error: 'offer_id requis' })

    const [users] = await pool.query('SELECT id FROM users WHERE clerk_id = ?', [userId])
    if (users.length === 0) return res.status(404).json({ error: 'Utilisateur introuvable' })
    const user_id = users[0].id

    const [existing] = await pool.query(
      'SELECT id FROM applications WHERE user_id = ? AND offer_id = ?',
      [user_id, offer_id]
    )
    if (existing.length > 0) return res.status(409).json({ error: 'Déjà postulé' })

    await pool.query('INSERT INTO applications (user_id, offer_id) VALUES (?, ?)', [user_id, offer_id])

    return res.status(201).json({ message: 'Candidature envoyée' })
  } catch (err) {
    next(err)
  }
})

router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.user

    const [users] = await pool.query('SELECT id FROM users WHERE clerk_id = ?', [userId])
    if (users.length === 0) return res.status(404).json({ error: 'Utilisateur introuvable' })
    const user_id = users[0].id

    const [applications] = await pool.query(
      `SELECT a.id as application_id, a.applied_at,
              o.id, o.title, o.company, o.location, o.contract_type, o.salary, o.ai_category, o.relevance_score
       FROM applications a
       JOIN offers o ON a.offer_id = o.id
       WHERE a.user_id = ?
       ORDER BY a.applied_at DESC`,
      [user_id]
    )

    return res.status(200).json({ applications })
  } catch (err) {
    next(err)
  }
})

router.get('/check/:offerId', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.user
    const { offerId } = req.params

    const [users] = await pool.query('SELECT id FROM users WHERE clerk_id = ?', [userId])
    if (users.length === 0) return res.status(200).json({ applied: false })
    const user_id = users[0].id

    const [existing] = await pool.query(
      'SELECT id FROM applications WHERE user_id = ? AND offer_id = ?',
      [user_id, offerId]
    )

    return res.status(200).json({ applied: existing.length > 0 })
  } catch (err) {
    next(err)
  }
})

module.exports = router
