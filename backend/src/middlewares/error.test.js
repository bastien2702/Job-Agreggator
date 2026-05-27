const errorMiddleware = require('./error');

describe('errorMiddleware', () => {
  let req, res, next, consoleErrorSpy;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('devrait retourner un statut 500', () => {
    const err = new Error('Test error');
    errorMiddleware(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  it('devrait retourner le message "Erreur interne du serveur"', () => {
    const err = new Error('Test error');
    errorMiddleware(err, req, res, next);
    expect(res.json).toHaveBeenCalledWith({ error: 'Erreur interne du serveur' });
  });

  it('devrait appeler console.error avec le stack de l\'erreur', () => {
    const err = new Error('Test error');
    errorMiddleware(err, req, res, next);
    expect(consoleErrorSpy).toHaveBeenCalledWith(err.stack);
  });

  it('devrait fonctionner même si l\'erreur n\'a pas de stack', () => {
    const err = { message: 'Erreur sans stack' };
    errorMiddleware(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Erreur interne du serveur' });
  });

  it('ne devrait pas appeler next()', () => {
    const err = new Error('Test error');
    errorMiddleware(err, req, res, next);
    expect(next).not.toHaveBeenCalled();
  });
});