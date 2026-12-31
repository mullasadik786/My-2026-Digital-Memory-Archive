import React, { useEffect, useState } from 'react';
import {
  Check,
  Database,
  Lock,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { parseCsvList } from '../lib/validation';
import {
  MONTHS_LIST,
  type AchievementItem,
  type GoalCategory,
  type GoalItem,
  type MemoryCategory,
  type MemoryItem,
  type ProjectCategory,
  type ProjectItem,
  type ProjectStatus,
  type TechCategory,
  type TechnologyItem,
  type TimelineEventItem,
} from '../types/archive';

type AdminTab =
  | 'profile'
  | 'projects'
  | 'achievements'
  | 'timeline'
  | 'memories'
  | 'goals'
  | 'technologies'
  | 'messages';

const INPUT_CLS =
  'w-full px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#080D1B] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500';
const LABEL_CLS = 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1';

export const AdminPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    signInAdmin,
    signOutAdmin,
    hasSyncedDocs,
    syncStarterToFirestore,
    refreshArchive,
    profile,
    projects,
    achievements,
    timeline,
    memories,
    goals,
    technologies,
    messages,
    saveProfile,
    saveProject,
    removeProject,
    saveAchievement,
    removeAchievement,
    saveTimelineEvent,
    removeTimelineEvent,
    saveMemory,
    removeMemory,
    saveGoal,
    removeGoal,
    saveTechnology,
    removeTechnology,
    markMessageRead,
    removeMessage,
  } = useArchive();

  const [tab, setTab] = useState<AdminTab>('projects');
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Profile form
  const [profileForm, setProfileForm] = useState({
    name: profile.name,
    appTitle: profile.appTitle,
    tagline: profile.tagline,
    heroTitle: profile.heroTitle,
    heroSubtitle: profile.heroSubtitle,
    intro: profile.intro,
    githubUrl: profile.githubUrl,
    visionTitle: profile.visionTitle,
    motto: profile.motto,
    finalMessage: profile.finalMessage,
    isPublic: profile.isPublic,
  });

  useEffect(() => {
    setProfileForm({
      name: profile.name,
      appTitle: profile.appTitle,
      tagline: profile.tagline,
      heroTitle: profile.heroTitle,
      heroSubtitle: profile.heroSubtitle,
      intro: profile.intro,
      githubUrl: profile.githubUrl,
      visionTitle: profile.visionTitle,
      motto: profile.motto,
      finalMessage: profile.finalMessage,
      isPublic: profile.isPublic,
    });
  }, [profile]);

  // Project form
  const [editingProjectId, setEditingProjectId] = useState<string | undefined>();
  const [projectForm, setProjectForm] = useState({
    title: '',
    summary: '',
    description: '',
    category: 'AI & Gemini' as ProjectCategory,
    status: 'Live' as ProjectStatus,
    techStack: '',
    highlights: '',
    githubUrl: '',
    liveUrl: '',
    evidenceUrl: '',
    imageUrl: '',
    featured: true,
    sortOrder: 10,
    isPublic: true,
  });

  // Achievement form
  const [editingAchId, setEditingAchId] = useState<string | undefined>();
  const [achForm, setAchForm] = useState({
    title: '',
    organization: '',
    period: '2026',
    description: '',
    metricLabel: '',
    metricValue: '',
    highlights: '',
    projectTitle: '',
    githubUrl: '',
    liveUrl: '',
    evidenceUrl: '',
    iconName: 'award',
    sortOrder: 10,
    isPublic: true,
  });

  // Timeline form
  const [editingTlId, setEditingTlId] = useState<string | undefined>();
  const [tlForm, setTlForm] = useState({
    period: '',
    title: '',
    summary: '',
    notes: '',
    highlights: '',
    badges: '',
    imageUrl: '',
    sortOrder: 10,
    isPublic: true,
  });

  // Memory form
  const [editingMemId, setEditingMemId] = useState<string | undefined>();
  const [memFile, setMemFile] = useState<File | null>(null);
  const [memForm, setMemForm] = useState({
    title: '',
    description: '',
    notes: '',
    category: 'Photograph' as MemoryCategory,
    month: '2026 Overview',
    year: 2026,
    imageUrl: '',
    storagePath: '',
    tags: '',
    isPublic: true,
  });

  // Goal form
  const [editingGoalId, setEditingGoalId] = useState<string | undefined>();
  const [goalForm, setGoalForm] = useState({
    category: 'Career' as GoalCategory,
    title: '',
    description: '',
    progress: 0,
    completed: false,
    targetMonth: '2027',
    milestones: '',
    sortOrder: 20,
    isPublic: true,
  });

  // Technology form
  const [editingTechId, setEditingTechId] = useState<string | undefined>();
  const [techForm, setTechForm] = useState({
    name: '',
    category: 'Currently Learning' as TechCategory,
    focusArea: '',
    note: '',
    sortOrder: 20,
    isPublic: true,
  });

  const flash = (kind: 'ok' | 'err', text: string) => {
    setStatusMsg({ kind, text });
  };

  const runAction = async (fn: () => Promise<void>, successText: string) => {
    setBusy(true);
    setStatusMsg(null);
    try {
      await fn();
      flash('ok', successText);
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center text-sm text-slate-500 dark:text-slate-400">
        Checking authentication status...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-5 sm:px-8 py-20">
        <div className="archive-surface rounded-2xl p-8 sm:p-10 text-center space-y-5">
          <div className="mx-auto w-12 h-12 rounded-xl bg-blue-600/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Sign in with your verified Google owner account to manage projects, achievements, timeline chapters, Memory Vault uploads, 2027 goals, and private inbox messages.
          </p>
          <button
            type="button"
            onClick={() => runAction(signInAdmin, 'Signed in successfully.')}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            {busy ? 'Signing in...' : 'Sign in with Google'}
          </button>
          {statusMsg && statusMsg.kind === 'err' && (
            <p className="text-xs text-red-600 dark:text-red-400">{statusMsg.text}</p>
          )}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-5 sm:px-8 py-20">
        <div className="archive-surface rounded-2xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
            Access Restricted
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            You are signed in as <span className="font-mono text-xs">{user.email}</span>. Only the authorized archive owner account can modify records or view private inbox messages.
          </p>
          <button
            type="button"
            onClick={() => signOutAdmin()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; count?: number }> = [
    { id: 'projects', label: 'Projects', count: projects.length },
    { id: 'achievements', label: 'Achievements', count: achievements.length },
    { id: 'timeline', label: 'Timeline', count: timeline.length },
    { id: 'memories', label: 'Memory Vault', count: memories.length },
    { id: 'goals', label: '2027 Goals', count: goals.length },
    { id: 'technologies', label: 'Technology', count: technologies.length },
    { id: 'profile', label: 'Profile' },
    { id: 'messages', label: 'Inbox', count: messages.filter((m) => !m.read).length },
  ];

  const loadProjectForEdit = (p: ProjectItem) => {
    setEditingProjectId(p.id);
    setProjectForm({
      title: p.title,
      summary: p.summary,
      description: p.description,
      category: p.category,
      status: p.status,
      techStack: p.techStack.join(', '),
      highlights: p.highlights.join('\n'),
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      evidenceUrl: p.evidenceUrl,
      imageUrl: p.imageUrl,
      featured: p.featured,
      sortOrder: p.sortOrder,
      isPublic: p.isPublic,
    });
  };

  const loadAchForEdit = (a: AchievementItem) => {
    setEditingAchId(a.id);
    setAchForm({
      title: a.title,
      organization: a.organization,
      period: a.period,
      description: a.description,
      metricLabel: a.metricLabel,
      metricValue: a.metricValue,
      highlights: a.highlights.join('\n'),
      projectTitle: a.projectTitle,
      githubUrl: a.githubUrl,
      liveUrl: a.liveUrl,
      evidenceUrl: a.evidenceUrl,
      iconName: a.iconName,
      sortOrder: a.sortOrder,
      isPublic: a.isPublic,
    });
  };

  const loadTlForEdit = (t: TimelineEventItem) => {
    setEditingTlId(t.id);
    setTlForm({
      period: t.period,
      title: t.title,
      summary: t.summary,
      notes: t.notes,
      highlights: t.highlights.join('\n'),
      badges: t.badges.join(', '),
      imageUrl: t.imageUrl,
      sortOrder: t.sortOrder,
      isPublic: t.isPublic,
    });
  };

  const loadMemForEdit = (m: MemoryItem) => {
    setEditingMemId(m.id);
    setMemFile(null);
    setMemForm({
      title: m.title,
      description: m.description,
      notes: m.notes,
      category: m.category,
      month: m.month,
      year: m.year,
      imageUrl: m.imageUrl,
      storagePath: m.storagePath,
      tags: m.tags.join(', '),
      isPublic: m.isPublic,
    });
  };

  const loadGoalForEdit = (g: GoalItem) => {
    setEditingGoalId(g.id);
    setGoalForm({
      category: g.category,
      title: g.title,
      description: g.description,
      progress: g.progress,
      completed: g.completed,
      targetMonth: g.targetMonth,
      milestones: g.milestones.join('\n'),
      sortOrder: g.sortOrder,
      isPublic: g.isPublic,
    });
  };

  const loadTechForEdit = (t: TechnologyItem) => {
    setEditingTechId(t.id);
    setTechForm({
      name: t.name,
      category: t.category,
      focusArea: t.focusArea,
      note: t.note,
      sortOrder: t.sortOrder,
      isPublic: t.isPublic,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-12 space-y-8">
      {/* Header row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-white/[0.08]">
        <div>
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Authenticated Owner · {user.email}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white mt-1">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              runAction(
                syncStarterToFirestore,
                'Starter 2026 archive synced to Firestore database.'
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
          >
            <Database className="w-3.5 h-3.5" />
            {hasSyncedDocs ? 'Re-sync Starter Archive' : 'Initialize Firestore Archive'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => runAction(refreshArchive, 'Archive refreshed from Firestore.')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => signOutAdmin()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {!hasSyncedDocs && (
        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 text-sm text-blue-900 dark:text-blue-200">
          Your Firestore database is ready. Click <strong>Initialize Firestore Archive</strong> above once to save the verified starter entries into your database so every edit persists across devices.
        </div>
      )}

      {statusMsg && (
        <div
          className={`p-4 rounded-xl text-sm border ${
            statusMsg.kind === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25 text-emerald-800 dark:text-emerald-200'
              : 'bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/25 text-red-700 dark:text-red-300'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-white/[0.05] w-fit">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              tab === t.id
                ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
            {typeof t.count === 'number' && t.count > 0 ? ` (${t.count})` : ''}
          </button>
        ))}
      </div>

      {/* TAB: PROFILE */}
      {tab === 'profile' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAction(() => saveProfile(profileForm), 'Profile saved to Firestore.');
          }}
          className="archive-surface rounded-2xl p-6 sm:p-8 space-y-5 max-w-3xl"
        >
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Edit Personal Archive Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>Full Name</label>
              <input className={INPUT_CLS} required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
            </div>
            <div>
              <label className={LABEL_CLS}>Archive Title</label>
              <input className={INPUT_CLS} required value={profileForm.appTitle} onChange={(e) => setProfileForm({ ...profileForm, appTitle: e.target.value })} />
            </div>
            <div>
              <label className={LABEL_CLS}>Tagline</label>
              <input className={INPUT_CLS} required value={profileForm.tagline} onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })} />
            </div>
            <div>
              <label className={LABEL_CLS}>GitHub URL</label>
              <input className={INPUT_CLS} type="url" value={profileForm.githubUrl} onChange={(e) => setProfileForm({ ...profileForm, githubUrl: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Hero Heading</label>
            <input className={INPUT_CLS} required value={profileForm.heroTitle} onChange={(e) => setProfileForm({ ...profileForm, heroTitle: e.target.value })} />
          </div>
          <div>
            <label className={LABEL_CLS}>Hero Subtitle</label>
            <textarea className={INPUT_CLS} rows={2} required value={profileForm.heroSubtitle} onChange={(e) => setProfileForm({ ...profileForm, heroSubtitle: e.target.value })} />
          </div>
          <div>
            <label className={LABEL_CLS}>Introduction</label>
            <textarea className={INPUT_CLS} rows={3} required value={profileForm.intro} onChange={(e) => setProfileForm({ ...profileForm, intro: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={LABEL_CLS}>2027 Vision Title</label>
              <input className={INPUT_CLS} required value={profileForm.visionTitle} onChange={(e) => setProfileForm({ ...profileForm, visionTitle: e.target.value })} />
            </div>
            <div>
              <label className={LABEL_CLS}>Motto</label>
              <input className={INPUT_CLS} required value={profileForm.motto} onChange={(e) => setProfileForm({ ...profileForm, motto: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Closing Message</label>
            <textarea className={INPUT_CLS} rows={3} required value={profileForm.finalMessage} onChange={(e) => setProfileForm({ ...profileForm, finalMessage: e.target.value })} />
          </div>
          <button type="submit" disabled={busy} className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer">
            Save Profile
          </button>
        </form>
      )}

      {/* TAB: PROJECTS */}
      {tab === 'projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(async () => {
                await saveProject(
                  {
                    ...projectForm,
                    techStack: parseCsvList(projectForm.techStack),
                    highlights: projectForm.highlights
                      .split('\n')
                      .map((l) => l.trim())
                      .filter(Boolean),
                  },
                  editingProjectId
                );
                setEditingProjectId(undefined);
                setProjectForm({
                  title: '', summary: '', description: '', category: 'AI & Gemini', status: 'Live',
                  techStack: '', highlights: '', githubUrl: '', liveUrl: '', evidenceUrl: '',
                  imageUrl: '', featured: true, sortOrder: projects.length + 1, isPublic: true,
                });
              }, editingProjectId ? 'Project updated.' : 'Project added.');
            }}
            className="lg:col-span-5 archive-surface rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                {editingProjectId ? 'Edit Project' : 'Add New Project'}
              </h2>
              {editingProjectId && (
                <button type="button" onClick={() => setEditingProjectId(undefined)} className="text-xs text-blue-600 dark:text-blue-400 cursor-pointer">
                  New
                </button>
              )}
            </div>
            <div><label className={LABEL_CLS}>Title</label><input className={INPUT_CLS} required value={projectForm.title} onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Short Summary</label><input className={INPUT_CLS} required value={projectForm.summary} onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Full Description</label><textarea className={INPUT_CLS} rows={3} required value={projectForm.description} onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLS}>Category</label>
                <select className={INPUT_CLS} value={projectForm.category} onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value as ProjectCategory })}>
                  {['AI & Gemini', 'Security & Codex', 'Sustainability', 'Future Experiments', 'Cloud & Web'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Status</label>
                <select className={INPUT_CLS} value={projectForm.status} onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value as ProjectStatus })}>
                  {['Live', 'In Progress', 'Exploring', 'Planned'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div><label className={LABEL_CLS}>Tech Stack (comma separated)</label><input className={INPUT_CLS} value={projectForm.techStack} onChange={(e) => setProjectForm({ ...projectForm, techStack: e.target.value })} placeholder="React, TypeScript, Gemini" /></div>
            <div><label className={LABEL_CLS}>Highlights (one per line)</label><textarea className={INPUT_CLS} rows={2} value={projectForm.highlights} onChange={(e) => setProjectForm({ ...projectForm, highlights: e.target.value })} /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className={LABEL_CLS}>GitHub URL</label><input className={INPUT_CLS} value={projectForm.githubUrl} onChange={(e) => setProjectForm({ ...projectForm, githubUrl: e.target.value })} /></div>
              <div><label className={LABEL_CLS}>Live Demo URL</label><input className={INPUT_CLS} value={projectForm.liveUrl} onChange={(e) => setProjectForm({ ...projectForm, liveUrl: e.target.value })} /></div>
            </div>
            <div><label className={LABEL_CLS}>Evidence URL (optional)</label><input className={INPUT_CLS} value={projectForm.evidenceUrl} onChange={(e) => setProjectForm({ ...projectForm, evidenceUrl: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Thumbnail Image URL (https://...)</label><input className={INPUT_CLS} value={projectForm.imageUrl} onChange={(e) => setProjectForm({ ...projectForm, imageUrl: e.target.value })} /></div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={projectForm.isPublic} onChange={(e) => setProjectForm({ ...projectForm, isPublic: e.target.checked })} />
              Visible publicly
            </label>
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer">
              <Plus className="w-4 h-4" />
              {editingProjectId ? 'Save Changes' : 'Add Project'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {projects.map((p) => (
              <div key={p.id} className="archive-surface rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{p.category} · {p.status} · {p.isPublic ? 'Public' : 'Draft'}</p>
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{p.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => loadProjectForEdit(p)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-slate-300 cursor-pointer" aria-label={`Edit ${p.title}`}><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={() => runAction(() => removeProject(p.id), 'Project removed.')} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 cursor-pointer" aria-label={`Delete ${p.title}`}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ACHIEVEMENTS */}
      {tab === 'achievements' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(async () => {
                await saveAchievement(
                  {
                    ...achForm,
                    highlights: achForm.highlights.split('\n').map((l) => l.trim()).filter(Boolean),
                  },
                  editingAchId
                );
                setEditingAchId(undefined);
                setAchForm({
                  title: '', organization: '', period: '2026', description: '', metricLabel: '',
                  metricValue: '', highlights: '', projectTitle: '', githubUrl: '', liveUrl: '',
                  evidenceUrl: '', iconName: 'award', sortOrder: achievements.length + 1, isPublic: true,
                });
              }, editingAchId ? 'Achievement updated.' : 'Achievement saved.');
            }}
            className="lg:col-span-5 archive-surface rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {editingAchId ? 'Edit Achievement' : 'Add Achievement'}
            </h2>
            <div><label className={LABEL_CLS}>Title</label><input className={INPUT_CLS} required value={achForm.title} onChange={(e) => setAchForm({ ...achForm, title: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={LABEL_CLS}>Organization</label><input className={INPUT_CLS} required value={achForm.organization} onChange={(e) => setAchForm({ ...achForm, organization: e.target.value })} /></div>
              <div><label className={LABEL_CLS}>Period</label><input className={INPUT_CLS} required value={achForm.period} onChange={(e) => setAchForm({ ...achForm, period: e.target.value })} /></div>
            </div>
            <div><label className={LABEL_CLS}>Description</label><textarea className={INPUT_CLS} rows={3} required value={achForm.description} onChange={(e) => setAchForm({ ...achForm, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={LABEL_CLS}>Metric Label</label><input className={INPUT_CLS} value={achForm.metricLabel} onChange={(e) => setAchForm({ ...achForm, metricLabel: e.target.value })} /></div>
              <div><label className={LABEL_CLS}>Metric Value</label><input className={INPUT_CLS} value={achForm.metricValue} onChange={(e) => setAchForm({ ...achForm, metricValue: e.target.value })} /></div>
            </div>
            <div><label className={LABEL_CLS}>Highlights (one per line)</label><textarea className={INPUT_CLS} rows={2} value={achForm.highlights} onChange={(e) => setAchForm({ ...achForm, highlights: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={LABEL_CLS}>GitHub URL</label><input className={INPUT_CLS} value={achForm.githubUrl} onChange={(e) => setAchForm({ ...achForm, githubUrl: e.target.value })} /></div>
              <div><label className={LABEL_CLS}>Live URL</label><input className={INPUT_CLS} value={achForm.liveUrl} onChange={(e) => setAchForm({ ...achForm, liveUrl: e.target.value })} /></div>
            </div>
            <div><label className={LABEL_CLS}>Evidence URL</label><input className={INPUT_CLS} value={achForm.evidenceUrl} onChange={(e) => setAchForm({ ...achForm, evidenceUrl: e.target.value })} /></div>
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer">
              {editingAchId ? 'Save Changes' : 'Add Achievement'}
            </button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {achievements.map((a) => (
              <div key={a.id} className="archive-surface rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{a.organization} · {a.period}</p>
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{a.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => loadAchForEdit(a)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-slate-300 cursor-pointer" aria-label={`Edit ${a.title}`}><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={() => runAction(() => removeAchievement(a.id), 'Achievement removed.')} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 cursor-pointer" aria-label={`Delete ${a.title}`}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: TIMELINE */}
      {tab === 'timeline' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(async () => {
                await saveTimelineEvent(
                  {
                    ...tlForm,
                    highlights: tlForm.highlights.split('\n').map((l) => l.trim()).filter(Boolean),
                    badges: parseCsvList(tlForm.badges),
                  },
                  editingTlId
                );
                setEditingTlId(undefined);
                setTlForm({ period: '', title: '', summary: '', notes: '', highlights: '', badges: '', imageUrl: '', sortOrder: timeline.length + 1, isPublic: true });
              }, editingTlId ? 'Timeline updated.' : 'Timeline event added.');
            }}
            className="lg:col-span-5 archive-surface rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{editingTlId ? 'Edit Timeline Event' : 'Add Timeline Event'}</h2>
            <div><label className={LABEL_CLS}>Period</label><input className={INPUT_CLS} required placeholder="e.g. July – September" value={tlForm.period} onChange={(e) => setTlForm({ ...tlForm, period: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Title</label><input className={INPUT_CLS} required value={tlForm.title} onChange={(e) => setTlForm({ ...tlForm, title: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Summary</label><input className={INPUT_CLS} required value={tlForm.summary} onChange={(e) => setTlForm({ ...tlForm, summary: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Personal Notes</label><textarea className={INPUT_CLS} rows={3} value={tlForm.notes} onChange={(e) => setTlForm({ ...tlForm, notes: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Highlights (one per line)</label><textarea className={INPUT_CLS} rows={2} value={tlForm.highlights} onChange={(e) => setTlForm({ ...tlForm, highlights: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Labels (comma separated)</label><input className={INPUT_CLS} value={tlForm.badges} onChange={(e) => setTlForm({ ...tlForm, badges: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Image URL (optional)</label><input className={INPUT_CLS} value={tlForm.imageUrl} onChange={(e) => setTlForm({ ...tlForm, imageUrl: e.target.value })} /></div>
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer">
              {editingTlId ? 'Save Changes' : 'Add Event'}
            </button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {timeline.map((t) => (
              <div key={t.id} className="archive-surface rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-blue-600 dark:text-blue-400">{t.period}</p>
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{t.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => loadTlForEdit(t)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-slate-300 cursor-pointer" aria-label={`Edit ${t.title}`}><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={() => runAction(() => removeTimelineEvent(t.id), 'Timeline event removed.')} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 cursor-pointer" aria-label={`Delete ${t.title}`}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: MEMORIES */}
      {tab === 'memories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setBusy(true);
              setStatusMsg(null);
              saveMemory(
                { ...memForm, tags: parseCsvList(memForm.tags) },
                memFile,
                editingMemId
              )
                .then((res) => {
                  if (res.storageFallbackWarning) {
                    flash('err', res.storageFallbackWarning);
                  } else {
                    flash('ok', editingMemId ? 'Memory updated.' : 'Memory saved to Vault.');
                  }
                  setEditingMemId(undefined);
                  setMemFile(null);
                  setMemForm({
                    title: '', description: '', notes: '', category: 'Photograph', month: '2026 Overview',
                    year: 2026, imageUrl: '', storagePath: '', tags: '', isPublic: true,
                  });
                })
                .catch((err) => flash('err', err instanceof Error ? err.message : 'Save failed.'))
                .finally(() => setBusy(false));
            }}
            className="lg:col-span-5 archive-surface rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              {editingMemId ? 'Edit Memory' : 'Upload Photo, Certificate, or Note'}
            </h2>
            <div><label className={LABEL_CLS}>Title</label><input className={INPUT_CLS} required value={memForm.title} onChange={(e) => setMemForm({ ...memForm, title: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL_CLS}>Category</label>
                <select className={INPUT_CLS} value={memForm.category} onChange={(e) => setMemForm({ ...memForm, category: e.target.value as MemoryCategory })}>
                  {['Photograph', 'Certificate', 'Screenshot', 'Moment', 'Milestone'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Month</label>
                <select className={INPUT_CLS} value={memForm.month} onChange={(e) => setMemForm({ ...memForm, month: e.target.value })}>
                  {MONTHS_LIST.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
            <div><label className={LABEL_CLS}>Description</label><textarea className={INPUT_CLS} rows={2} required value={memForm.description} onChange={(e) => setMemForm({ ...memForm, description: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Personal Note (optional)</label><textarea className={INPUT_CLS} rows={2} value={memForm.notes} onChange={(e) => setMemForm({ ...memForm, notes: e.target.value })} /></div>
            <div>
              <label className={LABEL_CLS}>Upload Image File (Firebase Storage)</label>
              <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-dashed border-slate-300 dark:border-white/20 text-xs text-slate-600 dark:text-slate-300 hover:border-blue-500 cursor-pointer">
                <Upload className="w-4 h-4 shrink-0" />
                <span className="truncate">{memFile ? memFile.name : 'Choose photo, certificate, or screenshot...'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => setMemFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <div><label className={LABEL_CLS}>Or Image URL (https://...)</label><input className={INPUT_CLS} value={memForm.imageUrl} onChange={(e) => setMemForm({ ...memForm, imageUrl: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Tags (comma separated)</label><input className={INPUT_CLS} value={memForm.tags} onChange={(e) => setMemForm({ ...memForm, tags: e.target.value })} /></div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input type="checkbox" checked={memForm.isPublic} onChange={(e) => setMemForm({ ...memForm, isPublic: e.target.checked })} />
              Visible publicly
            </label>
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer">
              {busy ? 'Saving...' : editingMemId ? 'Save Changes' : 'Save Memory'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {memories.map((m) => (
              <div key={m.id} className="archive-surface rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{m.category} · {m.month} · {m.isPublic ? 'Public' : 'Private'}</p>
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{m.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => loadMemForEdit(m)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-slate-300 cursor-pointer" aria-label={`Edit ${m.title}`}><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={() => runAction(() => removeMemory(m), 'Memory removed.')} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 cursor-pointer" aria-label={`Delete ${m.title}`}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: GOALS */}
      {tab === 'goals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(async () => {
                await saveGoal(
                  {
                    ...goalForm,
                    milestones: goalForm.milestones.split('\n').map((l) => l.trim()).filter(Boolean),
                  },
                  editingGoalId
                );
                setEditingGoalId(undefined);
                setGoalForm({ category: 'Career', title: '', description: '', progress: 0, completed: false, targetMonth: '2027', milestones: '', sortOrder: goals.length + 1, isPublic: true });
              }, editingGoalId ? 'Goal updated.' : 'Goal added.');
            }}
            className="lg:col-span-5 archive-surface rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{editingGoalId ? 'Edit 2027 Goal' : 'Add 2027 Goal'}</h2>
            <div>
              <label className={LABEL_CLS}>Category</label>
              <select className={INPUT_CLS} value={goalForm.category} onChange={(e) => setGoalForm({ ...goalForm, category: e.target.value as GoalCategory })}>
                {['Career', 'Technology', 'Projects', 'Personal Growth'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div><label className={LABEL_CLS}>Goal Title</label><input className={INPUT_CLS} required value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Description</label><textarea className={INPUT_CLS} rows={2} value={goalForm.description} onChange={(e) => setGoalForm({ ...goalForm, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={LABEL_CLS}>Progress ({goalForm.progress}%)</label><input type="range" min={0} max={100} step={5} value={goalForm.progress} onChange={(e) => setGoalForm({ ...goalForm, progress: Number(e.target.value) })} className="w-full accent-blue-600 mt-2" /></div>
              <div><label className={LABEL_CLS}>Target Period</label><input className={INPUT_CLS} value={goalForm.targetMonth} onChange={(e) => setGoalForm({ ...goalForm, targetMonth: e.target.value })} /></div>
            </div>
            <div><label className={LABEL_CLS}>Milestones (one per line)</label><textarea className={INPUT_CLS} rows={2} value={goalForm.milestones} onChange={(e) => setGoalForm({ ...goalForm, milestones: e.target.value })} /></div>
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer">
              {editingGoalId ? 'Save Changes' : 'Add Goal'}
            </button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {goals.map((g) => (
              <div key={g.id} className="archive-surface rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">{g.category} · {g.progress}%</p>
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{g.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => loadGoalForEdit(g)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-slate-300 cursor-pointer" aria-label={`Edit ${g.title}`}><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={() => runAction(() => removeGoal(g.id), 'Goal removed.')} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 cursor-pointer" aria-label={`Delete ${g.title}`}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: TECHNOLOGIES */}
      {tab === 'technologies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAction(async () => {
                await saveTechnology(techForm, editingTechId);
                setEditingTechId(undefined);
                setTechForm({ name: '', category: 'Currently Learning', focusArea: '', note: '', sortOrder: technologies.length + 1, isPublic: true });
              }, editingTechId ? 'Technology updated.' : 'Technology added.');
            }}
            className="lg:col-span-5 archive-surface rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">{editingTechId ? 'Edit Technology' : 'Add Technology'}</h2>
            <div><label className={LABEL_CLS}>Name</label><input className={INPUT_CLS} required value={techForm.name} onChange={(e) => setTechForm({ ...techForm, name: e.target.value })} /></div>
            <div>
              <label className={LABEL_CLS}>Learning Stage</label>
              <select className={INPUT_CLS} value={techForm.category} onChange={(e) => setTechForm({ ...techForm, category: e.target.value as TechCategory })}>
                {['Used in Projects', 'Currently Learning', 'Exploring Next'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div><label className={LABEL_CLS}>Focus Area</label><input className={INPUT_CLS} value={techForm.focusArea} onChange={(e) => setTechForm({ ...techForm, focusArea: e.target.value })} /></div>
            <div><label className={LABEL_CLS}>Note</label><textarea className={INPUT_CLS} rows={2} value={techForm.note} onChange={(e) => setTechForm({ ...techForm, note: e.target.value })} /></div>
            <button type="submit" disabled={busy} className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer">
              {editingTechId ? 'Save Changes' : 'Add Technology'}
            </button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {technologies.map((t) => (
              <div key={t.id} className="archive-surface rounded-xl p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-blue-600 dark:text-blue-400">{t.category}</p>
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{t.name}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" onClick={() => loadTechForEdit(t)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.06] text-slate-600 dark:text-slate-300 cursor-pointer" aria-label={`Edit ${t.name}`}><Pencil className="w-4 h-4" /></button>
                  <button type="button" onClick={() => runAction(() => removeTechnology(t.id), 'Technology removed.')} className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 cursor-pointer" aria-label={`Delete ${t.name}`}><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: MESSAGES */}
      {tab === 'messages' && (
        <div className="space-y-4 max-w-4xl">
          {messages.length === 0 ? (
            <div className="archive-surface rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              <Mail className="w-6 h-6 mx-auto mb-2 opacity-60" />
              No contact messages yet. Messages sent through the Contact page appear securely here.
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="archive-surface rounded-2xl p-6 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {m.senderName} · {m.senderEmail} · {m.read ? 'Read' : 'Unread'}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
                      {m.subject}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => runAction(() => markMessageRead(m.id, !m.read), m.read ? 'Marked unread.' : 'Marked read.')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {m.read ? 'Unread' : 'Mark Read'}
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction(() => removeMessage(m.id), 'Message deleted.')}
                      className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 cursor-pointer"
                      aria-label="Delete message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {m.body}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
