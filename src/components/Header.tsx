import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { NavRoute } from '../types/archive';

interface HeaderProps {
  currentRoute: NavRoute;
  onNavigate: (route: NavRoute) => void;
  ownerName: string;
}

const PRIMARY_LINKS: Array<{ route: NavRoute; label: string }> = [
  { route: 'overview', label: 'Overview' },
  { route: 'achievements', label: 'Achievements' },
  { route: 'projects', label: 'Projects' },
  { route: 'timeline', label: 'Timeline' },
  { route: 'vision', label: '2027 Vision' },
];

const MOBILE_EXTRA_LINKS: Array<{ route: NavRoute; label: string }> = [
  { route: 'vault', label: 'Memory Vault' },
  { route: 'technologies', label: 'Technology' },
  { route: 'share', label: 'Share Archive' },
  { route: 'contact', label: 'Contact' },
];

export const Header: React.FC<HeaderProps> = ({ currentRoute, onNavigate, ownerName }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (route: NavRoute) => {
    onNavigate(route);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/80 dark:bg-[#060A14]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('overview')}
          className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
        >
          {ownerName}
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {PRIMARY_LINKS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-blue-600 dark:bg-blue-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button (plus mobile menu trigger on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('admin')}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Admin
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-200 cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#080D1B] px-5 py-4 space-y-1">
          {[...PRIMARY_LINKS, ...MOBILE_EXTRA_LINKS].map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.05]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => handleNav('admin')}
              className="w-full py-2.5 rounded-lg bg-slate-900 text-white dark:bg-blue-600 text-sm font-semibold cursor-pointer"
            >
              Admin Dashboard
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
