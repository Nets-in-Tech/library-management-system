import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Sticky Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group transition-opacity hover:opacity-90">
            <span className="text-2xl leading-none" aria-hidden="true">📚</span>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-xl text-slate-900 tracking-tight leading-tight group-hover:text-sky-700 transition-colors">
                Athenaeum
              </span>
              <span className="text-[11px] font-semibold text-slate-400 tracking-wider uppercase">
                Library Catalog
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-4">
            <Link to="/" className="text-sm font-semibold text-sky-700 hover:text-sky-800 transition-colors">
              Catalog
            </Link>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              Patron Access
            </span>
          </nav>
        </div>
      </header>

      {/* Main Routed Content Area */}
      <main className="flex-1 pb-16">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
        </Routes>
      </main>

      {/* Site Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs sm:text-sm text-slate-500">
          © {new Date().getFullYear()} Athenaeum Library Management System. Designed for readers & researchers.
        </div>
      </footer>
    </div>
  );
}
