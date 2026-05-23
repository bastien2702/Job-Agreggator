import axios from 'axios';
import api, { fetchOffers, login, register } from './api';

// ── 1. Le Mock d'Axios (Version Définitive) ──────────────────────────────────
jest.mock('axios', () => {
  let capturedCallback; // On cache la variable À L'INTÉRIEUR du mock
  
  const mockInstance = {
    get: jest.fn(),
    post: jest.fn(),
    interceptors: {
      request: {
        use: jest.fn((callback) => {
          capturedCallback = callback; // On capture la fonction ici
        })
      }
    },
    // On crée une fausse méthode "secrète" juste pour notre test
    // afin de pouvoir récupérer la fonction quand on en a besoin.
    __getInterceptorCallback: () => capturedCallback
  };
  
  return {
    create: jest.fn(() => mockInstance)
  };
});

describe('Configuration Axios et Requêtes API', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  // ── 2. Tests des appels API ──────────────────────────────────────────────────
  describe('Endpoints', () => {
    it('fetchOffers doit faire un GET sur /offres', async () => {
      await fetchOffers();
      expect(api.get).toHaveBeenCalledWith('/offres');
      expect(api.get).toHaveBeenCalledTimes(1);
    });

    it('login doit faire un POST sur /auth/login avec les bons paramètres', async () => {
      const userData = { email: 'test@test.fr', password: '123' };
      await login(userData);
      expect(api.post).toHaveBeenCalledWith('/auth/login', userData);
    });

    it('register doit faire un POST sur /auth/register avec les bons paramètres', async () => {
      const newUser = { name: 'Bob', email: 'bob@test.fr', password: '123' };
      await register(newUser);
      expect(api.post).toHaveBeenCalledWith('/auth/register', newUser);
    });
  });

  // ── 3. Tests de l'intercepteur (Le système d'authentification) ─────────────
  describe('Intercepteur de requêtes (Token)', () => {
    it('doit ajouter le token dans les headers s\'il y en a un dans le localStorage', () => {
      Storage.prototype.getItem = jest.fn(() => 'mon-super-token-secret');
      
      // On récupère notre fonction via la porte dérobée créée dans le mock !
      const interceptorCallback = api.__getInterceptorCallback();
      
      const config = { headers: {} };
      const configModifiee = interceptorCallback(config);

      expect(configModifiee.headers.Authorization).toBe('Bearer mon-super-token-secret');
    });

    it('ne doit rien ajouter si le localStorage est vide', () => {
      Storage.prototype.getItem = jest.fn(() => null);

      const interceptorCallback = api.__getInterceptorCallback();
      
      const config = { headers: {} };
      const configModifiee = interceptorCallback(config);

      expect(configModifiee.headers.Authorization).toBeUndefined();
    });
  });
});