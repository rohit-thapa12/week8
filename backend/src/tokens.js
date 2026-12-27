import jwt from 'jsonwebtoken';

const DAY = 24 * 60 * 60;
const COOKIE = 'daymark_session';

const cookieOptions = {
  httpOnly: true, // page scripts cannot read it
  sameSite: 'strict', // other websites cannot send it
  secure: process.env.NODE_ENV === 'production',
  path: '/api/auth', // never sent to the task routes
};

export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).sub;
}

// The browser keeps the returned token in memory. The cookie only restores it after a page refresh.
export function startSession(res, user) {
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: user.id,
    expiresIn: DAY,
  });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: DAY * 1000 });
  return token;
}

export function readSessionCookie(req) {
  return req.headers.cookie?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1];
}

export function endSession(res) {
  res.clearCookie(COOKIE, cookieOptions);
}
