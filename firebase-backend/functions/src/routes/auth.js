const express = require('express');
const admin = require('firebase-admin');

module.exports = ({ authenticate, authorize }) => {
  const router = express.Router();
  const db = admin.firestore();

  // Admin-only user creation
  router.post('/signup', authenticate, authorize(['admin']), async (req, res) => {
    try {
      const { email, password, firstName, lastName, role } = req.body;
      const validRoles = ['admin', 'teacher', 'student', 'parent'];
      if (!email || !password || !firstName || !lastName || !role) {
        return res.status(400).json({ error: 'All fields are required' });
      }
      if (!validRoles.includes(role)) {
        return res.status(400).json({ error: 'Invalid role' });
      }
      const userRecord = await admin.auth().createUser({
        email,
        password,
        displayName: `${firstName} ${lastName}`,
      });
      await db.collection('users').doc(userRecord.uid).set({
        uid: userRecord.uid,
        email,
        firstName,
        lastName,
        role,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      await db.collection('profiles').doc(userRecord.uid).set({
        id: userRecord.uid,
        first_name: firstName,
        last_name: lastName,
        email,
        role,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
        updated_at: admin.firestore.FieldValue.serverTimestamp(),
      });
      return res.status(201).json({
        message: 'User created successfully',
        user: { uid: userRecord.uid, email, firstName, lastName, role },
      });
    } catch (err) {
      if (err.code === 'auth/email-already-exists') {
        return res.status(400).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: 'Failed to create user' });
    }
  });

  // Returns current user profile using ID token
  router.get('/me', authenticate, async (req, res) => {
    try {
      const snap = await db.collection('users').doc(req.user.uid).get();
      if (!snap.exists) return res.status(404).json({ error: 'User not found' });
      const data = snap.data();
      return res.json({
        uid: req.user.uid,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      });
    } catch (e) {
      return res.status(500).json({ error: 'Failed to get user data' });
    }
  });

  // Optional: a token verification endpoint if needed by frontend
  router.post('/verify', authenticate, async (req, res) => {
    return res.json({ ok: true, uid: req.user.uid });
  });

  return router;
};
