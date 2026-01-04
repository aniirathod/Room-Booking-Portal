import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import EmployeeDashboard from './components/EmployeeDashboard';
import HODDashboard from './components/HODDashboard';

const PrivateRoute = ({ children, requiredRole }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    // Redirect based on actual role
    if (user.role === 'HOD') {
      return <Navigate to="/hod-dashboard" replace />;
    } else {
      return <Navigate to="/employee-dashboard" replace />;
    }
  }

  return children;
};

const AppRoutes = () => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '50px', color: 'white' }}>Loading...</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to={user.role === 'HOD' ? '/hod-dashboard' : '/employee-dashboard'} replace /> : <Login />}
      />
      <Route
        path="/signup"
        element={isAuthenticated ? <Navigate to="/employee-dashboard" replace /> : <Signup />}
      />
      <Route
        path="/employee-dashboard"
        element={
          <PrivateRoute requiredRole="EMPLOYEE">
            <EmployeeDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/hod-dashboard"
        element={
          <PrivateRoute requiredRole="HOD">
            <HODDashboard />
          </PrivateRoute>
        }
      />
      <Route path="/" element={<Navigate to={isAuthenticated ? (user?.role === 'HOD' ? '/hod-dashboard' : '/employee-dashboard') : '/login'} replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
};

export default App;

