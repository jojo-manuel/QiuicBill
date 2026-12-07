const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ message: 'Invalid token' });
  }

  try {
    const secret =
      process.env.JWT_SECRET || 'quickbill_jojo_electronic_super_secret_key_2026';
    const payload = jwt.verify(token, secret);
    req.user = { id: payload.id, username: payload.username, role: payload.role };
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Token expired or invalid' });
  }
}

module.exports = authMiddleware;
