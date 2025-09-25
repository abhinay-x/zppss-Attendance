const express = require('express');
const admin = require('firebase-admin');

module.exports = ({ authenticate, authorize }) => {
  const router = express.Router();
  const db = admin.firestore();

  // Query marks with optional filters
  router.get('/', authenticate, authorize(['admin', 'teacher']), async (req, res) => {
    try {
      const { studentId, subjectId } = req.query;
      let ref = db.collection('marks');
      if (studentId) ref = ref.where('studentId', '==', studentId);
      if (subjectId) ref = ref.where('subjectId', '==', subjectId);
      const snap = await ref.get();
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: 'Failed to fetch marks' });
    }
  });

  // Create marks (admin, teacher)
  router.post('/', authenticate, authorize(['admin', 'teacher']), async (req, res) => {
    try {
      const payload = {
        ...req.body,
        teacherId: req.user.uid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      const ref = await db.collection('marks').add(payload);
      res.status(201).json({ id: ref.id, ...payload });
    } catch (e) {
      res.status(500).json({ error: 'Failed to create marks' });
    }
  });

  return router;
};
