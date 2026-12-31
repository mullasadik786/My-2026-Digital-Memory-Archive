import React, { useState } from 'react';
import { useArchive } from '../context/ArchiveContext';
import type { TechCategory } from '../types/archive';

const GROUPS: TechCategory[] = ['Used in Projects', 'Currently Learning', 'Exploring Next'];

const GROUP_DESCRIPTIONS: Record<TechCategory, string> = {
  'Used in Projects': 'Technologies directly applied inside shipped builds, labs, and repositories.',
  'Currently Learning': 'Foundational languages and frameworks I am actively practicing and improving.',
  'Exploring Next': 'Platforms and capabilities central to my 2027 career and learning roadmap.',
};

export const TechnologiesPage: React.FC = () => {
  const { technologies } = useArchive();
  const [filter, setFilter] = useState<'All' | TechCategory>('All');

  const visibleGroups = filter === 'All' ? GROUPS : [filter];

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Technology Map · Honest Learning Stages
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white">
          My Technology Journey
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Organized by actual project usage and current learning focus rather than arbitrary proficiency scores.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-white/[0.05] w-fit">
        {(['All', ...GROUPS] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              filter === tab
                ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-12">
        {visibleGroups.map((group) => {
          const items = technologies.filter((t) => t.category === group);
          return (
            <section key={group} className="space-y-5">
              <div className="border-b border-slate-200 dark:border-white/[0.08] pb-3">
                <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                  {group}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {GROUP_DESCRIPTIONS[group]}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map((tech) => (
                  <div key={tech.id} className="archive-surface rounded-2xl p-6 space-y-2">
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                      {tech.focusArea || tech.category}
                    </p>
                    <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                      {tech.name}
                    </h3>
                    {tech.note && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {tech.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
