import React, { useEffect } from 'react';
import { ArrowUpRight, ExternalLink, FileText, Github, X } from 'lucide-react';
import { ArchiveImage } from './ArchiveImage';
import type { ProjectItem } from '../types/archive';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && project) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-white/10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
          <ArchiveImage
            src={project.imageUrl}
            alt={project.title}
            fallbackTitle={project.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-5 left-6 right-6">
            <p className="text-xs text-blue-200 font-medium">
              {project.category} · {project.status}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-white">
              {project.title}
            </h2>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {project.description}
          </p>

          {project.highlights.length > 0 && (
            <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-white/[0.08]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Key Highlights
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {project.highlights.map((h, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.techStack.length > 0 && (
            <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-white/[0.08]">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Technologies
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {project.techStack.join(' · ')}
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Live Demo
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-white/[0.06] text-sm font-medium transition-colors"
              >
                <Github className="w-4 h-4" />
                GitHub Repository
              </a>
            )}
            {project.evidenceUrl && (
              <a
                href={project.evidenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-white/[0.06] text-sm font-medium transition-colors"
              >
                <FileText className="w-4 h-4" />
                Evidence Pack
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
