import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArchiveProvider, useArchive } from './context/ArchiveContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { ProjectModal } from './components/ProjectModal';
import { OverviewPage } from './pages/OverviewPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TimelinePage } from './pages/TimelinePage';
import { VaultPage } from './pages/VaultPage';
import { TechnologiesPage } from './pages/TechnologiesPage';
import { VisionPage } from './pages/VisionPage';
import { ContactPage } from './pages/ContactPage';
import { SharePage } from './pages/SharePage';
import { AdminPage } from './pages/AdminPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { generateArchivePdf } from './lib/pdfExport';
import type { NavRoute, ProjectItem } from './types/archive';

const ROUTE_PATHS: Record<NavRoute, string> = {
  overview: '/',
  achievements: '/achievements',
  projects: '/projects',
  timeline: '/timeline',
  vault: '/vault',
  technologies: '/technologies',
  vision: '/vision',
  contact: '/contact',
  share: '/share',
  admin: '/admin',
  'not-found': '/404',
};

function parseRoute(pathname: string): NavRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const match = (Object.entries(ROUTE_PATHS) as Array<[NavRoute, string]>).find(
    ([route, path]) => route !== 'not-found' && path === clean
  );
  return match ? match[0] : 'not-found';
}

const ArchiveShell: React.FC = () => {
  const {
    theme,
    toggleTheme,
    profile,
    achievements,
    projects,
    timeline,
    memories,
    technologies,
    goals,
  } = useArchive();

  const [route, setRoute] = useState<NavRoute>(() =>
    typeof window !== 'undefined' ? parseRoute(window.location.pathname) : 'overview'
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const navigate = useCallback((next: NavRoute) => {
    setRoute(next);
    const targetPath = ROUTE_PATHS[next] || '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleExportPdf = useCallback(() => {
    generateArchivePdf({
      profile,
      achievements,
      projects,
      timeline,
      memories,
      technologies,
      goals,
    });
  }, [profile, achievements, projects, timeline, memories, technologies, goals]);

  const handleOpenProjectById = useCallback(
    (id: string) => {
      const found = projects.find((p) => p.id === id);
      if (found) setActiveProject(found);
    },
    [projects]
  );

  return (
    <div className="min-h-screen archive-canvas flex flex-col">
      <Header currentRoute={route} onNavigate={navigate} ownerName={profile.name} />

      <main className="flex-1 pb-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            {route === 'overview' && (
              <OverviewPage
                onNavigate={navigate}
                onOpenSearch={() => setSearchOpen(true)}
                onOpenProject={setActiveProject}
                onExportPdf={handleExportPdf}
              />
            )}
            {route === 'achievements' && <AchievementsPage />}
            {route === 'projects' && <ProjectsPage onOpenProject={setActiveProject} />}
            {route === 'timeline' && <TimelinePage />}
            {route === 'vault' && <VaultPage onNavigate={navigate} />}
            {route === 'technologies' && <TechnologiesPage />}
            {route === 'vision' && <VisionPage onNavigate={navigate} />}
            {route === 'contact' && <ContactPage />}
            {route === 'share' && <SharePage onExportPdf={handleExportPdf} />}
            {route === 'admin' && <AdminPage />}
            {route === 'not-found' && (
              <NotFoundPage
                onNavigate={navigate}
                onOpenSearch={() => setSearchOpen(true)}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer
        ownerName={profile.name}
        tagline={profile.tagline}
        githubUrl={profile.githubUrl}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
        onExportPdf={handleExportPdf}
      />

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
        onOpenProject={handleOpenProjectById}
      />

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <ArchiveProvider>
        <ArchiveShell />
      </ArchiveProvider>
    </ErrorBoundary>
  );
}
