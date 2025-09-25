const express = require('express');
const admin = require('firebase-admin');

module.exports = ({ authenticate, authorize }) => {
  const router = express.Router();
  const db = admin.firestore();

  // List classes (any authenticated user)
  router.get('/', authenticate, async (req, res) => {
    try {
      const snap = await db.collection('classes').get();
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: 'Failed to fetch classes' });
    }
  });

  // Create class (admin or teacher)
  router.post('/', authenticate, authorize(['admin', 'teacher']), async (req, res) => {
    try {
      const payload = {
        ...req.body,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      const ref = await db.collection('classes').add(payload);
      res.status(201).json({ id: ref.id, ...payload });
    } catch (e) {
      res.status(500).json({ error: 'Failed to create class' });
    }
  });

  // Update class (admin or teacher)
  router.put('/:id', authenticate, authorize(['admin', 'teacher']), async (req, res) => {
    try {
      const ref = db.collection('classes').doc(req.params.id);
      await ref.update({ ...req.body, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
      const doc = await ref.get();
      res.json({ id: doc.id, ...doc.data() });
    } catch (e) {
      res.status(500).json({ error: 'Failed to update class' });
    }
  });

  // Delete class (admin)
  router.delete('/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
      await db.collection('classes').doc(req.params.id).delete();
      res.json({ ok: true });
    } catch (e) {
      res.status(500).json({ error: 'Failed to delete class' });
    }
  });

  return router;
};
