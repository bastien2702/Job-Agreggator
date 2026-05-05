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

router.get('/users', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    const [users] = await pool.query(
      'SELECT id, email, role FROM users'
    )
    return res.status(200).json({ users })
  } catch (err) {
    next(err)
  }
})

router.delete('/users/:id', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params

    const [result] = await pool.query(
      'SELECT id FROM users WHERE id = ?', [id]
    )

    if (existing.length === 0) {
        return res.status(404).json({ error: 'Utilisateur introuvable' })
    }

    await pool.query('DELETE FROM users WHERE id = ?', [id])

    return res.status(200).json({ message: 'Utilisateur supprimé' })
} catch (err) {
    next(err)
}
})

router.patch('/users/:id/role', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params
    const { role } = req.body


    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Rôle invalide (user ou admin)' })
    }

    const [existing] = await pool.query(
      'SELECT id FROM users WHERE id = ?', [id]
    )

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Utilisateur introuvable' })
    }

    await pool.query(
      'UPDATE users SET role = ? WHERE id = ?', [role, id]
    )

    return res.status(200).json({ message: `Rôle mis à jour : ${role}` })
  } catch (err) {
    next(err)
  }
})


router.get('/offers', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    const [offers] = await pool.query(
      'SELECT * FROM offers ORDER BY created_at DESC'
    )
    return res.status(200).json({ offers })
  } catch (err) {
    next(err)
  }
})


router.delete('/offers/:id', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params

    const [existing] = await pool.query(
      'SELECT id FROM offers WHERE id = ?', [id]
    )

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Offre introuvable' })
    }

    await pool.query('DELETE FROM offers WHERE id = ?', [id])

    return res.status(200).json({ message: 'Offre supprimée' })
  } catch (err) {
    next(err)
  }
})


module.exports = router
