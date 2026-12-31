import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import type { NavRoute } from '../types/archive';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: NavRoute) => void;
  onOpenProject: (id: string) => void;
}

interface SearchResult {
  id: string;
  section: string;
  title: string;
  subtitle: string;
  route: NavRoute;
  projectId?: string;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onNavigate,
  onOpenProject,
}) => {
  const { achievements, projects, timeline, memories, technologies, goals } = useArchive();
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQueryText('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const allItems = useMemo<SearchResult[]>(() => {
    const items: SearchResult[] = [];
    achievements.forEach((a) =>
      items.push({
        id: `ach-${a.id}`,
        section: 'Achievement',
        title: a.title,
        subtitle: `${a.organization} · ${a.description}`,
        route: 'achievements',
      })
    );
    projects.forEach((p) =>
      items.push({
        id: `proj-${p.id}`,
        section: 'Project',
        title: p.title,
        subtitle: `${p.category} · ${p.summary}`,
        route: 'projects',
        projectId: p.id,
      })
    );
    timeline.forEach((t) =>
      items.push({
        id: `tl-${t.id}`,
        section: 'Timeline',
        title: `${t.period} — ${t.title}`,
        subtitle: t.summary,
        route: 'timeline',
      })
    );
    memories.forEach((m) =>
      items.push({
        id: `mem-${m.id}`,
        section: 'Memory Vault',
        title: m.title,
        subtitle: `${m.category} · ${m.month}`,
        route: 'vault',
      })
    );
    technologies.forEach((t) =>
      items.push({
        id: `tech-${t.id}`,
        section: 'Technology',
        title: t.name,
        subtitle: `${t.category} · ${t.note}`,
        route: 'technologies',
      })
    );
    goals.forEach((g) =>
      items.push({
        id: `goal-${g.id}`,
        section: '2027 Goal',
        title: g.title,
        subtitle: `${g.category} · ${g.progress}% progress`,
        route: 'vision',
      })
    );
    return items;
  }, [achievements, projects, timeline, memories, technologies, goals]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.section.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [allItems, queryText]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global archive search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 dark:border-white/[0.08]">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search projects, achievements, timeline, memories, skills, or 2027 goals..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              No archive entries match "{queryText}".
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-white/[0.05]">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(item.route);
                      if (item.projectId) onOpenProject(item.projectId);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-4 px-4 py-3 text-left rounded-lg hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                        {item.section}
                      </p>
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
