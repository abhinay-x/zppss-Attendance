const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');

// Ensure admin is initialized by index.js
const app = express();

// Middleware
app.use(cors({ origin: true }));
app.use(express.json());

// Auth middleware: verify Firebase ID token from Authorization: Bearer <token>
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Missing bearer token' });

    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded; // contains uid, email, etc.
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Role middleware using users collection
function authorize(roles = []) {
  return async (req, res, next) => {
    try {
      if (!req.user?.uid) return res.status(401).json({ error: 'Unauthenticated' });
      const snap = await admin.firestore().collection('users').doc(req.user.uid).get();
      if (!snap.exists) return res.status(403).json({ error: 'User profile not found' });
      const data = snap.data();
      req.userRole = data.role;
      if (roles.length && !roles.includes(data.role)) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
      next();
    } catch (e) {
      return res.status(500).json({ error: 'Authorization check failed' });
    }
  };
}

// Health endpoint
app.get('/health', (req, res) => res.json({ ok: true }));

// Mount routes
app.use('/auth', require('./routes/auth')({ authenticate, authorize }));
app.use('/students', require('./routes/students')({ authenticate, authorize }));
app.use('/classes', require('./routes/classes')({ authenticate, authorize }));
app.use('/attendance', require('./routes/attendance')({ authenticate, authorize }));
app.use('/marks', require('./routes/marks')({ authenticate, authorize }));
app.use('/subjects', require('./routes/subjects')({ authenticate, authorize }));

module.exports = app;
