import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { readingList, clearList, removeBook } = useReadingList();
  const auth = useAuth ? useAuth() : null;
  const user = auth?.user;
  const token = auth?.token;
  const isAuthenticated = auth?.isAuthenticated;
  const logout = auth?.logout;

  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [submittingBorrow, setSubmittingBorrow] = useState(false);
  const [borrowFeedback, setBorrowFeedback] = useState(null);
  const [borrowError, setBorrowError] = useState(null);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  const handleBorrowReadingList = async () => {
    if (!isAuthenticated) {
      setIsOpen(false);
      navigate('/login');
      return;
    }

    setSubmittingBorrow(true);
    setBorrowError(null);
    setBorrowFeedback(null);

    try {
      const response = await fetch(`${apiUrl}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bookIds: readingList.map((book) => book.id),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Could not submit borrow requests.');
      }

      clearList();
      setBorrowFeedback(
        `Submitted borrow request for ${data.count || readingList.length} book(s)!`
      );
    } catch (err) {
      setBorrowError(err.message || 'Error submitting borrow request.');
    } finally {
      setSubmittingBorrow(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group transition-opacity hover:opacity-90">
            <span className="text-2xl leading-none" aria-hidden="true">📚</span>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-xl text-slate-900 tracking-tight leading-tight group-hover:text-sky-700 transition-colors">
                Athenaeum
              </span>
              <span className="text-[11px] font-semibold text-slate-400 tracking-wider uppercase">
                Library System
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="flex items-center gap-3 sm:gap-4">
            <Link to="/" className="text-sm font-semibold text-slate-600 hover:text-sky-700 transition-colors">
              Catalog
            </Link>

            <Link to="/spaces" className="text-sm font-semibold text-slate-600 hover:text-sky-700 transition-colors">
              Book a Space
            </Link>

            {isAuthenticated && user?.role === 'LIBRARIAN' && (
              <div className="hidden md:flex items-center gap-3 pl-2 border-l border-slate-200">
                <Link
                  to="/admin/borrow-requests"
                  className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md hover:bg-amber-100 transition-colors"
                >
                  Admin: Borrows
                </Link>
                <Link
                  to="/admin/bookings"
                  className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md hover:bg-amber-100 transition-colors"
                >
                  Admin: Bookings
                </Link>
              </div>
            )}

            {/* Reading List Badge with Count from ReadingListContext */}
            <button
              type="button"
              onClick={() => {
                setBorrowFeedback(null);
                setBorrowError(null);
                setIsOpen(true);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors cursor-pointer"
              aria-label={`Reading list with ${readingList.length} items`}
            >
              <span>📖 Reading List</span>
              <span className="w-5 h-5 rounded-full bg-sky-600 text-white text-[11px] font-bold flex items-center justify-center">
                {readingList.length}
              </span>
            </button>

            {/* User Auth Section */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
                <Link
                  to="/profile"
                  className="hidden sm:flex flex-col text-right hover:opacity-80 transition-opacity"
                  title="View your profile"
                >
                  <span className="text-xs font-semibold text-slate-800 leading-tight">
                    {user?.name || user?.email}
                  </span>
                  <span className="text-[10px] font-bold text-sky-600 uppercase tracking-wider">
                    {user?.role || 'PATRON'}
                  </span>
                </Link>
                <Link
                  to="/profile"
                  className="text-xs font-semibold px-2.5 py-1 rounded-md text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-xs font-semibold px-2.5 py-1 rounded-md text-slate-600 hover:text-red-600 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
                  title="Sign out"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <Link
                  to="/login"
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>

      {/* Reading List Drawer Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="reading-list-drawer-title" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity" onClick={() => setIsOpen(false)} />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-xl flex flex-col">
              <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 id="reading-list-drawer-title" className="font-serif text-lg font-bold text-slate-900">
                    Saved Reading List
                  </h2>
                  <p className="text-xs text-slate-500">
                    {readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved for later
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  aria-label="Close panel"
                >
                  ✕
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {borrowFeedback && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                    ✓ {borrowFeedback}
                  </div>
                )}
                {borrowError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium" role="alert">
                    {borrowError}
                  </div>
                )}

                {readingList.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <div className="text-4xl mb-3">📖</div>
                    <p className="text-sm font-medium text-slate-600">Your reading list is empty.</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Browse the catalog and save books you want to read.
                    </p>
                  </div>
                ) : (
                  readingList.map((book) => (
                    <div key={book.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/books/${book.id}`}
                          onClick={() => setIsOpen(false)}
                          className="font-serif font-semibold text-sm text-slate-900 hover:text-sky-700 transition-colors line-clamp-1"
                        >
                          {book.title}
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">by {book.author}</p>
                        {book.genre?.name && (
                          <span className="inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-100 text-sky-700">
                            {book.genre.name}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBook(book.id)}
                        className="text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors cursor-pointer"
                        title="Remove from list"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>

              {readingList.length > 0 && (
                <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
                  <button
                    type="button"
                    disabled={submittingBorrow}
                    onClick={handleBorrowReadingList}
                    className="w-full py-2.5 px-4 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer shadow-sm"
                  >
                    {submittingBorrow
                      ? 'Submitting Request...'
                      : isAuthenticated
                        ? `Request Borrow for All (${readingList.length})`
                        : 'Sign In to Submit Borrow Request'}
                  </button>

                  <div className="flex justify-between items-center">
                    <button
                      type="button"
                      onClick={clearList}
                      className="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                    >
                      Clear All
                    </button>
                    <Link
                      to="/"
                      onClick={() => setIsOpen(false)}
                      className="text-xs font-semibold text-sky-700 hover:text-sky-800"
                    >
                      Continue Browsing →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
