import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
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

  return children ? children : <Outlet />;
}
