import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const STATUS_BADGES = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED: 'bg-sky-50 text-sky-700 border-sky-200',
  RETURNED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  OVERDUE: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function AdminBorrowRequestsPage() {
  const { token } = useAuth();
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = statusFilter !== 'ALL' ? `?status=${statusFilter}` : '';
      const response = await fetch(`${apiUrl}/borrow-requests${query}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Failed to load borrow requests.');
      }
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error loading borrow requests.');
    } finally {
      setLoading(false);
    }
  }, [apiUrl, token, statusFilter]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleUpdateStatus = async (id, status, extraPayload = {}) => {
    setUpdatingId(id);
    setActionMessage(null);
    setError(null);

    try {
      const response = await fetch(`${apiUrl}/borrow-requests/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, ...extraPayload }),
      });

      const updated = await response.json();
      if (!response.ok) {
        throw new Error(updated.message || 'Failed to update request status.');
      }

      setRequests((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );

      if (status === 'RETURNED' && updated.fineAmount > 0) {
        setActionMessage(
          `Request #${id} marked RETURNED. Late return fine calculated: $${updated.fineAmount.toFixed(2)}.`
        );
      } else {
        setActionMessage(`Request #${id} updated to ${status}.`);
      }
    } catch (err) {
      setError(err.message || 'Could not update borrow request.');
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
            Manage Borrow Requests
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Approve loans, track due dates, and record book returns with automatic late fine calculation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/bookings"
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            View Space Bookings →
          </Link>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {['ALL', 'PENDING', 'APPROVED', 'RETURNED', 'REJECTED'].map((status) => (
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
            {status === 'ALL' ? 'All Requests' : status}
          </button>
        ))}
      </div>

      {actionMessage && (
        <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 font-medium">
          {actionMessage}
        </div>
      )}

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
        ) : requests.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-sm">
            No borrow requests found for the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Book</th>
                  <th className="py-3.5 px-4">Patron</th>
                  <th className="py-3.5 px-4">Requested</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Fine</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500">#{req.id}</td>
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/books/${req.book?.id}`}
                        className="font-serif font-semibold text-slate-900 hover:text-sky-700"
                      >
                        {req.book?.title || `Book #${req.bookId}`}
                      </Link>
                      <div className="text-xs text-slate-500">{req.book?.author}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{req.user?.name || 'Patron'}</div>
                      <div className="text-xs text-slate-500">{req.user?.email}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {new Date(req.requestedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {req.dueDate ? new Date(req.dueDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                          STATUS_BADGES[req.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-800">
                      {req.fineAmount > 0 ? (
                        <span className="text-red-600">${req.fineAmount.toFixed(2)}</span>
                      ) : (
                        '$0.00'
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {req.status === 'PENDING' && (
                          <>
                            <button
                              type="button"
                              disabled={updatingId === req.id}
                              onClick={() => handleUpdateStatus(req.id, 'APPROVED')}
                              className="px-2.5 py-1 text-xs font-semibold rounded bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={updatingId === req.id}
                              onClick={() => handleUpdateStatus(req.id, 'REJECTED')}
                              className="px-2.5 py-1 text-xs font-semibold rounded bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 disabled:opacity-50 cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {(req.status === 'APPROVED' || req.status === 'OVERDUE') && (
                          <button
                            type="button"
                            disabled={updatingId === req.id}
                            onClick={() => handleUpdateStatus(req.id, 'RETURNED')}
                            className="px-2.5 py-1 text-xs font-semibold rounded bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                          >
                            Mark Returned
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
