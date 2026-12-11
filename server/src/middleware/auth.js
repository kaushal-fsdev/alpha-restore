import jwt from 'jsonwebtoken';

export const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '7d' });

// auth(true): login required. auth(false): attach the user if a valid token is sent.
export function auth(required = true) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      if (required) return res.status(401).json({ error: 'Please log in to continue' });
      return next();
    }
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      if (required) return res.status(401).json({ error: 'Your session has expired. Please log in again' });
    }
    next();
  };
}

// role('admin') or role('admin', 'staff')
export const role = (...roles) => (req, res, next) =>
  auth(true)(req, res, () => {
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'You do not have access to this' });
    next();
  });
