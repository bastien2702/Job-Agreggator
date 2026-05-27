const express = require('express')
const router = express.Router()
const multer = require('multer')
const pdfParse = require('pdf-parse')
const pool = require('../config/db')

const upload = multer({ storage: multer.memoryStorage() })

const SYSTEM_PROMPT = `Tu es JobBot, l'assistant IA de la plateforme JobAero. Tu aides les utilisateurs à :
- Trouver et comprendre des offres d'emploi
- Préparer leurs entretiens (questions courantes, conseils)
- Améliorer leur CV et lettre de motivation
- Donner des conseils de carrière et d'orientation
- Expliquer les différents types de contrats (CDI, CDD, Stage, Alternance, Freelance)
Réponds toujours en français, de façon concise, bienveillante et utile. Tu t'appelles JobBot.`

const JOB_KEYWORDS = ['cherche', 'offre', 'emploi', 'poste', 'job', 'stage', 'alternance', 'cdi', 'cdd', 'travail']

router.post('/message', async (req, res, next) => {
  try {
    const { messages } = req.body
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Le champ messages (tableau) est requis' })
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({ error: 'Clé API Groq non configurée (GROQ_API_KEY)' })
    }

    const lastUserMsg = messages.filter(m => m.role === 'user').slice(-1)[0]
    const lastText = lastUserMsg ? lastUserMsg.content.toLowerCase() : ''
    const isJobSearch = JOB_KEYWORDS.some(kw => lastText.includes(kw))

    let foundOffers = []
    let systemPrompt = SYSTEM_PROMPT

    if (isJobSearch) {
      try {
        const searchTerm = `%${lastText}%`
        const [rows] = await pool.query(
          'SELECT id, title, company, location, contract_type, salary FROM offers WHERE title LIKE ? OR description LIKE ? LIMIT 5',
          [searchTerm, searchTerm]
        )
        foundOffers = rows

        if (foundOffers.length > 0) {
          const offersList = foundOffers.map((o, i) =>
            `${i + 1}. ${o.title} chez ${o.company} (${o.location}) — ${o.contract_type}`
          ).join('\n')
          systemPrompt = SYSTEM_PROMPT + `\n\nVoici des offres disponibles sur la plateforme :\n${offersList}\nMentionne ces offres et encourage à postuler.`
        }
      } catch (dbErr) {
        console.error('Erreur SQL RAG:', dbErr.message)
      }
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1024,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages
        ]
      })
    })

    if (!response.ok) {
      const err = await response.text()
      return res.status(502).json({ error: 'Erreur IA', detail: err })
    }

    const data = await response.json()
    return res.status(200).json({
      reply: data.choices[0].message.content,
      offers: foundOffers
    })

  } catch (err) {
    next(err)
  }
})

router.post('/analyze-cv', upload.single('cv'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Fichier CV manquant' })
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({ error: 'Clé API Groq non configurée (GROQ_API_KEY)' })
    }

    const data = await pdfParse(req.file.buffer)
    const cvText = data.text

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1024,
        messages: [
          { role: 'system', content: 'Tu es expert RH. Analyse ce CV : points forts, ce qui manque, conseils.' },
          { role: 'user', content: 'Voici mon CV : ' + cvText }
        ]
      })
    })

    if (!response.ok) {
      const err = await response.text()
      return res.status(502).json({ error: 'Erreur IA', detail: err })
    }

    const result = await response.json()
    return res.status(200).json({ analysis: result.choices[0].message.content })

  } catch (err) {
    next(err)
  }
})

module.exports = router
