import React from 'react';
import { ArrowUpRight, Download, Moon, Share2, Sun } from 'lucide-react';
import type { NavRoute } from '../types/archive';

interface FooterProps {
  ownerName: string;
  tagline: string;
  githubUrl: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (route: NavRoute) => void;
  onExportPdf: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  ownerName,
  tagline,
  githubUrl,
  theme,
  onToggleTheme,
  onNavigate,
  onExportPdf,
}) => {
  return (
    <footer className="mt-24 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/50 dark:bg-[#050810]/60">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5 space-y-3">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              {ownerName}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              {tagline}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-sm">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 font-medium transition-colors"
              >
                GitHub
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={onExportPdf}
                className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 font-medium transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => onNavigate('share')}
                className="inline-flex items-center gap-1.5 text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 font-medium transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share Archive
              </button>
            </div>
          </div>

          <div className="md:col-span-4 grid grid-cols-2 gap-6 text-sm">
            <div className="space-y-2.5">
              <p className="font-semibold text-slate-900 dark:text-slate-100">Archive</p>
              <div className="flex flex-col items-start gap-2 text-slate-600 dark:text-slate-400">
                <button type="button" onClick={() => onNavigate('overview')} className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                  Overview
                </button>
                <button type="button" onClick={() => onNavigate('achievements')} className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                  Achievements
                </button>
                <button type="button" onClick={() => onNavigate('projects')} className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                  Projects
                </button>
                <button type="button" onClick={() => onNavigate('timeline')} className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                  2026 Timeline
                </button>
              </div>
            </div>
            <div className="space-y-2.5">
              <p className="font-semibold text-slate-900 dark:text-slate-100">Explore</p>
              <div className="flex flex-col items-start gap-2 text-slate-600 dark:text-slate-400">
                <button type="button" onClick={() => onNavigate('vault')} className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                  Memory Vault
                </button>
                <button type="button" onClick={() => onNavigate('technologies')} className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                  Technology Journey
                </button>
                <button type="button" onClick={() => onNavigate('vision')} className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                  2027 Vision Board
                </button>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer">
                  Contact
                </button>
              </div>
            </div>
          </div>

          <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-4">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors whitespace-nowrap cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            </button>
            <p className="text-xs text-slate-500 dark:text-slate-500 md:text-right">
              My 2026 – Digital Memory Archive · {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
