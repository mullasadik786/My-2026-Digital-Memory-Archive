import React from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import type { NavRoute } from '../types/archive';

interface NotFoundPageProps {
  onNavigate: (route: NavRoute) => void;
  onOpenSearch: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigate, onOpenSearch }) => {
  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-24 text-center space-y-6">
      <p className="font-mono text-sm text-blue-600 dark:text-blue-400">404</p>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white">
        Page not found in this archive
      </h1>
      <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
        The section you requested isn't cataloged here. Return to the main dashboard or search across the 2026 archive.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('overview')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Overview
        </button>
        <button
          type="button"
          onClick={onOpenSearch}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
        >
          <Search className="w-4 h-4" />
          Search Archive
        </button>
      </div>
    </div>
  );
};
