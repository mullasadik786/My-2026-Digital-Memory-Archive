import React from 'react';
import { ArrowUpRight, Award, Cloud, Cpu, ExternalLink, FileText, Shield, Sparkles } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';

function renderIcon(name: string) {
  switch (name) {
    case 'cloud':
      return <Cloud className="w-5 h-5" />;
    case 'sparkles':
      return <Sparkles className="w-5 h-5" />;
    case 'cpu':
      return <Cpu className="w-5 h-5" />;
    case 'shield':
      return <Shield className="w-5 h-5" />;
    default:
      return <Award className="w-5 h-5" />;
  }
}

export const AchievementsPage: React.FC = () => {
  const { achievements } = useArchive();

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 space-y-12">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Verified Record · 2026
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white">
          My 2026 Achievements
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Every program, recognition, and deployed project recorded here reflects verified 2026 participation and shipped work. No fabricated awards or unverified certificates are listed.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {achievements.map((item) => (
          <article
            key={item.id}
            className="archive-surface rounded-2xl p-7 flex flex-col justify-between gap-6"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="w-11 h-11 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  {renderIcon(item.iconName)}
                </div>
                {item.metricValue && (
                  <div className="text-right">
                    <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                      {item.metricValue}
                    </p>
                    {item.metricLabel && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.metricLabel}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.organization} · {item.period}
                  {item.projectTitle ? ` · Project: ${item.projectTitle}` : ''}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h2>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.description}
              </p>

              {item.highlights.length > 0 && (
                <ul className="space-y-2 pt-2 text-sm text-slate-600 dark:text-slate-300">
                  {item.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-slate-200/80 dark:border-white/[0.08] text-sm font-medium">
              {item.liveUrl && (
                <a
                  href={item.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  Live Demo
                </a>
              )}
              {item.githubUrl && (
                <a
                  href={item.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  GitHub
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {item.evidenceUrl && (
                <a
                  href={item.evidenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  <FileText className="w-4 h-4" />
                  Evidence Pack
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
