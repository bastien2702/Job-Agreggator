const authMiddleware = require('./auth'); 
const { createClerkClient } = require('@clerk/backend');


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
    req = { headers: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    next = jest.fn();
    
    
    mockClerkInstance = createClerkClient();
  });

  test('Doit renvoyer 401 si le token est manquant', async () => {

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token manquant' });
    expect(next).not.toHaveBeenCalled();
  });

  test('Doit passer au middleware suivant (next) si le token est valide', async () => {
    req.headers['authorization'] = 'Bearer mon-super-token-valide';
    
    
    mockClerkInstance.verifyToken.mockResolvedValue({
      sub: 'user_123',
      metadata: { role: 'admin' }
    });

    await authMiddleware(req, res, next);

    
    expect(req.user).toEqual({ userId: 'user_123', role: 'admin' });
    expect(next).toHaveBeenCalled(); 
  });

  test('Doit renvoyer 403 si Clerk rejette le token (invalide ou expiré)', async () => {
    req.headers['authorization'] = 'Bearer mauvais-token';
    
    
    mockClerkInstance.verifyToken.mockRejectedValue(new Error('Invalid token'));

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token invalide ou expiré' });
    expect(next).not.toHaveBeenCalled();
  });
});