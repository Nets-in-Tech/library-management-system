import React, { useState, useEffect } from 'react';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  // Shared filter, search and sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenreId, setSelectedGenreId] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [genres, setGenres] = useState([]);
  const [loadingGenres, setLoadingGenres] = useState(true);

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  // Fetch available genres from backend
  useEffect(() => {
    let isCancelled = false;

    async function fetchGenres() {
      try {
        const response = await fetch(`${apiUrl}/genres`);
        if (response.ok) {
          const data = await response.json();
          if (!isCancelled) {
            setGenres(Array.isArray(data) ? data : []);
          }
        }
      } catch (err) {
        console.warn('Could not load genres list:', err);
      } finally {
        if (!isCancelled) {
          setLoadingGenres(false);
        }
      }
    }

    fetchGenres();

    return () => {
      isCancelled = true;
    };
  }, [apiUrl]);

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleGenreSelect = (genreId) => {
    setSelectedGenreId((prev) => (prev === genreId ? '' : genreId));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedGenreId('');
    setSortBy('default');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* Catalog Intro Hero */}
      <section className="mb-8" aria-labelledby="catalog-heading">
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-sky-600 mb-2">
          Public Book Catalog
        </span>
        <h1 id="catalog-heading" className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-3">
          Curated Library Collection
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
          Browse our catalog of literature, scientific research, and technological guides. 
          Check live copy availability or filter by category and author.
        </p>
      </section>

      {/* Search, Genre Filter & Sort Toolbar */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 mb-8 shadow-sm flex flex-col gap-5" aria-label="Catalog search and filters">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Debounced Search Bar */}
          <SearchBar
            onSearch={handleSearch}
            placeholder="Search catalog by title, author..."
          />

          {/* Stretch Task: Sort Control */}
          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-bold text-slate-500 uppercase tracking-wide whitespace-nowrap">
              Sort by:
            </label>
            <select
              id="sort-select"
              className="h-11 px-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all cursor-pointer"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort books catalog"
            >
              <option value="default">Default Order</option>
              <option value="title-asc">Title: A to Z</option>
              <option value="title-desc">Title: Z to A</option>
              <option value="author-asc">Author: A to Z</option>
              <option value="author-desc">Author: Z to A</option>
              <option value="year-desc">Publication Year (Newest)</option>
            </select>
          </div>
        </div>

        {/* Working Genre Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-slate-100" role="group" aria-label="Filter by genre">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
            Genre:
          </span>
          <div className="flex flex-wrap gap-2 items-center">
            <button
              type="button"
              className={`text-xs px-3.5 py-1.5 rounded-full border transition-all duration-150 inline-flex items-center gap-1.5 cursor-pointer ${
                selectedGenreId === ''
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm font-semibold'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300 font-medium'
              }`}
              onClick={() => setSelectedGenreId('')}
              aria-pressed={selectedGenreId === ''}
            >
              All Genres
            </button>

            {loadingGenres ? (
              <span className="text-xs text-slate-400">Loading categories...</span>
            ) : (
              genres.map((g) => {
                const isActive = String(selectedGenreId) === String(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`text-xs px-3.5 py-1.5 rounded-full border transition-all duration-150 inline-flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm font-semibold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300 font-medium'
                    }`}
                    onClick={() => handleGenreSelect(String(g.id))}
                    aria-pressed={isActive}
                  >
                    {g.name}
                    {g._count?.books !== undefined && (
                      <span className="text-[11px] opacity-75">({g._count.books})</span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Book Grid Component with Shared State */}
      <BookGrid
        genreId={selectedGenreId}
        search={searchQuery}
        sortBy={sortBy}
        onResetFilters={handleResetFilters}
      />
    </div>
  );
}
