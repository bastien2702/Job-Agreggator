const authMiddleware = require('./auth'); // Ajuste le chemin si besoin
const { createClerkClient } = require('@clerk/backend');

// 1. On "mock" (simule) le module Clerk avant toute chose
jest.mock('@clerk/backend', () => {
  const mockVerifyToken = jest.fn();
  return {
    createClerkClient: jest.fn(() => ({
      verifyToken: mockVerifyToken
    }))
  };
});

describe('Test du Middleware d\'authentification Clerk', () => {
  let req, res, next, mockClerkInstance;

  beforeEach(() => {
    // On réinitialise les objets Express fictifs avant chaque test
    req = { headers: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
    
    // On récupère notre fonction simulée pour pouvoir contrôler ce qu'elle renvoie
    mockClerkInstance = createClerkClient();
  });

  test('Doit renvoyer 401 si le token est manquant', async () => {
    // req.headers.authorization n'est pas défini ici
    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token manquant' });
    expect(next).not.toHaveBeenCalled();
  });

  test('Doit passer au middleware suivant (next) si le token est valide', async () => {
    req.headers['authorization'] = 'Bearer mon-super-token-valide';
    
    // On simule que Clerk valide le token et renvoie ces infos
    mockClerkInstance.verifyToken.mockResolvedValue({
      sub: 'user_123',
      metadata: { role: 'admin' }
    });

    await authMiddleware(req, res, next);

    // On vérifie que les infos ont bien été injectées dans la requête
    expect(req.user).toEqual({ userId: 'user_123', role: 'admin' });
    expect(next).toHaveBeenCalled(); // Le middleware laisse passer
  });

  test('Doit renvoyer 403 si Clerk rejette le token (invalide ou expiré)', async () => {
    req.headers['authorization'] = 'Bearer mauvais-token';
    
    // On simule que Clerk lève une erreur (token expiré par exemple)
    mockClerkInstance.verifyToken.mockRejectedValue(new Error('Invalid token'));

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token invalide ou expiré' });
    expect(next).not.toHaveBeenCalled();
  });
});