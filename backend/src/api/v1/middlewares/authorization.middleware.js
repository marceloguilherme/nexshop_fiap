/**
 * Middleware para verificar se o usuário tem uma das roles permitidas.
 * @param {string[]} allowedRoles - Um array de roles permitidas (ex: ['admin']).
 */
const authorize = (allowedRoles) => (req, res, next) => {
  const { userRole } = req;

  if (allowedRoles.includes(userRole)) {
    return next();
  }

  return res.status(403).json({ error: 'Acesso negado. Permissões insuficientes.' });
};

module.exports = authorize;