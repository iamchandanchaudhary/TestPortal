import { useState } from "react";
import { Toaster } from "react-hot-toast";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { AdminAuthProvider, useAdminAuth } from "./context/AdminAuthContext";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import AddTest from "./pages/AddTest";
import Subjects from "./pages/Subjects";
import TestList from "./pages/TestList";
import RegisteredStudents from "./pages/RegisteredStudents";
import TestResults from "./pages/TestResults";
import TestResultDetails from "./pages/TestResultDetails";
import Messages from "./pages/Messages";
import AdminSidebar from "./components/AdminSidebar";
import Navbar from "./components/Navbar";
import './App.css';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-gray-700 text-xl">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAdminAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-gray-700 text-xl">Loading...</div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const ProtectedLayout = () => {
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("test-portal-admin-theme") === "dark" ? "dark" : "light"
  );

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("test-portal-admin-theme", nextTheme);
  };

  const shellColors = theme === "dark"
    ? "scheme-dark bg-[#0f172a] text-[#e2e8f0]"
    : "bg-linear-to-r from-[#bbdcfc] via-[#e9e4fc] to-[#d6d6fe]";

  return (
    <div className={`admin-shell min-h-screen md:flex ${shellColors}`} data-theme={theme}>
      <AdminSidebar />
      <div className="min-w-0 flex-1">
        <Navbar theme={theme} onToggleTheme={toggleTheme} />
        <Outlet />
      </div>
    </div>
  );
};

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <ProtectedLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-test" element={<AddTest />} />
        <Route path="/subjects" element={<Subjects />} />
        <Route path="/test-list" element={<TestList />} />
        <Route path="/users" element={<RegisteredStudents />} />
        <Route path="/test-results" element={<TestResults />} />
        <Route path="/test-results/:attemptId" element={<TestResultDetails />} />
        <Route path="/messages" element={<Messages />} />
      </Route>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AdminAuthProvider>
        <AppRoutes />
        <Toaster position="bottom-right" toastOptions={{
          error: { ariaProps: { role: "alert", "aria-live": "assertive" } },
        }} />
      </AdminAuthProvider>
    </Router>
  );
}

export default App;
