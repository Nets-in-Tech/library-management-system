import React, { useState, useEffect } from 'react';

export default function SearchBar({ onSearch, placeholder = 'Search by title or author...' }) {
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Debounce search input with setTimeout and cleanup
    const timer = setTimeout(() => {
      onSearch(searchTerm);
    }, 350);

    return () => {
      clearTimeout(timer);
    };
  }, [searchTerm, onSearch]);

  const handleClear = () => {
    setSearchTerm('');
  };

  return (
    <div className="relative flex-1 min-w-[260px] flex items-center">
      <span className="absolute left-3.5 text-slate-400 pointer-events-none flex items-center" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </span>

      <input
        type="text"
        className="w-full h-11 pl-10 pr-10 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder-slate-400 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 focus:bg-white transition-all"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder={placeholder}
        aria-label="Search catalog by title or author"
      />

      {searchTerm && (
        <button
          type="button"
          className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 text-xs rounded-full transition-colors"
          onClick={handleClear}
          aria-label="Clear search query"
          title="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}
