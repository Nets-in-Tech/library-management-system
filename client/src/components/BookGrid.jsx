import React, { useState, useEffect, useMemo } from 'react';
import BookCard from './BookCard';

export default function BookGrid({ genreId, search, sortBy = 'default', onResetFilters }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  useEffect(() => {
    let isCancelled = false;

    async function fetchBooks() {
      setLoading(true);
      setError(null);

      try {
        const queryParams = new URLSearchParams();
        if (genreId) {
          queryParams.set('genreId', genreId);
        }
        if (search && search.trim()) {
          queryParams.set('search', search.trim());
        }
        queryParams.set('limit', '50');

        const queryString = queryParams.toString();
        const endpoint = `${apiUrl}/books${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(endpoint);
        if (!response.ok) {
          throw new Error(`Failed to fetch books: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const bookList = Array.isArray(data) ? data : (data.data || []);

        if (!isCancelled) {
          setBooks(bookList);
          setLoading(false);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message || 'Unable to load books. Please check your backend connection.');
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => {
      isCancelled = true;
    };
  }, [genreId, search, apiUrl]);

  // Stretch Task: Sorting by title, author, or publication year
  const sortedBooks = useMemo(() => {
    if (!books || books.length === 0) return [];
    const list = [...books];

    switch (sortBy) {
      case 'title-asc':
        return list.sort((a, b) => a.title.localeCompare(b.title));
      case 'title-desc':
        return list.sort((a, b) => b.title.localeCompare(a.title));
      case 'author-asc':
        return list.sort((a, b) => a.author.localeCompare(b.author));
      case 'author-desc':
        return list.sort((a, b) => b.author.localeCompare(a.author));
      case 'year-desc':
        return list.sort((a, b) => (b.publishedYear || 0) - (a.publishedYear || 0));
      default:
        return list;
    }
  }, [books, sortBy]);

  // Stretch Task: Skeleton Loading State UI with Shimmer Animation
  if (loading) {
    return (
      <div className="w-full" aria-busy="true" aria-live="polite">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col">
              <div className="h-36 bg-slate-200 animate-shimmer" />
              <div className="p-4 sm:p-5 flex flex-col space-y-3">
                <div className="w-16 h-4 rounded bg-slate-200 animate-shimmer" />
                <div className="w-4/5 h-5 rounded bg-slate-200 animate-shimmer" />
                <div className="w-3/5 h-5 rounded bg-slate-200 animate-shimmer" />
                <div className="w-1/2 h-4 rounded bg-slate-200 animate-shimmer pt-1" />
                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                  <div className="w-24 h-4 rounded bg-slate-200 animate-shimmer" />
                  <div className="w-12 h-4 rounded bg-slate-200 animate-shimmer" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error State Panel
  if (error) {
    return (
      <div className="bg-white border border-red-200 rounded-2xl p-10 text-center max-w-lg mx-auto my-8 shadow-sm" role="alert">
        <div className="text-4xl mb-3">⚠️</div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Unable to Load Catalog</h3>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">{error}</p>
        <button
          type="button"
          className="inline-flex items-center justify-center px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 rounded-lg text-sm font-semibold transition-all"
          onClick={() => {
            setError(null);
            setLoading(true);
          }}
        >
          Try Again
        </button>
      </div>
    );
  }

  // Empty State Panel
  if (sortedBooks.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-lg mx-auto my-8 shadow-sm">
        <div className="text-4xl mb-3">🔍</div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">No Books Found</h3>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">
          We couldn't find any books matching your current filters
          {search ? ` for "${search}"` : ''}.
        </p>
        {onResetFilters && (
          <button
            type="button"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-slate-900 text-white hover:bg-slate-800 rounded-lg text-sm font-semibold transition-all shadow-sm"
            onClick={onResetFilters}
          >
            Clear All Filters
          </button>
        )}
      </div>
    );
  }

  // Render Grid of BookCards
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4 px-1 text-sm text-slate-500">
        <span>
          Showing <strong className="font-semibold text-slate-800">{sortedBooks.length}</strong> {sortedBooks.length === 1 ? 'book' : 'books'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {sortedBooks.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
}
