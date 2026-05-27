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
  const content = `${title} ${description}`.toLowerCase()
  let category = 'Opérations Aéro'

  if (content.includes('devops') || content.includes('cloud') || content.includes('kubernetes') || content.includes('docker')) {
    category = 'DevOps & Cloud'
  } else if (content.includes('data') || content.includes(' ia') || content.includes('machine learning') || content.includes('python') || content.includes('datascience')) {
    category = 'Data Science / IA'
  } else if (content.includes('front') || content.includes('react') || content.includes('vue') || content.includes('angular') || content.includes('ux') || content.includes('ui') || content.includes('design') || content.includes('figma')) {
    category = 'UI/UX & Frontend'
  } else if (content.includes('fullstack') || content.includes('full stack') || content.includes('node') || content.includes('back') || content.includes('api') || content.includes('php') || content.includes('java') || content.includes('golang')) {
    category = 'Web Engineering'
  }

  let score = 70
  if (content.includes('cloud') || content.includes('api') || content.includes('microservice')) score += 15
  if (content.includes('senior') || content.includes('lead') || content.includes('architecte')) score += 10
  if (score > 100) score = 100

  const summary = `Poste en ${category}. Profil recherché : ${title}.`

  return { category, score, summary }
}

const CONTRACT_MAP = {
  INTERNSHIP: 'Stage',
  INTERN: 'Stage',
  APPRENTICESHIP: 'Alternance',
  APPRENTICE: 'Alternance',
  FULL_TIME: 'CDI',
  PART_TIME: 'CDI',
  PARTTIME: 'CDI',
  PERMANENT: 'CDI',
  CDI: 'CDI',
  CDD: 'CDD',
  FIXEDTERM: 'CDD',
  FIXED_TERM: 'CDD',
  FREELANCE: 'Freelance',
  CONTRACTOR: 'Freelance',
  TEMPORARY: 'CDD',
}

const normalizeContractType = (raw) => {
  if (!raw) return 'Non précisé'
  const upper = raw.toUpperCase().replace(/[-_ ]/g, '_')
  return CONTRACT_MAP[upper] || raw
}

const normalizeOffer = (job) => {
  const rawContract = job.contractTypes?.[0] || job.contractType || null
  const base = {
    title: job.title || 'Sans titre',
    company: job.smallCompany?.companyName || job.company?.name || 'Inconnue',
    location: job.formattedPlaces?.[0]?.split(',')[0]?.trim() || job.city || job.location || 'Non précisé',
    contract_type: normalizeContractType(rawContract),
    salary: job.details?.salary
      ? `${job.details.salary.min || '?'}€ - ${job.details.salary.max || '?'}€`
      : 'Non précisé',
    description: job.descriptionPreview || job.description || '',
    source: 'welovedevs',
  }
  const ai = analyzeWithLocalAI(base.title, base.description)
  return { ...base, ...ai }
}

const PAGE_SIZE = 89

const fetchPage = async (page) => {
  const response = await fetch(`https://epi-api.welovedevs.com/v1?page=${page}&size=${PAGE_SIZE}`, {
    headers: { 'X-Api-Key': process.env.WELOVEDEVS_API_KEY },
  })
  if (!response.ok) {
    const text = await response.text()
    throw new Error(`WeLoveDevs API ${response.status}: ${text}`)
  }
  const data = await response.json()
  return data.values || data.jobs || data.data || []
}

router.post('/trigger', authMiddleware, adminMiddleware, async (req, res, next) => {
  try {
    const maxPages = Number(req.body?.pages) || 200
    let inserted = 0
    let skipped = 0
    let errors = 0

    for (let page = 1; page <= maxPages; page++) {
      let jobs
      try {
        jobs = await fetchPage(page)
      } catch (err) {
        errors++
        break
      }

      if (!jobs.length) break

      for (const job of jobs) {
        try {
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
        } catch (err) {
          errors++
        }
      }

      if (jobs.length < PAGE_SIZE) break
      await new Promise(resolve => setTimeout(resolve, 300))
    }

    return res.status(200).json({ message: 'Ingestion terminée', inserted, skipped, errors })
  } catch (err) {
    next(err)
  }
})

module.exports = router
