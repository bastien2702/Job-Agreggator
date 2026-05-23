const request = require('supertest');
const express = require('express');
// On importe les deux middlewares depuis ton fichier Spam.js
const { authLimiter, globalLimiter } = require('./Spam'); 

// 1. On crée une application Express "jetable" juste pour ce test
const app = express();

// 2. On crée deux fausses routes et on y attache tes limiteurs
app.get('/test-auth', authLimiter, (req, res) => res.status(200).json({ message: 'Succès' }));
app.get('/test-global', globalLimiter, (req, res) => res.status(200).json({ message: 'Succès' }));

describe('Tests des middlewares anti-spam (Rate Limiting)', () => {

  test('authLimiter doit bloquer l\'utilisateur après 5 requêtes', async () => {
    // Étape 1 : On simule 5 requêtes valides (la limite max)
    for (let i = 0; i < 5; i++) {
      const response = await request(app).get('/test-auth');
      expect(response.status).toBe(200); // Elles doivent toutes passer
    }

    // Étape 2 : On lance la 6ème requête de trop
    const blockedResponse = await request(app).get('/test-auth');
    
    // Étape 3 : On vérifie que le serveur renvoie bien une erreur 429 (Too Many Requests)
    expect(blockedResponse.status).toBe(429);
    
    // Étape 4 : On vérifie que ton message d'erreur personnalisé est bien là
    expect(blockedResponse.body).toEqual({ 
      error: 'Trop de tentatives, réessaie dans 15 minutes' 
    });
  });

  test('globalLimiter doit bloquer l\'utilisateur après 100 requêtes', async () => {
    // Étape 1 : On simule 100 requêtes rapides
    for (let i = 0; i < 100; i++) {
      const response = await request(app).get('/test-global');
      expect(response.status).toBe(200); // Elles doivent passer
    }

    // Étape 2 : La 101ème requête doit se faire recaler
    const blockedResponse = await request(app).get('/test-global');
    
    // Étape 3 : Vérification du blocage et du message
    expect(blockedResponse.status).toBe(429);
    expect(blockedResponse.body).toEqual({ 
      error: 'Trop de requêtes' 
    });
  });

});