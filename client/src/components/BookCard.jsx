import React from 'react';
import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  if (!book) return null;

  const genreName = book.genre?.name || 'General';
  const availableCopies = book.totalCopies ?? 1;

  return (
    <article
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:border-slate-300 hover:-translate-y-1 transition-all duration-200 flex flex-col"
      aria-labelledby={`book-title-${book.id}`}
    >
      <Link
        to={`/books/${book.id}`}
        className="flex flex-col h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
        aria-label={`View details for ${book.title} by ${book.author}`}
      >
        {/* Book Cover Banner with spine illusion */}
        <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 text-white p-5 min-h-[140px] flex flex-col justify-between border-b border-slate-700/50" aria-hidden="true">
          <div className="absolute top-0 bottom-0 left-3 w-1 bg-white/10" />
          <div className="pl-2 flex flex-col h-full justify-between">
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-300">
              {genreName}
            </span>
            <div className="text-2xl my-2 opacity-90">📖</div>
            <span className="text-xs text-slate-300 truncate">
              {book.author}
            </span>
          </div>
        </div>

        {/* Book Body */}
        <div className="p-4 sm:p-5 flex flex-col flex-1">
          <div className="flex items-center gap-1.5 mb-2.5 flex-wrap">
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-100">
              {genreName}
            </span>
            {book.publishedYear && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                {book.publishedYear}
              </span>
            )}
          </div>

          <h3
            id={`book-title-${book.id}`}
            className="font-serif text-lg font-semibold text-slate-900 leading-snug line-clamp-2 mb-1 group-hover:text-sky-700 transition-colors"
          >
            {book.title}
          </h3>

          <p className="text-sm text-slate-500 mb-4">
            by {book.author}
          </p>

          <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              {availableCopies} {availableCopies === 1 ? 'copy' : 'copies'}
            </span>
            <span className="font-semibold text-sky-600 group-hover:translate-x-0.5 transition-transform">
              Details →
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
