const express = require('express')
const router = express.Router()

const SYSTEM_PROMPT = `Tu es JobBot, l'assistant IA de la plateforme JobAero. Tu aides les utilisateurs à :
- Trouver et comprendre des offres d'emploi
- Préparer leurs entretiens (questions courantes, conseils)
- Améliorer leur CV et lettre de motivation
- Donner des conseils de carrière et d'orientation
- Expliquer les différents types de contrats (CDI, CDD, Stage, Alternance, Freelance)
Réponds toujours en français, de façon concise, bienveillante et utile. Tu t'appelles JobBot.`

router.post('/message', async (req, res, next) => {
  try {
    const { messages } = req.body
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Le champ messages (tableau) est requis' })
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({ error: 'Clé API Groq non configurée (GROQ_API_KEY)' })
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
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages
        ]
      })
    })

    if (!response.ok) {
      const err = await response.text()
      return res.status(502).json({ error: 'Erreur IA', detail: err })
    }

    const data = await response.json()
    return res.status(200).json({ reply: data.choices[0].message.content })

  } catch (err) {
    next(err)
  }
})

module.exports = router
