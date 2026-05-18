const express = require('express')
const router = express.Router()
const pool = require('../config/db')
const authMiddleware = require('../middlewares/auth')

// Synchronise l'utilisateur Clerk dans MySQL
router.post('/sync', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.user
    const { email, personality } = req.body

    if (!email) {
      return res.status(400).json({ error: 'Email requis' })
    }

    // Vérifie si l'utilisateur existe déjà
    const [existing] = await pool.query(
      'SELECT * FROM users WHERE clerk_id = ?',
      [userId]
    )

    if (existing.length > 0) {
      // Met à jour la personnalité si fournie
      if (personality) {
        await pool.query(
          'UPDATE users SET personality = ? WHERE clerk_id = ?',
          [personality, userId]
        )
      }
      return res.status(200).json({ 
        message: 'Utilisateur existant',
        user: { ...existing[0], personality: personality || existing[0].personality }
      })
    }

    // Crée l'utilisateur
    const [result] = await pool.query(
      'INSERT INTO users (clerk_id, email, role, personality) VALUES (?, ?, ?, ?)',
      [userId, email, 'user', personality || 'vert']
    )

    return res.status(201).json({
      message: 'Utilisateur créé',
      user: {
        id: result.insertId,
        clerk_id: userId,
        email,
        role: 'user',
        personality: personality || 'vert'
      }
    })
  } catch (err) {
    next(err)
  }
})

// Met à jour la personnalité
router.patch('/personality', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.user
    const { personality } = req.body

    await pool.query(
      'UPDATE users SET personality = ? WHERE clerk_id = ?',
      [personality, userId]
    )

    return res.status(200).json({ message: 'Personnalité mise à jour' })
  } catch (err) {
    next(err)
  }
})

// Récupère l'utilisateur courant
router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    const { userId } = req.user

    const [users] = await pool.query(
      'SELECT id, clerk_id, email, role, personality, created_at FROM users WHERE clerk_id = ?',
      [userId]
    )

    if (users.length === 0) {
      return res.status(404).json({ error: 'Utilisateur introuvable' })
    }

    return res.status(200).json({ user: users[0] })
  } catch (err) {
    next(err)
  }
})

module.exports = router
