const request = require('supertest');
const express = require('express');
const { authLimiter, globalLimiter } = require('./Spam'); 

const app = express();

app.get('/test-auth', authLimiter, (req, res) => res.status(200).json({ message: 'Succès' }));
app.get('/test-global', globalLimiter, (req, res) => res.status(200).json({ message: 'Succès' }));

describe('Tests des middlewares anti-spam (Rate Limiting)', () => {

  test('authLimiter doit bloquer l\'utilisateur après 5 requêtes', async () => {
    for (let i = 0; i < 5; i++) {
      const response = await request(app).get('/test-auth');
      expect(response.status).toBe(200); 
    }

    const blockedResponse = await request(app).get('/test-auth');
    
    expect(blockedResponse.status).toBe(429);
    
    expect(blockedResponse.body).toEqual({ 
      error: 'Trop de tentatives, réessaie dans 15 minutes' 
    });
  });

  test('globalLimiter doit bloquer l\'utilisateur après 100 requêtes', async () => {
    for (let i = 0; i < 100; i++) {
      const response = await request(app).get('/test-global');
      expect(response.status).toBe(200); 
    }

    const blockedResponse = await request(app).get('/test-global');
    
    expect(blockedResponse.status).toBe(429);
    expect(blockedResponse.body).toEqual({ 
      error: 'Trop de requêtes' 
    });
  });

});