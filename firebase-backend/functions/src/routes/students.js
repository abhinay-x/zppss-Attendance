const express = require('express');
const admin = require('firebase-admin');

module.exports = ({ authenticate, authorize }) => {
  const router = express.Router();
  const db = admin.firestore();

  // List students (admin, teacher)
  router.get('/', authenticate, authorize(['admin', 'teacher']), async (req, res) => {
    try {
      const snap = await db.collection('students').get();
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: 'Failed to fetch students' });
    }
  });

  // Create student (admin)
  router.post('/', authenticate, authorize(['admin']), async (req, res) => {
    try {
      const payload = {
        ...req.body,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      const ref = await db.collection('students').add(payload);
      res.status(201).json({ id: ref.id, ...payload });
    } catch (e) {
      res.status(500).json({ error: 'Failed to create student' });
    }
  });

  // Update student (admin)
  router.put('/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
      const ref = db.collection('students').doc(req.params.id);
      await ref.update({ ...req.body, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
      const doc = await ref.get();
      res.json({ id: doc.id, ...doc.data() });
    } catch (e) {
      res.status(500).json({ error: 'Failed to update student' });
    }
  });

  // Delete student (admin)
  router.delete('/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
      await db.collection('students').doc(req.params.id).delete();
      res.json({ ok: true });
    } catch (e) {
      res.status(500).json({ error: 'Failed to delete student' });
    }
  });

  return router;
};
