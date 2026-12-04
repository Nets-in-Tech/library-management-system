import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

const BORROW_STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  APPROVED: 'bg-sky-50 text-sky-700 border-sky-200',
  RETURNED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  OVERDUE: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function ProfilePage() {
  const { user, token, logout } = useAuth();
  const { readingList, removeBook } = useReadingList();
  const [borrowRequests, setBorrowRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  useEffect(() => {
    let isCancelled = false;

    async function fetchActivity() {
      if (!token) {
        setLoadingActivity(false);
        return;
      }

      try {
        const [reqRes, bookRes] = await Promise.all([
          fetch(`${apiUrl}/borrow-requests/my`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${apiUrl}/bookings/my`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!isCancelled) {
          if (reqRes.ok) {
            const reqData = await reqRes.json();
            setBorrowRequests(Array.isArray(reqData) ? reqData : []);
          }
          if (bookRes.ok) {
            const bookData = await bookRes.json();
            setBookings(Array.isArray(bookData) ? bookData : []);
          }
        }
      } catch (err) {
        console.warn('Failed to fetch patron activity:', err);
      } finally {
        if (!isCancelled) {
          setLoadingActivity(false);
        }
      }
    }

    fetchActivity();
    return () => {
      isCancelled = true;
    };
  }, [apiUrl, token]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500" aria-label="Breadcrumbs">
        <Link to="/" className="hover:text-sky-700 transition-colors">Catalog</Link>
        <span className="text-slate-400">/</span>
        <span className="text-slate-800 font-medium">Patron Profile</span>
      </nav>

      {/* Profile Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-slate-900 text-white font-serif font-bold text-2xl flex items-center justify-center shadow-sm">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-slate-900 leading-tight">
                {user?.name || 'Library Patron'}
              </h1>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200 uppercase tracking-wider">
              {user?.role || 'PATRON'}
            </span>
            <button
              type="button"
              onClick={logout}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-red-200 transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Account Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Borrow Requests
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {borrowRequests.length} active / past
            </span>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Space Bookings
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {bookings.length} scheduled
            </span>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Saved Books
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {readingList.length} in Reading List
            </span>
          </div>
        </div>
      </div>

      {/* Borrow Requests History */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl font-bold text-slate-900">
            My Borrow Requests
          </h2>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {borrowRequests.length} requests
          </span>
        </div>

        {loadingActivity ? (
          <div className="h-16 rounded-xl bg-slate-100 animate-shimmer" />
        ) : borrowRequests.length === 0 ? (
          <p className="text-sm text-slate-500 bg-slate-50 p-6 rounded-xl border border-slate-200 text-center">
            No borrow requests submitted yet.
          </p>
        ) : (
          <div className="space-y-3">
            {borrowRequests.map((req) => (
              <div key={req.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <Link to={`/books/${req.bookId}`} className="font-serif font-semibold text-sm text-slate-900 hover:text-sky-700">
                    {req.book?.title || `Book #${req.bookId}`}
                  </Link>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Requested: {new Date(req.requestedAt).toLocaleDateString()}
                    {req.dueDate && ` • Due: ${new Date(req.dueDate).toLocaleDateString()}`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {req.fineAmount > 0 && (
                    <span className="text-xs font-mono font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-200">
                      Fine: ${req.fineAmount.toFixed(2)}
                    </span>
                  )}
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${BORROW_STATUS_STYLES[req.status] || 'bg-slate-100 text-slate-700'}`}>
                    {req.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Space Bookings History */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl font-bold text-slate-900">
            My Space Bookings
          </h2>
          <Link to="/spaces" className="text-xs font-semibold text-sky-700 hover:text-sky-800">
            + New Booking
          </Link>
        </div>

        {loadingActivity ? (
          <div className="h-16 rounded-xl bg-slate-100 animate-shimmer" />
        ) : bookings.length === 0 ? (
          <p className="text-sm text-slate-500 bg-slate-50 p-6 rounded-xl border border-slate-200 text-center">
            No study space reservations found.
          </p>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-sm text-slate-900">
                    {b.space?.name || `Space #${b.spaceId}`}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {new Date(b.startTime).toLocaleDateString()} •{' '}
                    {new Date(b.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} –{' '}
                    {new Date(b.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 self-start sm:self-center">
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Saved Reading List Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-serif text-xl font-bold text-slate-900">
              Your Saved Reading List
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Books you have saved for upcoming borrowing or research
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {readingList.length} items
          </span>
        </div>

        {readingList.length === 0 ? (
          <div className="text-center py-10 bg-slate-50 rounded-xl border border-slate-200 text-slate-500 text-sm">
            <div className="text-3xl mb-2">📖</div>
            <p className="font-medium">You haven't saved any books yet.</p>
            <Link to="/" className="inline-block mt-3 text-xs font-semibold text-sky-700 hover:text-sky-800">
              Explore the Book Catalog →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {readingList.map((book) => (
              <div key={book.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/books/${book.id}`}
                    className="font-serif font-semibold text-sm text-slate-900 hover:text-sky-700 transition-colors line-clamp-1 block"
                  >
                    {book.title}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">by {book.author}</p>
                  {book.genre?.name && (
                    <span className="inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-100 text-sky-700">
                      {book.genre.name}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => removeBook(book.id)}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors cursor-pointer shrink-0"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
