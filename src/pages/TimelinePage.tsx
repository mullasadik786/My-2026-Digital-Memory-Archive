import React from 'react';
import { motion } from 'framer-motion';
import { useArchive } from '../context/ArchiveContext';
import { ArchiveImage } from '../components/ArchiveImage';

export const TimelinePage: React.FC = () => {
  const { timeline } = useArchive();

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Chronological View · 2026
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Interactive 2026 Timeline
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Grouped by verified quarters rather than fabricated dates, capturing the progression from cloud exploration to deployed AI builds.
        </p>
      </div>

      <div className="relative pl-6 sm:pl-10">
        {/* Vertical track line */}
        <div className="absolute left-[9px] sm:left-[15px] top-2 bottom-2 w-px bg-slate-200 dark:bg-white/15" />

        <div className="space-y-10">
          {timeline.map((chapter, idx) => (
            <motion.article
              key={chapter.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              {/* Node marker */}
              <div className="absolute -left-[21px] sm:-left-[31px] top-7 w-3 h-3 rounded-full bg-blue-600 dark:bg-blue-400 ring-4 ring-[#F6F8FC] dark:ring-[#060A14]" />

              <div className="archive-surface rounded-2xl overflow-hidden">
                {chapter.imageUrl && (
                  <div className="aspect-[21/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                    <ArchiveImage
                      src={chapter.imageUrl}
                      alt={chapter.title}
                      fallbackTitle={chapter.period}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6 sm:p-8 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      0{idx + 1}. {chapter.period}
                    </p>
                    {chapter.badges.length > 0 && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {chapter.badges.join(' · ')}
                      </p>
                    )}
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
                    {chapter.title}
                  </h2>
                  <p className="text-base text-slate-700 dark:text-slate-200">
                    {chapter.summary}
                  </p>
                  {chapter.notes && (
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {chapter.notes}
                    </p>
                  )}

                  {chapter.highlights.length > 0 && (
                    <ul className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] space-y-2 text-sm text-slate-600 dark:text-slate-300">
                      {chapter.highlights.map((h, hIdx) => (
                        <li key={hIdx} className="flex items-start gap-2.5">
                          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  );
};
