import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import GlobalProfileGuard from './components/GlobalProfileGuard';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import StudentLayout from './layouts/StudentLayout';
import AdminLayout from './layouts/AdminLayout';

// Pages
import Home from './pages/Home';
import Auth from './pages/Auth';
import AdminAuth from './pages/AdminAuth';
import StudentDashboard from './pages/StudentDashboard';
import ExploreEvents from './pages/ExploreEvents';
import MyEvents from './pages/MyEvents';
import MySubmissions from './pages/MySubmissions';
import StudentProfile from './pages/StudentProfile';
import Feedback from './pages/Feedback';
import AdminDashboard from './pages/AdminDashboard';
import EventManagement from './pages/EventManagement';
import SubmissionManagement from './pages/SubmissionManagement';
import StudentManagement from './pages/StudentManagement';
import FeedbackManagement from './pages/FeedbackManagement';
import SavedEvents from './pages/SavedEvents';

// Dummy components for empty routes
const Placeholder = ({ title }) => (
  <div className="min-h-[70vh] flex items-center justify-center bg-cream-100">
    <h1 className="text-3xl font-bold text-brown-800">{title} - Coming Soon</h1>
  </div>
);

function AppContent() {
  return (
    <Routes>
      {/* 
        PUBLIC ROUTES 
        Wrapped in PublicLayout. 
        PublicRoute guard redirects logged-in users to their dashboards.
      */}
      <Route element={
        <PublicRoute>
          <PublicLayout />
        </PublicRoute>
      }>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<Placeholder title="About UniVents" />} />
      </Route>

      {/* 
        AUTH ROUTES (No Layouts - Full screen)
        PublicRoute guard redirects logged-in users away.
      */}
      <Route path="/login" element={
        <PublicRoute>
          <Auth />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <Auth />
        </PublicRoute>
      } />
      <Route path="/admin/login" element={
        <PublicRoute>
          <AdminAuth />
        </PublicRoute>
      } />

      {/* 
        STUDENT ONBOARDING (No Layout - Full screen) 
      */}
      <Route path="/complete-profile" element={<Navigate to="/student/dashboard" replace />} />

      {/* 
        STUDENT ROUTES 
        Wrapped in StudentLayout (with Sidebar).
        ProtectedRoute ensures only logged-in students can access.
      */}
      <Route path="/student" element={
        <ProtectedRoute allowedRoles={['student']}>
          <StudentLayout />
        </ProtectedRoute>
      }>
        {/* Redirect /student to /student/dashboard */}
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="explore" element={<ExploreEvents />} />
        <Route path="my-events" element={<MyEvents />} />
        <Route path="my-submissions" element={<MySubmissions />} />
        <Route path="saved" element={<SavedEvents />} />
        <Route path="feedback" element={<Feedback />} />
        <Route path="profile" element={<StudentProfile />} />
      </Route>

      {/* 
        ADMIN ROUTES 
        Wrapped in AdminLayout (with Sidebar).
        ProtectedRoute ensures only logged-in admins can access.
      */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="events" element={<EventManagement />} />
        <Route path="submissions" element={<SubmissionManagement />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="feedback" element={<FeedbackManagement />} />
      </Route>
      
      {/* 404 Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <GlobalProfileGuard>
          <AppContent />
        </GlobalProfileGuard>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
