const rateLimit = require('express-rate-limit')

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 5,                    
  message: { error: 'Trop de tentatives, réessaie dans 15 minutes' }
})

const globalLimiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 100,         
  message: { error: 'Trop de requêtes' }
})

module.exports = { authLimiter, globalLimiter }