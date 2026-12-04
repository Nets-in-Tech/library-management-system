import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredRole }) {
  const { token, user } = useAuth();
  const location = useLocation();

  // Check token from AuthContext with localStorage fallback
  const hasToken =
    token ||
    (typeof window !== 'undefined' &&
      (localStorage.getItem('token') ||
        localStorage.getItem('access_token') ||
        localStorage.getItem('jwt')));

  if (!hasToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole) {
    let currentUser = user;
    if (!currentUser && typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('user');
        currentUser = stored ? JSON.parse(stored) : null;
      } catch {
        currentUser = null;
      }
    }

    if (!currentUser || currentUser.role !== requiredRole) {
      return <Navigate to="/" replace />;
    }
  }

  return children ? children : <Outlet />;
}
