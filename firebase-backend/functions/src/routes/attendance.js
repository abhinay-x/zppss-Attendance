const express = require('express');
const admin = require('firebase-admin');

module.exports = ({ authenticate, authorize }) => {
  const router = express.Router();
  const db = admin.firestore();

  // Query attendance by optional classId and date
  router.get('/', authenticate, authorize(['admin', 'teacher']), async (req, res) => {
    try {
      const { classId, date } = req.query;
      let ref = db.collection('attendance');
      if (classId) ref = ref.where('classId', '==', classId);
      if (date) ref = ref.where('date', '==', date);
      const snap = await ref.get();
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      res.json(data);
    } catch (e) {
      res.status(500).json({ error: 'Failed to fetch attendance' });
    }
  });

  // Create a single attendance record (per class/date or arbitrary)
  router.post('/', authenticate, authorize(['admin', 'teacher']), async (req, res) => {
    try {
      const payload = {
        ...req.body,
        teacherId: req.user.uid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };
      const ref = await db.collection('attendance').add(payload);
      res.status(201).json({ id: ref.id, ...payload });
    } catch (e) {
      res.status(500).json({ error: 'Failed to create attendance record' });
    }
  });

  // Bulk save entries for an existing recordId
  // Body: { recordId: string, entries: [{ studentId, status }] }
  router.post('/bulk', authenticate, authorize(['admin', 'teacher']), async (req, res) => {
    try {
      const { recordId, entries } = req.body || {};
      if (!recordId || !Array.isArray(entries)) {
        return res.status(400).json({ error: 'recordId and entries[] are required' });
      }
      const batch = db.batch();
      entries.forEach(item => {
        const docRef = db.collection('attendance_entries').doc();
        batch.set(docRef, {
          recordId,
          studentId: item.studentId,
          status: item.status,
          markedBy: req.user.uid,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      });
      await batch.commit();
      res.json({ ok: true, count: entries.length });
    } catch (e) {
      res.status(500).json({ error: 'Failed to save attendance entries' });
    }
  });

  return router;
};
