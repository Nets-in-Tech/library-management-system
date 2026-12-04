import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { useAuth } from '../context/AuthContext';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [requestLoading, setRequestLoading] = useState(false);
  const [reserveSuccess, setReserveSuccess] = useState(false);
  const [reserveError, setReserveError] = useState(null);

  const { isInReadingList, addBook, removeBook } = useReadingList();
  const { token } = useAuth();

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  useEffect(() => {
    let isCancelled = false;

    async function fetchBookDetail() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`${apiUrl}/books/${id}`);
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(`Book with ID "${id}" was not found in our catalog.`);
          }
          throw new Error(`Failed to retrieve book details (${response.status})`);
        }

        const data = await response.json();
        if (!isCancelled) {
          setBook(data);
          setLoading(false);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Error loading book information.');
          setLoading(false);
        }
      }
    }

    if (id) {
      fetchBookDetail();
    }

    return () => {
      isCancelled = true;
    };
  }, [id, apiUrl]);

  const handleBorrowRequest = async () => {
    if (!book) return;
    setRequestLoading(true);
    setReserveError(null);

    try {
      const response = await fetch(`${apiUrl}/borrow-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookId: book.id }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Could not submit borrow request.');
      }

      setReserveSuccess(true);
    } catch (err) {
      setReserveError(err.message || 'Error submitting borrow request.');
    } finally {
      setRequestLoading(false);
    }
  };

  // Loading Skeleton State
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8" aria-busy="true" aria-live="polite">
        <div className="w-48 h-5 rounded bg-slate-200 animate-shimmer mb-6" />
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-4 h-80 rounded-xl bg-slate-200 animate-shimmer" />
            <div className="md:col-span-8 space-y-4">
              <div className="w-20 h-5 rounded bg-slate-200 animate-shimmer" />
              <div className="w-3/4 h-8 rounded bg-slate-200 animate-shimmer" />
              <div className="w-1/3 h-5 rounded bg-slate-200 animate-shimmer" />
              <div className="w-full h-32 rounded-xl bg-slate-200 animate-shimmer mt-6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error || !book) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white border border-red-200 rounded-2xl p-10 text-center max-w-lg mx-auto shadow-sm" role="alert">
          <div className="text-4xl mb-3">📖</div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Book Not Found</h2>
          <p className="text-sm text-slate-500 mb-6">{error || 'The requested catalog item could not be retrieved.'}</p>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            ← Return to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const genreName = book.genre?.name || 'General';
  const totalCopies = book.totalCopies ?? 1;
  const reviews = book.reviews || [];
  const isSaved = isInReadingList(book.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* Navigation Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6" aria-label="Breadcrumbs">
        <Link to="/" className="hover:text-sky-700 transition-colors">Catalog</Link>
        <span className="text-slate-400">/</span>
        <span className="text-slate-800 font-medium truncate max-w-xs">{book.title}</span>
      </nav>

      {/* Main Book Detail Card */}
      <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Column: Visual Cover & Inventory Box */}
          <div className="md:col-span-4 flex flex-col gap-6">
            <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 text-white p-6 rounded-xl shadow-md min-h-[300px] flex flex-col justify-between" aria-hidden="true">
              <div className="absolute top-0 bottom-0 left-3 w-1 bg-white/20" />
              <div className="pl-3 flex flex-col h-full justify-between">
                <span className="text-xs font-semibold tracking-wider uppercase text-slate-300">
                  {genreName}
                </span>
                <div className="text-4xl my-4 opacity-90">📖</div>
                <div>
                  <h3 className="font-serif font-bold text-xl text-white leading-snug mb-1">
                    {book.title}
                  </h3>
                  <span className="text-xs text-slate-300">
                    {book.author}
                  </span>
                </div>
              </div>
            </div>

            {/* Inventory Status & Borrow / Reading List Action */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Available in Catalog
                </span>
                <span className="text-xs font-bold px-2 py-0.5 bg-white border border-slate-200 rounded text-slate-700">
                  {totalCopies} {totalCopies === 1 ? 'copy' : 'copies'}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed mb-4">
                Copies are available on shelf for checkout. Patrons can submit a borrow request for librarian approval.
              </p>

              {reserveError && (
                <div className="mb-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5" role="alert">
                  {reserveError}
                </div>
              )}

              <div className="flex flex-col gap-2">
                {reserveSuccess ? (
                  <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5 text-center">
                    ✓ Borrow request submitted! Check your profile for approval status.
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={requestLoading}
                    className="w-full py-2.5 px-4 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
                    onClick={handleBorrowRequest}
                  >
                    {requestLoading ? 'Submitting Request...' : 'Request / Borrow Book'}
                  </button>
                )}

                {/* Reading List Action Button */}
                <button
                  type="button"
                  className={`w-full py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors border cursor-pointer ${
                    isSaved
                      ? 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                  onClick={() => (isSaved ? removeBook(book.id) : addBook(book))}
                >
                  {isSaved ? '✓ Saved in Reading List' : '＋ Add to Reading List'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Book Details & Reviews */}
          <div className="md:col-span-8 flex flex-col gap-6">
            <div className="border-b border-slate-100 pb-5">
              <div className="flex gap-2 mb-3 flex-wrap">
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-100">
                  {genreName}
                </span>
                {book.publishedYear && (
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded bg-slate-100 text-slate-600">
                    Published in {book.publishedYear}
                  </span>
                )}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight mb-1">
                {book.title}
              </h1>
              <p className="text-base text-slate-600">
                Written by <strong className="font-semibold text-slate-800">{book.author}</strong>
              </p>
            </div>

            {/* Catalog Details Table */}
            <section aria-labelledby="metadata-heading">
              <h2 id="metadata-heading" className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
                Catalog Specifications
              </h2>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-5">
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">ISBN</dt>
                  <dd className="font-mono text-xs font-semibold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 inline-block">
                    {book.isbn || 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Genre</dt>
                  <dd className="text-sm font-semibold text-slate-800">{genreName}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Published</dt>
                  <dd className="text-sm font-semibold text-slate-800">{book.publishedYear || 'Unknown'}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">Total Copies</dt>
                  <dd className="text-sm font-semibold text-slate-800">{totalCopies}</dd>
                </div>
              </dl>
            </section>

            {/* Genre Overview */}
            {book.genre?.description && (
              <section className="bg-slate-50 border-l-4 border-sky-600 rounded-r-xl p-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  About the Genre: {genreName}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {book.genre.description}
                </p>
              </section>
            )}

            {/* Patron Reviews Section */}
            <section aria-labelledby="reviews-heading" className="pt-2">
              <h2 id="reviews-heading" className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
                Patron Reviews ({reviews.length})
              </h2>

              {reviews.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 text-sm text-slate-500 text-center">
                  No patron reviews have been submitted for this book yet.
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-amber-500 text-sm tracking-widest" aria-label={`Rating: ${rev.rating} out of 5 stars`}>
                          {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                        </span>
                        <span className="text-xs font-bold text-slate-600">{rev.rating}/5</span>
                        {rev.createdAt && (
                          <span className="text-xs text-slate-400 ml-auto">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      {rev.comment && (
                        <p className="text-sm text-slate-700 italic">
                          "{rev.comment}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Back Button */}
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors"
              >
                ← Back to Catalog
              </Link>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
