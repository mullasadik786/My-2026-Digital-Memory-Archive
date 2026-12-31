import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, FileText, Github } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ArchiveImage } from '../components/ArchiveImage';
import type { ProjectCategory, ProjectItem } from '../types/archive';

interface ProjectsPageProps {
  onOpenProject: (project: ProjectItem) => void;
}

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'AI & Gemini',
  'Security & Codex',
  'Sustainability',
  'Future Experiments',
  'Cloud & Web',
];

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onOpenProject }) => {
  const { projects } = useArchive();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Portfolio · {projects.length} Entries
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white">
          My Project Portfolio
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          From live Gemini and Codex deployments to sustainability research and upcoming AI experiments. Select any project for full details, highlights, and links.
        </p>
      </div>

      {/* Interactive segmented filter bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-white/[0.05] w-fit">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="archive-surface rounded-2xl p-12 text-center text-sm text-slate-500 dark:text-slate-400">
          No projects are currently listed under {selectedCategory}. Add new projects anytime from the Admin Dashboard.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="archive-surface rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onOpenProject(project)}
                  className="block w-full aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-900 cursor-pointer"
                >
                  <ArchiveImage
                    src={project.imageUrl}
                    alt={project.title}
                    fallbackTitle={project.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </button>
                <div className="p-6 space-y-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {project.category} · {project.status}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenProject(project)}
                    className="text-left font-display text-2xl font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {project.title}
                  </button>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {project.summary}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                    {project.techStack.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-sm font-medium">
                <div className="flex flex-wrap items-center gap-4">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      <Github className="w-4 h-4" />
                      GitHub
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Live Demo
                    </a>
                  )}
                  {project.evidenceUrl && (
                    <a
                      href={project.evidenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      <FileText className="w-4 h-4" />
                      Evidence
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenProject(project)}
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                >
                  Details
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
