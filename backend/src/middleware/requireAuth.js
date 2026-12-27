import { verifyToken } from '../tokens.js';
import { HttpError } from './errors.js';

// Expects "Authorization: Bearer <token>" and stores the owner of the token on the request.
export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  try {
    if (scheme.toLowerCase() !== 'bearer') throw new Error('Missing token');
    req.userId = verifyToken(token);
  } catch {
    res.set('WWW-Authenticate', 'Bearer');
    throw new HttpError(401, 'Please log in to continue');
  }
  next();
}
