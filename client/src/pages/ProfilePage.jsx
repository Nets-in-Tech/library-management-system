import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { readingList, removeBook } = useReadingList();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6" aria-label="Breadcrumbs">
        <Link to="/" className="hover:text-sky-700 transition-colors">Catalog</Link>
        <span className="text-slate-400">/</span>
        <span className="text-slate-800 font-medium">Patron Profile</span>
      </nav>

      {/* Profile Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm mb-8">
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
              Membership
            </span>
            <span className="text-sm font-semibold text-slate-800">
              Active Member
            </span>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Account Role
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {user?.role === 'LIBRARIAN' ? 'Staff Librarian' : 'Library Patron'}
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
