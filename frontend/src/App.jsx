import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import PatientDashboard from './pages/PatientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import MedicalChatbot from './pages/MedicalChatbot';
import ReportSummarizer from './pages/ReportSummarizer';
import NutritionDiet from './pages/NutritionDiet';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 font-sans">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Dynamic Dashboard (Profile Page) */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />

            {/* Patient Module */}
            <Route 
              path="/patient-dashboard" 
              element={
                <ProtectedRoute roleRequired="user">
                  <PatientDashboard />
                </ProtectedRoute>
              } 
            />

            {/* Admin Modules */}
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute roleRequired="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/chatbot" 
              element={
                <ProtectedRoute roleRequired="admin">
                  <MedicalChatbot />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/summarizer" 
              element={
                <ProtectedRoute roleRequired="admin">
                  <ReportSummarizer />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/nutrition" 
              element={
                <ProtectedRoute roleRequired="admin">
                  <NutritionDiet />
                </ProtectedRoute>
              } 
            />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
