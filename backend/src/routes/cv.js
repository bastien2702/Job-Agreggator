const express = require('express')
const router = express.Router()
const multer = require('multer')
const pdfParse = require('pdf-parse')

const upload = multer({ storage: multer.memoryStorage() })

const HARD_SKILLS = {
  // Langages
  'JavaScript': ['javascript', 'js', 'es6', 'es2015'],
  'TypeScript': ['typescript', 'ts'],
  'Python': ['python', 'py'],
  'Java': ['java', 'jvm'],
  'C#': ['c#', 'csharp', '.net', 'dotnet'],
  'C++': ['c++', 'cpp'],
  'Go': ['golang', ' go '],
  'Rust': ['rust'],
  'PHP': ['php'],
  'Ruby': ['ruby', 'rails'],
  'Swift': ['swift'],
  'Kotlin': ['kotlin'],
  'SQL': ['sql', 'mysql', 'postgresql', 'postgres', 'sqlite', 'mariadb'],
  'NoSQL': ['mongodb', 'nosql', 'redis', 'cassandra', 'elasticsearch'],
  // Frameworks
  'React': ['react', 'reactjs', 'react.js'],
  'Vue.js': ['vue', 'vuejs', 'vue.js'],
  'Angular': ['angular'],
  'Next.js': ['next.js', 'nextjs'],
  'Node.js': ['node.js', 'nodejs', 'node '],
  'Express': ['express'],
  'Django': ['django'],
  'FastAPI': ['fastapi'],
  'Spring': ['spring', 'springboot', 'spring boot'],
  'Laravel': ['laravel'],
  // Cloud & DevOps
  'Docker': ['docker', 'dockerfile', 'containerisation'],
  'Kubernetes': ['kubernetes', 'k8s'],
  'AWS': ['aws', 'amazon web services', 's3', 'ec2', 'lambda'],
  'Azure': ['azure', 'microsoft azure'],
  'GCP': ['gcp', 'google cloud'],
  'CI/CD': ['ci/cd', 'cicd', 'github actions', 'gitlab ci', 'jenkins', 'circleci'],
  'Linux': ['linux', 'ubuntu', 'debian', 'bash', 'shell'],
  'Git': ['git', 'github', 'gitlab', 'bitbucket'],
  // IA / Data
  'Machine Learning': ['machine learning', 'ml ', 'sklearn', 'scikit-learn'],
  'Deep Learning': ['deep learning', 'tensorflow', 'pytorch', 'keras'],
  'Data Analysis': ['pandas', 'numpy', 'data analysis', 'analyse de données'],
  'Power BI': ['power bi', 'powerbi', 'tableau'],
  // Design
  'Figma': ['figma'],
  'UI/UX': ['ui/ux', 'ux design', 'ui design', 'maquette', 'wireframe'],
}

const SOFT_SKILLS = {
  'Communication': ['communication', 'communiquer', 'présentation', 'rédaction', 'oral'],
  'Travail en équipe': ['équipe', 'collabor', 'coopér', 'collectif', 'team'],
  'Autonomie': ['autonomie', 'autonome', 'auto-didacte', 'proactif'],
  'Adaptabilité': ['adaptabilité', 'flexible', 'polyvalent', 'adaptable'],
  'Gestion de projet': ['gestion de projet', 'agile', 'scrum', 'kanban', 'chef de projet'],
  'Résolution de problèmes': ['résolution', 'problème', 'debugging', 'analyse', 'diagnostic'],
  'Leadership': ['leadership', 'lead', 'manager', 'encadrement', 'mentorat'],
  'Créativité': ['créativité', 'créatif', 'innovation', 'innovant'],
  'Rigueur': ['rigueur', 'rigoureux', 'méthodique', 'précision', 'qualité'],
  'Curiosité': ['curiosité', 'veille', 'apprentissage', 'formation continue'],
  'Gestion du stress': ['stress', 'deadline', 'délai', 'pression', 'urgence'],
  'Organisation': ['organisation', 'planification', 'priorités', 'time management'],
}

