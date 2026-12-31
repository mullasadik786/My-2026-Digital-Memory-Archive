import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  ExternalLink,
  Github,
  Moon,
  Search,
  Share2,
  Sun,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ARCHIVE_IMAGES } from '../data/seedArchive';
import { ArchiveImage } from '../components/ArchiveImage';
import { AnimatedCounter } from '../components/AnimatedCounter';
import type { NavRoute, ProjectItem } from '../types/archive';

interface OverviewPageProps {
  onNavigate: (route: NavRoute) => void;
  onOpenSearch: () => void;
  onOpenProject: (project: ProjectItem) => void;
  onExportPdf: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  onNavigate,
  onOpenSearch,
  onOpenProject,
  onExportPdf,
}) => {
  const { profile, achievements, projects, timeline, goals, technologies, theme, toggleTheme } =
    useArchive();

  const liveProjectsCount = projects.filter((p) => p.status === 'Live').length;
  const averageGoalProgress =
    goals.length > 0
      ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length)
      : 0;

  return (
    <div className="space-y-24 sm:space-y-28">
      {/* Split-Screen Editorial Hero */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-between space-y-8"
          >
            <div className="space-y-5">
              <p className="text-xs sm:text-sm font-medium tracking-wide text-blue-600 dark:text-blue-400">
                {profile.appTitle} · {profile.name}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-tight leading-[1.06] text-slate-900 dark:text-slate-50">
                {profile.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {profile.heroSubtitle}
              </p>
              <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 leading-relaxed max-w-xl">
                {profile.intro}
              </p>
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Explore Projects
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('vault')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 dark:border-white/15 bg-white/70 dark:bg-white/[0.04] text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-white/[0.08] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
                >
                  Memory Vault
                </button>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400 transition-colors whitespace-nowrap"
                >
                  <Github className="w-4 h-4" />
                  GitHub
                </a>
              </div>

              {/* Quiet utility toolbar */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-slate-200/80 dark:border-white/[0.08] text-xs font-medium text-slate-600 dark:text-slate-400">
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  Search Archive (⌘K)
                </button>
                <button
                  type="button"
                  onClick={onExportPdf}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF Report
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('share')}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share
                </button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                >
                  {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative h-full min-h-[300px] lg:min-h-[460px] rounded-2xl overflow-hidden border border-slate-200/80 dark:border-white/10">
              <ArchiveImage
                src={ARCHIVE_IMAGES.hero}
                alt="Architectural glass sculpture symbolizing the 2026 digital archive"
                fallbackTitle="2026 Archive"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="text-xs text-blue-200 font-medium">Digital Time Capsule · 2026</p>
                <p className="mt-1 font-display text-xl font-medium">
                  {profile.tagline}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-width 4-column verified metrics row */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 border-y border-slate-200/90 dark:border-white/[0.08] divide-y lg:divide-y-0 lg:divide-x divide-slate-200/90 dark:divide-white/[0.08]">
          <div className="py-7 pr-4">
            <p className="font-mono text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white">
              <AnimatedCounter value={148} />
            </p>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Google Cloud Arcade 2026 Points
            </p>
          </div>
          <div className="py-7 lg:px-8">
            <p className="font-mono text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white">
              <AnimatedCounter value={liveProjectsCount} />
            </p>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Deployed Live AI Projects
            </p>
          </div>
          <div className="py-7 pr-4 lg:px-8">
            <p className="font-mono text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white">
              <AnimatedCounter value={achievements.length} />
            </p>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Verified 2026 Milestones
            </p>
          </div>
          <div className="py-7 lg:pl-8">
            <p className="font-mono text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white">
              <AnimatedCounter value={technologies.length} />
            </p>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Core Technologies Mapped
            </p>
          </div>
        </div>
      </section>

      {/* Achievement Highlights */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
              2026 Achievements
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400 max-w-xl">
              Verified learning milestones, cloud challenges, and live AI builds completed in 2026.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
          >
            View all achievements
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {achievements.slice(0, 4).map((item) => (
            <div
              key={item.id}
              className="archive-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.organization} · {item.period}
                  {item.metricValue ? ` · ${item.metricLabel}: ${item.metricValue}` : ''}
                </p>
                <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm font-medium pt-3 border-t border-slate-200/70 dark:border-white/[0.06]">
                {item.liveUrl && (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Live Demo
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {item.githubUrl && (
                  <a
                    href={item.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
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
                    className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    Evidence Pack
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Project Showcase Bento */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Project Portfolio
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400 max-w-xl">
              Deployed AI applications alongside active research tracks and upcoming builds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
          >
            Explore portfolio
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.slice(0, 4).map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onOpenProject(project)}
              className="group archive-surface rounded-2xl overflow-hidden text-left transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                <ArchiveImage
                  src={project.imageUrl}
                  alt={project.title}
                  fallbackTitle={project.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {project.category} · {project.status}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {project.summary}
                  </p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {project.techStack.join(' · ')}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 2026 Timeline & Technology preview */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              2026 Journey
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('timeline')}
              className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap cursor-pointer"
            >
              Open full timeline
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-white/[0.08] border-y border-slate-200 dark:border-white/[0.08]">
            {timeline.slice(0, 4).map((chapter, idx) => (
              <div key={chapter.id} className="py-5 flex gap-5">
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 pt-1 shrink-0 tabular-nums">
                  0{idx + 1}
                </span>
                <div>
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                    {chapter.period}
                  </p>
                  <h3 className="mt-0.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {chapter.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {chapter.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="archive-surface rounded-2xl p-7 space-y-5">
            <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
              Looking Ahead
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white leading-tight">
              {profile.visionTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {profile.motto}
            </p>
            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>{goals.length} roadmap goals tracked</span>
                <span className="font-mono tabular-nums">{averageGoalProgress}% avg progress</span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-500 transition-all duration-500"
                  style={{ width: `${averageGoalProgress}%` }}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('vision')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-sm font-medium hover:bg-slate-800 dark:hover:bg-blue-500 transition-colors cursor-pointer"
              >
                Open 2027 Vision Board
              </button>
              <button
                type="button"
                onClick={() => onNavigate('technologies')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                Technology Journey
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="w-full archive-surface rounded-2xl p-6 text-left hover:border-blue-500/40 transition-colors cursor-pointer flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Connect or Collaborate
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Send a note about AI, cloud projects, or Salesforce opportunities.
              </p>
            </div>
            <ArrowRight className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          </button>
        </div>
      </section>

      {/* Closing Reflection */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 text-center">
        <div className="py-12 border-y border-slate-200 dark:border-white/[0.08]">
          <p className="font-display text-2xl sm:text-3xl font-medium leading-snug text-slate-900 dark:text-slate-100">
            “{profile.finalMessage}”
          </p>
          <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
            — {profile.name}
          </p>
        </div>
      </section>
    </div>
  );
};
