const jwt = require('jsonwebtoken');

// Verify token and attach user
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Role guards
const requireAdmin    = (req, res, next) => authenticate(req, res, () => req.user.role === 'admin'    ? next() : res.status(403).json({ error: 'Admin access required' }));
const requireStaff    = (req, res, next) => authenticate(req, res, () => ['admin','staff'].includes(req.user.role) ? next() : res.status(403).json({ error: 'Staff access required' }));
const requireHospital = (req, res, next) => authenticate(req, res, () => req.user.role === 'hospital' ? next() : res.status(403).json({ error: 'Hospital access required' }));
const requireDonor    = (req, res, next) => authenticate(req, res, () => req.user.role === 'donor'    ? next() : res.status(403).json({ error: 'Donor access required' }));

module.exports = { authenticate, requireAdmin, requireStaff, requireHospital, requireDonor };
