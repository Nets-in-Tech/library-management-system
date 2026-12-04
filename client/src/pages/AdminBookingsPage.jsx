import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const BOOKING_BADGES = {
  CONFIRMED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200',
};

export default function AdminBookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = statusFilter !== 'ALL' ? `?status=${statusFilter}` : '';
      const response = await fetch(`${apiUrl}/bookings${query}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to load space bookings.');
      }
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error loading space bookings.');
    } finally {
      setLoading(false);
    }
  }, [apiUrl, token, statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleCancelBooking = async (id) => {
    setUpdatingId(id);
    setError(null);
    try {
      const response = await fetch(`${apiUrl}/bookings/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'CANCELLED' }),
      });
      const updated = await response.json();
      if (!response.ok) {
        throw new Error(updated.message || 'Failed to cancel booking.');
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    } catch (err) {
      setError(err.message || 'Could not cancel booking.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-sky-600 mb-1">
            Librarian Administration
          </span>
          <h1 className="font-serif text-3xl font-bold text-slate-900 tracking-tight">
            Manage Space Bookings
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review study room reservations across library spaces and manage cancellations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/borrow-requests"
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            ← View Borrow Requests
          </Link>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {['ALL', 'CONFIRMED', 'PENDING', 'CANCELLED'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`text-xs font-semibold px-3.5 py-1.5 rounded-full border transition-all cursor-pointer ${
              statusFilter === status
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {status === 'ALL' ? 'All Bookings' : status}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 font-medium" role="alert">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 rounded-lg bg-slate-100 animate-shimmer" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            No space bookings found for the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Study Space</th>
                  <th className="py-3.5 px-4">Patron</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Time Slot</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {bookings.map((booking) => {
                  const start = new Date(booking.startTime);
                  const end = new Date(booking.endTime);
                  return (
                    <tr key={booking.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-500">#{booking.id}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">
                          {booking.space?.name || `Space #${booking.spaceId}`}
                        </div>
                        {booking.purpose && (
                          <div className="text-xs text-slate-500">{booking.purpose}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">{booking.user?.name || 'Patron'}</div>
                        <div className="text-xs text-slate-500">{booking.user?.email}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {start.toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700 font-medium">
                        {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                        {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                            BOOKING_BADGES[booking.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        {booking.status !== 'CANCELLED' && (
                          <button
                            type="button"
                            disabled={updatingId === booking.id}
                            onClick={() => handleCancelBooking(booking.id)}
                            className="px-2.5 py-1 text-xs font-semibold rounded bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
