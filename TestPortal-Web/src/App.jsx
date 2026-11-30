import React from 'react';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import MobileMenu from './components/MobileMenu';
import Home from './Pages/Home';
import Dashboard from './Pages/Dashboard';
import Progress from './Pages/Progress';
import LoginPage from './Pages/LoginPage';
import SignupPage from './Pages/SignupPage';
import Reports from './Pages/Reports';
import Profile from './Pages/Profile';
import AboutPage from './Pages/AboutPage';
import ContactPage from './Pages/ContactPage';
import QuizList from './Pages/QuizList';
import TestResults from './Pages/TestResults';
import TestReportPage from './Pages/TestReportPage';
import { AuthProvider, useAuth } from './context/AuthContext';
import "./App.css";
import Learning from './Pages/Learning';
import TestPage from './Pages/TestPage';

export const backendUrl = import.meta.env.VITE_BACKEND_URL;

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? children : <Navigate to="/login" replace />;
};

function AppRoutes() {
  return (
    <div className="min-h-screen bg-white pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/quiz-list" element={<QuizList />} />
        <Route path="/test-results" element={<TestResults />} />
        <Route path="/reports" element={<Reports />} />
        <Route
          path="/progress"
          element={
            <ProtectedRoute>
              <Progress />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/test/:testId"
          element={
            <ProtectedRoute>
              <TestPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/test-report"
          element={
            <ProtectedRoute>
              <TestReportPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/learning"
          element={
            <ProtectedRoute>
              <Learning />
            </ProtectedRoute>
          }
        />
      </Routes>
      <MobileMenu />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{
          error: { ariaProps: { role: 'alert', 'aria-live': 'assertive' } },
        }} />
      </AuthProvider>
    </Router>
  );
}

export default App;
