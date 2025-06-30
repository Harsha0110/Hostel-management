import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.tsx';
import AdminDashboard from './pages/admin/Dashboard.tsx';
import UserDashboard from './pages/user/Dashboard.tsx';
import UserDetails from './pages/admin/UserDetails.tsx';
import PaymentDetails from './pages/admin/PaymentDetails.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';

// Protected Route component
const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole: 'admin' | 'user' }) => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    return <Navigate to={`/${user?.role}`} replace />;
  }

  return <>{children}</>;
};

// Root redirect component

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/user-details"
            element={
              <ProtectedRoute allowedRole="admin">
                <UserDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/payment-details"
            element={
              <ProtectedRoute allowedRole="admin">
                <PaymentDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user/*"
            element={
              <ProtectedRoute allowedRole="user">
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;