const CORRECTIONS = {
  'JavaScipt': 'JavaScript',
  'Javascipt': 'JavaScript',
  'Pyhton': 'Python',
  'Pythoon': 'Python',
  'Postgre': 'PostgreSQL',
  'Mongo DB': 'MongoDB',
  'Node JS': 'Node.js',
  'NodeJS': 'Node.js',
  'ReactJS': 'React',
  'VueJS': 'Vue.js',
  'NextJS': 'Next.js',
  'Typscript': 'TypeScript',
  'Angularjs': 'Angular',
  'GitLab CI/CD': 'CI/CD',
  'Github Actions': 'CI/CD',
}

function extractSkills(text) {
  const lowerText = text.toLowerCase()
  const hardFound = []
  const softFound = []

  for (const [skill, keywords] of Object.entries(HARD_SKILLS)) {
    for (const kw of keywords) {
      if (lowerText.includes(kw)) {
        hardFound.push(skill)
        break
      }
    }
  }

  for (const [skill, keywords] of Object.entries(SOFT_SKILLS)) {
    for (const kw of keywords) {
      if (lowerText.includes(kw)) {
        softFound.push(skill)
        break
      }
    }
  }

  return { hard: hardFound, soft: softFound }
}

function applyCorrections(text) {
  let corrected = text
  const corrections = []
  for (const [wrong, right] of Object.entries(CORRECTIONS)) {
    const regex = new RegExp(wrong, 'gi')
    if (regex.test(corrected)) {
      corrected = corrected.replace(regex, right)
      corrections.push({ wrong, right })
    }
  }
  return { corrected, corrections }
}

function detectCategory(hardSkills) {
  const set = new Set(hardSkills)
  if (set.has('Machine Learning') || set.has('Deep Learning') || set.has('Data Analysis') || set.has('Python')) {
    return 'Data Science / IA'
  }
  if (set.has('React') || set.has('Vue.js') || set.has('Angular') || set.has('Next.js') || set.has('UI/UX') || set.has('Figma')) {
    return 'UI/UX & Frontend'
  }
  if (set.has('Node.js') || set.has('Express') || set.has('Django') || set.has('FastAPI') || set.has('Spring')) {
    return 'Web Engineering'
  }
  if (set.has('Docker') || set.has('Kubernetes') || set.has('AWS') || set.has('CI/CD')) {
    return 'DevOps & Cloud'
  }
  return 'Opérations Aéro'
}

function analyzeText(text, res) {
  const { corrected, corrections } = applyCorrections(text)
  const { hard, soft } = extractSkills(corrected)
  const category = detectCategory(hard)

  const suggestions = []
  if (hard.length < 3) {
    suggestions.push('Ajoute plus de compétences techniques spécifiques (frameworks, langages, outils).')
  }
  if (soft.length < 2) {
    suggestions.push('Mentionne des soft skills : travail en équipe, autonomie, gestion de projet...')
  }
  if (!corrected.toLowerCase().includes('projet')) {
    suggestions.push('Décris tes projets personnels ou professionnels avec des exemples concrets.')
  }
  if (!corrected.toLowerCase().includes('résultat') && !corrected.toLowerCase().includes('impact')) {
    suggestions.push("Quantifie tes résultats : \"Réduction de 30% du temps de chargement\", \"+50 utilisateurs\"...")
  }

  return res.json({
    hardSkills: hard,
    softSkills: soft,
    category,
    corrections,
    suggestions,
    score: Math.min(100, 40 + hard.length * 5 + soft.length * 4 + (corrections.length === 0 ? 5 : 0)),
  })
}

router.post('/analyze', (req, res) => {
  const { text } = req.body
  if (!text || text.trim().length < 20) {
    return res.status(400).json({ error: 'CV trop court ou vide' })
  }
  return analyzeText(text, res)
})

router.post('/analyze-pdf', upload.single('cv'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Fichier PDF manquant' })
  }
  try {
    const data = await pdfParse(req.file.buffer)
    const text = data.text
    if (!text || text.trim().length < 20) {
      return res.status(400).json({ error: 'Le PDF semble vide ou illisible' })
    }
    return analyzeText(text, res)
  } catch (err) {
    return res.status(400).json({ error: 'Impossible de lire le fichier PDF' })
  }
})

module.exports = router
