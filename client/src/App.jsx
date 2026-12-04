import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import SpaceBookingPage from './pages/SpaceBookingPage';
import AdminBorrowRequestsPage from './pages/AdminBorrowRequestsPage';
import AdminBookingsPage from './pages/AdminBookingsPage';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import { ReadingListProvider } from './context/ReadingListContext';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <ReadingListProvider>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
          {/* Main Navigation Bar displaying ReadingList count */}
          <Navbar />

          {/* Routed Pages */}
          <main className="flex-1 pb-16">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected Routes (Require authenticated session for borrow requests and bookings) */}
              <Route
                path="/books/:id"
                element={
                  <ProtectedRoute>
                    <BookDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/spaces"
                element={
                  <ProtectedRoute>
                    <SpaceBookingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/book-space"
                element={
                  <ProtectedRoute>
                    <SpaceBookingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Admin / Librarian Protected Routes */}
              <Route
                path="/admin/borrow-requests"
                element={
                  <ProtectedRoute requiredRole="LIBRARIAN">
                    <AdminBorrowRequestsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/bookings"
                element={
                  <ProtectedRoute requiredRole="LIBRARIAN">
                    <AdminBookingsPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </main>

          {/* Site Footer */}
          <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs sm:text-sm text-slate-500">
              © {new Date().getFullYear()} Athenaeum Library Management System. Designed for readers & researchers.
            </div>
          </footer>
        </div>
      </ReadingListProvider>
    </AuthProvider>
  );
}
