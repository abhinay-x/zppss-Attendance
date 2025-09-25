import React, { useEffect, useMemo, useState } from 'react'
import { db } from '../services/firebaseClient.js'
import {
  collection,
  getDocs,
  query,
  where,
  limit,
  addDoc,
  writeBatch,
  doc,
  serverTimestamp
} from 'firebase/firestore'

export default function AttendanceMarking() {
  const [classes, setClasses] = useState([])
  const [sections, setSections] = useState([])
  const [students, setStudents] = useState([])
  const [selected, setSelected] = useState({ classId: '', sectionId: '' })
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10))
  const [recordId, setRecordId] = useState('')
  const [entries, setEntries] = useState({})
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    // Load classes from Firestore
    const fetchClasses = async () => {
      const snapshot = await getDocs(collection(db, 'classes'))
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      setClasses(data)
    }
    fetchClasses()
  }, [])

  useEffect(() => {
    if (!selected.classId) return
    const fetchSections = async () => {
      const q = query(collection(db, 'sections'), where('class_id', '==', selected.classId))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      setSections(data)
    }
    fetchSections()
  }, [selected.classId])

  useEffect(() => {
    if (!selected.classId || !selected.sectionId) return
    const fetchStudents = async () => {
      // Assuming students collection contains fields: admission_no, first_name, last_name, class_id, section_id
      const q = query(
        collection(db, 'students'),
        where('class_id', '==', selected.classId),
        where('section_id', '==', selected.sectionId)
      )
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      setStudents(data)
    }
    fetchStudents()
  }, [selected.classId, selected.sectionId])

  const onCreateRecord = async () => {
    if (!selected.classId || !selected.sectionId || !date) return
    setLoading(true)
    setMessage('')
    try {
      // In Firestore, check if an attendance record exists for the date/class/section
      const q = query(
        collection(db, 'attendance_records'),
        where('class_id', '==', selected.classId),
        where('section_id', '==', selected.sectionId),
        where('date', '==', date),
        limit(1)
      )
      const snapshot = await getDocs(q)
      if (!snapshot.empty) {
        setRecordId(snapshot.docs[0].id)
      } else {
        const docRef = await addDoc(collection(db, 'attendance_records'), {
          class_id: selected.classId,
          section_id: selected.sectionId,
          date
        })
        setRecordId(docRef.id)
      }
    } catch (e) {
      setMessage(e.message)
    } finally {
      setLoading(false)
    }
  }

  const toggle = (studentId, status) => {
    setEntries(prev => ({ ...prev, [studentId]: status }))
  }

  const markAll = (status) => {
    const all = {}
    students.forEach(s => { all[s.id] = status })
    setEntries(all)
  }

  const onSave = async () => {
    if (!recordId) { setMessage('Create attendance record first.'); return }
    setLoading(true)
    setMessage('')
    try {
      // Write all entries under subcollection: attendance_records/{recordId}/entries/{studentId}
      const batch = writeBatch(db)
      const entriesCol = collection(db, 'attendance_records', recordId, 'entries')
      Object.entries(entries).forEach(([studentId, status]) => {
        const ref = doc(entriesCol, String(studentId))
        batch.set(ref, {
          student_id: studentId,
          status,
          class_id: selected.classId,
          section_id: selected.sectionId,
          date,
          updated_at: serverTimestamp()
        }, { merge: true })
      })
      await batch.commit()
      setMessage('Saved successfully')
    } catch (e) {
      setMessage(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <select value={selected.classId} onChange={e => setSelected(s => ({ ...s, classId: e.target.value }))}>
          <option value="">Select Class</option>
          {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={selected.sectionId} onChange={e => setSelected(s => ({ ...s, sectionId: e.target.value }))}>
          <option value="">Select Section</option>
          {sections.map(sec => <option key={sec.id} value={sec.id}>{sec.name}</option>)}
        </select>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        <button onClick={onCreateRecord} disabled={loading}>Create/Load Record</button>
      </div>

      {recordId && (
        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <button onClick={() => markAll('present')}>Mark All Present</button>
            <button onClick={() => markAll('absent')}>Mark All Absent</button>
          </div>
          <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Admission No</th>
                <th>Name</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td>{s.admission_no}</td>
                  <td>{s.first_name} {s.last_name}</td>
                  <td>
                    <select value={entries[s.id] || ''} onChange={e => toggle(s.id, e.target.value)}>
                      <option value="">-</option>
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="late">Late</option>
                      <option value="excused">Excused</option>
                      <option value="half_day">Half Day</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ marginTop: 12 }}>
            <button onClick={onSave} disabled={loading}>Save Attendance</button>
          </div>
        </div>
      )}

      {message && <p style={{ marginTop: 12, color: 'green' }}>{message}</p>}
    </div>
  )
}
