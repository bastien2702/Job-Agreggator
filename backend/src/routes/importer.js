const express = require('express')
const router = express.Router()
const pool = require('../config/db')
const authMiddleware = require('../middlewares/auth')

const adminMiddleware = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Non authentifié' })
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès interdit' })
  next()
}

const analyzeWithLocalAI = (title, description) => {
  const content = `${title} ${description}`.toLowerCase();
  let category = 'Opérations Aéro';
  
  if (content.includes('data') || content.includes('ia') || content.includes('python')) {
    category = 'Data Science / IA';
  } else if (content.includes('front') || content.includes('react') || content.includes('vite') || content.includes('tailwind')) {
    category = 'UI/UX & Frontend';
  } else if (content.includes('fullstack') || content.includes('node') || content.includes('back')) {
    category = 'Web Engineering';
  }

  let score = 70;
  if (content.includes('aero') || content.includes('vol') || content.includes('sky') || content.includes('airbus')) {
    score += 25;
  } else if (content.includes('cloud') || content.includes('api')) {
    score += 15;
  }
  if (score > 100) score = 100;

  const summary = `Analyse automatisée du poste de "${title}". Profil ciblé sur les compétences clés identifiées. Idéal pour un profil orienté ${category}.`;

  return { category, score, summary };
}

const normalizeOffer = (job) => {
  const base = {
    title: job.title || 'Sans titre',
    company: job.smallCompany?.companyName || job.company?.name || 'Inconnue',
    location: job.formattedPlaces?.[0]?.split(',')[0]?.trim() || job.city || job.location || 'Non précisé',
    contract_type: job.contractTypes?.[0] || job.contractType || 'Non précisé',
    salary: job.details?.salary ? `${job.details.salary.min || '?'}€ - ${job.details.salary.max || '?'}€` : 'Non précisé',
    description: job.descriptionPreview || job.description || '',
    source: 'welovedevs'
  };

  const ai = analyzeWithLocalAI(base.title, base.description);
  return { ...base, ...ai };
}

router.post('/trigger', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    const response = await fetch('https://epi-api.welovedevs.com/v1', {
      headers: { 'X-API-KEY': process.env.WELOVEDEVS_API_KEY }
    })

    if (!response.ok) {
      const errorText = await response.text()
      return res.status(502).json({ error: 'Erreur WeLoveDevs', status: response.status, detail: errorText })
    }

    const data = await response.json()
    const jobs = data.values || data.jobs || []

    let inserted = 0
    let skipped = 0

    for (const job of jobs) {
      const offer = normalizeOffer(job)

      const [existing] = await pool.query(
        'SELECT id FROM offers WHERE title = ? AND company = ?',
        [offer.title, offer.company]
      )

      if (existing.length > 0) {
        skipped++
        continue
      }

      await pool.query(
        `INSERT INTO offers (title, company, location, contract_type, salary, description, source, relevance_score, ai_category, ai_summary)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [offer.title, offer.company, offer.location, offer.contract_type, offer.salary, offer.description, offer.source, offer.score, offer.category, offer.summary]
      )

      inserted++
      await new Promise(resolve => setTimeout(resolve, 1000)) // Rate-limit respecté
    }

    return res.status(200).json({ message: 'Ingestion et analyses IA terminées', inserted, skipped })
  } catch (err) {
    next(err)
  }
})

module.exports = router