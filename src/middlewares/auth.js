const express = require('express')
const router = express.Router()
const bcrypt = require('bcrypt')
const pool = require('../config/db')

router.post('/register', async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' })
    }

     if (!email.includes('@') || !email.includes('.')) {
      return res.status(400).json({ error: 'Email invalide' })
    }

     if (password.length < 8) {
      return res.status(400).json({ error: 'Mot de passe trop court (8 caractères min)' })
    }


    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    )

     if (existing.length > 0) {
      return res.status(409).json({ error: 'Email déjà utilisé' })
    }
    const hashedPassword = await bcrypt.hash(password, 10)

    const [result] = await pool.query(
      'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
      [email, hashedPassword, 'user']
    )

    return res.status(201).json({
      message: 'Compte créé avec succès',
      userId: result.insertId
    })

      } catch (err) {
    next(err) 
  }
})

module.exports = router
