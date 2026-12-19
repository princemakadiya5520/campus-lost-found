import { verifyAuthToken } from '../utils/auth.js';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required. Please log in to continue.',
    });
  }

  const token = header.slice('Bearer '.length).trim();
  const payload = verifyAuthToken(token);
  if (!payload) {
    return res.status(401).json({
      error: 'Your session has expired or is invalid. Please log in again.',
    });
  }

  req.user = {
    id: payload.sub,
    name: payload.name,
    email: payload.email,
  };
  return next();
}
