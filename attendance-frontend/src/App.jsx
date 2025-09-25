import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './stores/authStore'

// Auth Components
import LoginPage from './pages/auth/LoginPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'

// Layout Components
import DashboardLayout from './components/layout/DashboardLayout'
import ProtectedRoute from './components/auth/ProtectedRoute'

// Dashboard Pages
import AdminDashboard from './pages/dashboards/AdminDashboard'
import TeacherDashboard from './pages/dashboards/TeacherDashboard'
import StudentDashboard from './pages/dashboards/StudentDashboard'
import ParentDashboard from './pages/dashboards/ParentDashboard'

// Admin Pages
import UsersList from './pages/admin/UsersList'
import AddEditUser from './pages/admin/AddEditUser'
import ClassesManagement from './pages/admin/ClassesManagement'
import SectionsManagement from './pages/admin/SectionsManagement'
import SubjectsManagement from './pages/admin/SubjectsManagement'

// Attendance Pages
import TakeAttendance from './pages/attendance/TakeAttendance'
import AttendanceHistory from './pages/attendance/AttendanceHistory'
import AttendanceReports from './pages/attendance/AttendanceReports'

// Marks Pages
import ExamSetup from './pages/marks/ExamSetup'
import MarksEntry from './pages/marks/MarksEntry'
import Gradebook from './pages/marks/Gradebook'

// Reports Pages
import ReportGenerator from './pages/reports/ReportGenerator'
import StudentReportCard from './pages/reports/StudentReportCard'

// Profile & Settings
import UserProfile from './pages/profile/UserProfile'
import SystemSettings from './pages/admin/SystemSettings'

// Notifications
import NotificationCenter from './pages/notifications/NotificationCenter'

function App() {
  const { user, profile, loading, initialize } = useAuthStore()

  useEffect(() => {
    initialize()
  }, [initialize])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={!user ? <LoginPage /> : <Navigate to="/dashboard" replace />} 
        />
        <Route 
          path="/forgot-password" 
          element={!user ? <ForgotPasswordPage /> : <Navigate to="/dashboard" replace />} 
        />

        {/* Protected Routes */}
        <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          {/* Dashboard Routes */}
          <Route path="dashboard" element={<DashboardRouter />} />
          
          {/* Admin Routes */}
          <Route path="admin">
            <Route path="users" element={<ProtectedRoute roles={['admin']}><UsersList /></ProtectedRoute>} />
            <Route path="users/new" element={<ProtectedRoute roles={['admin']}><AddEditUser /></ProtectedRoute>} />
            <Route path="users/:id/edit" element={<ProtectedRoute roles={['admin']}><AddEditUser /></ProtectedRoute>} />
            <Route path="classes" element={<ProtectedRoute roles={['admin']}><ClassesManagement /></ProtectedRoute>} />
            <Route path="sections" element={<ProtectedRoute roles={['admin']}><SectionsManagement /></ProtectedRoute>} />
            <Route path="subjects" element={<ProtectedRoute roles={['admin']}><SubjectsManagement /></ProtectedRoute>} />
            <Route path="settings" element={<ProtectedRoute roles={['admin']}><SystemSettings /></ProtectedRoute>} />
          </Route>

          {/* Teacher Routes */}
          <Route path="teacher">
            <Route path="attendance/take" element={<ProtectedRoute roles={['admin', 'teacher']}><TakeAttendance /></ProtectedRoute>} />
            <Route path="marks/entry" element={<ProtectedRoute roles={['admin', 'teacher']}><MarksEntry /></ProtectedRoute>} />
            <Route path="gradebook" element={<ProtectedRoute roles={['admin', 'teacher']}><Gradebook /></ProtectedRoute>} />
          </Route>

          {/* Attendance Routes */}
          <Route path="attendance">
            <Route path="history" element={<AttendanceHistory />} />
            <Route path="reports" element={<AttendanceReports />} />
          </Route>

          {/* Marks Routes */}
          <Route path="marks">
            <Route path="exams" element={<ProtectedRoute roles={['admin']}><ExamSetup /></ProtectedRoute>} />
          </Route>

          {/* Reports Routes */}
          <Route path="reports">
            <Route path="generator" element={<ReportGenerator />} />
            <Route path="student/:id" element={<StudentReportCard />} />
          </Route>

          {/* Profile & Notifications */}
          <Route path="profile" element={<UserProfile />} />
          <Route path="notifications" element={<NotificationCenter />} />
        </Route>

        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  )
}

// Dashboard Router Component
function DashboardRouter() {
  const { profile } = useAuthStore()
  
  if (!profile) return null
  
  switch (profile.role) {
    case 'admin':
      return <AdminDashboard />
    case 'teacher':
      return <TeacherDashboard />
    case 'student':
      return <StudentDashboard />
    case 'parent':
      return <ParentDashboard />
    default:
      return <Navigate to="/login" replace />
  }
}

export default App
