import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ArchiveImage } from '../components/ArchiveImage';
import { MONTHS_LIST, type MemoryCategory, type MemoryItem, type NavRoute } from '../types/archive';

interface VaultPageProps {
  onNavigate: (route: NavRoute) => void;
}

const CATEGORIES: Array<'All' | MemoryCategory> = [
  'All',
  'Photograph',
  'Certificate',
  'Screenshot',
  'Moment',
  'Milestone',
];

export const VaultPage: React.FC<VaultPageProps> = ({ onNavigate }) => {
  const { memories, isAdmin } = useArchive();
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState<'All' | MemoryCategory>('All');
  const [monthFilter, setMonthFilter] = useState<string>('All');
  const [selected, setSelected] = useState<MemoryItem | null>(null);

  const availableMonths = useMemo(() => {
    const set = new Set<string>(memories.map((m) => m.month));
    return ['All', ...MONTHS_LIST.filter((m) => set.has(m))];
  }, [memories]);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return memories.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (monthFilter !== 'All' && m.month !== monthFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q)) ||
        m.month.toLowerCase().includes(q)
      );
    });
  }, [memories, searchText, category, monthFilter]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Memory Vault · {memories.length} Saved Items
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Digital Memory Vault
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Photographs, certificates, screenshots, and personal reflections from 2026 organized by category and month.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('admin')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-sm font-medium hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors whitespace-nowrap w-fit cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {isAdmin ? 'Upload Memory' : 'Manage Vault'}
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-white/[0.05] w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                category === cat
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search memories..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1322] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            aria-label="Filter memories by month"
            className="px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0D1322] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {m === 'All' ? 'All Months' : m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Gallery */}
      {filtered.length === 0 ? (
        <div className="archive-surface rounded-2xl p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          No memories match your current search or filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((mem) => (
            <button
              key={mem.id}
              type="button"
              onClick={() => setSelected(mem)}
              className="group archive-surface rounded-2xl overflow-hidden text-left transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                <ArchiveImage
                  src={mem.imageUrl}
                  alt={mem.title}
                  fallbackTitle={mem.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {mem.category} · {mem.month}
                  </p>
                  <h2 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {mem.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {mem.description}
                  </p>
                </div>
                {mem.tags.length > 0 && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {mem.tags.join(' · ')}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lightbox preview */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-slate-950">
              <ArchiveImage
                src={selected.imageUrl}
                alt={selected.title}
                fallbackTitle={selected.title}
                className="w-full max-h-[60vh] object-contain mx-auto"
              />
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-3">
              <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                {selected.category} · {selected.month} · {selected.year}
              </p>
              <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                {selected.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {selected.description}
              </p>
              {selected.notes && (
                <p className="pt-3 border-t border-slate-200 dark:border-white/[0.08] text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {selected.notes}
                </p>
              )}
              {selected.tags.length > 0 && (
                <p className="pt-2 text-xs text-slate-500 dark:text-slate-400">
                  {selected.tags.join(' · ')}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
