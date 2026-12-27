import bcrypt from 'bcryptjs';
import { HttpError, validationDetails } from '../middleware/errors.js';
import { User } from '../models/User.js';
import { endSession, readSessionCookie, startSession, verifyToken } from '../tokens.js';

const HASH_ROUNDS = 12;
// Compared when the email is unknown, so both kinds of failed login take equally long.
const DUMMY_HASH = bcrypt.hashSync('no such user', HASH_ROUNDS);

function passwordProblem(password) {
  if (typeof password !== 'string' || password.length < 8) return 'Use at least 8 characters';
  // bcrypt ignores everything after 72 bytes.
  if (Buffer.byteLength(password) > 72) return 'Use at most 72 characters';
  return null;
}

export async function signUp(req, res) {
  const { name, email, password } = req.body ?? {};
  const user = new User({ name, email, passwordHash: 'pending' });

  const details = validationDetails(await user.validate().catch((error) => error));
  const problem = passwordProblem(password);
  if (problem) details.password = problem;
  if (Object.keys(details).length > 0) throw new HttpError(400, 'Validation failed', details);

  user.passwordHash = await bcrypt.hash(password, HASH_ROUNDS);
  try {
    await user.save();
  } catch (error) {
    if (error.code !== 11000) throw error;
    const message = 'An account with this email already exists';
    throw new HttpError(409, message, { email: message });
  }
  res.status(201).json({ user, token: startSession(res, user) });
}

export async function logIn(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError(400, 'Enter your email address and password');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) throw new HttpError(401, 'Email or password is incorrect');

  res.json({ user, token: startSession(res, user) });
}

// Called when the page opens. 204 means that nobody is logged in.
export async function restoreSession(req, res) {
  const token = readSessionCookie(req);
  let userId;
  try {
    userId = verifyToken(token);
  } catch {
    return res.status(204).end();
  }
  const user = await User.findById(userId);
  if (!user) return res.status(204).end();
  res.json({ user, token });
}

export function logOut(_req, res) {
  endSession(res);
  res.status(204).end();
}
