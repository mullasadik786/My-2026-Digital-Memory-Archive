import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref as storageRef,
  uploadBytes,
} from 'firebase/storage';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  storage,
  testConnection,
} from '../lib/firebase';
import {
  SEED_ACHIEVEMENTS,
  SEED_GOALS,
  SEED_MEMORIES,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_TECHNOLOGIES,
  SEED_TIMELINE,
} from '../data/seedArchive';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  FIELD_LIMITS,
  type AchievementItem,
  type ArchiveProfile,
  type ContactMessageItem,
  type GoalItem,
  type MemoryItem,
  type ProjectItem,
  type TechnologyItem,
  type TimelineEventItem,
} from '../types/archive';
import {
  isValidEmail,
  sanitizeStringList,
  sanitizeText,
  sanitizeUrl,
  toDocId,
} from '../lib/validation';

interface ArchiveContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  loadingData: boolean;
  dataError: string | null;
  hasSyncedDocs: boolean;
  profile: ArchiveProfile;
  projects: ProjectItem[];
  achievements: AchievementItem[];
  timeline: TimelineEventItem[];
  memories: MemoryItem[];
  goals: GoalItem[];
  technologies: TechnologyItem[];
  messages: ContactMessageItem[];
  refreshArchive: () => Promise<void>;
  syncStarterToFirestore: () => Promise<void>;
  saveProfile: (input: Omit<ArchiveProfile, 'id' | 'ownerId' | 'isSeed'>) => Promise<void>;
  saveProject: (input: Omit<ProjectItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  saveAchievement: (input: Omit<AchievementItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => Promise<void>;
  removeAchievement: (id: string) => Promise<void>;
  saveTimelineEvent: (input: Omit<TimelineEventItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => Promise<void>;
  removeTimelineEvent: (id: string) => Promise<void>;
  saveMemory: (
    input: Omit<MemoryItem, 'id' | 'ownerId' | 'isSeed' | 'imageUrl' | 'storagePath'> & {
      imageUrl?: string;
      storagePath?: string;
    },
    file?: File | null,
    existingId?: string
  ) => Promise<{ storageFallbackWarning?: string }>;
  removeMemory: (item: MemoryItem) => Promise<void>;
  saveGoal: (input: Omit<GoalItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => Promise<void>;
  updateGoalProgress: (goal: GoalItem, progress: number, completed: boolean) => Promise<void>;
  removeGoal: (id: string) => Promise<void>;
  saveTechnology: (input: Omit<TechnologyItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => Promise<void>;
  removeTechnology: (id: string) => Promise<void>;
  submitContactMessage: (input: {
    senderName: string;
    senderEmail: string;
    subject: string;
    body: string;
  }) => Promise<void>;
  markMessageRead: (id: string, read: boolean) => Promise<void>;
  removeMessage: (id: string) => Promise<void>;
}

const ArchiveContext = createContext<ArchiveContextValue | null>(null);

export const ArchiveProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = window.localStorage.getItem('archive-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage errors
    }
    return 'dark';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);
  const [hasSyncedDocs, setHasSyncedDocs] = useState(false);

  const [profile, setProfile] = useState<ArchiveProfile>(SEED_PROFILE);
  const [projects, setProjects] = useState<ProjectItem[]>(SEED_PROJECTS);
  const [achievements, setAchievements] = useState<AchievementItem[]>(SEED_ACHIEVEMENTS);
  const [timeline, setTimeline] = useState<TimelineEventItem[]>(SEED_TIMELINE);
  const [memories, setMemories] = useState<MemoryItem[]>(SEED_MEMORIES);
  const [goals, setGoals] = useState<GoalItem[]>(SEED_GOALS);
  const [technologies, setTechnologies] = useState<TechnologyItem[]>(SEED_TECHNOLOGIES);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('archive-theme', theme);
    } catch {
      // ignore
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#060A14' : '#F6F8FC');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    testConnection().catch(() => undefined);
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setMessages([]);
        setAuthReady(true);
        return;
      }
      if (nextUser.emailVerified && nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }
      if (nextUser.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdmin(adminDoc.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const loadCollection = useCallback(
    async <T extends { id: string }>(
      colName: string,
      adminMode: boolean,
      maxCount = 60
    ): Promise<T[]> => {
      try {
        const ref = collection(db, colName);
        const q = adminMode
          ? query(ref, limit(maxCount))
          : query(ref, where('isPublic', '==', true), limit(maxCount));
        const snap = await getDocs(q);
        return snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }));
      } catch (err) {
        console.warn(`Unable to load collection ${colName}:`, err);
        return [];
      }
    },
    []
  );

  const refreshArchive = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const [
        profileDocs,
        projectDocs,
        achievementDocs,
        timelineDocs,
        memoryDocs,
        goalDocs,
        techDocs,
      ] = await Promise.all([
        loadCollection<ArchiveProfile>('profile', isAdmin, 5),
        loadCollection<ProjectItem>('projects', isAdmin, 50),
        loadCollection<AchievementItem>('achievements', isAdmin, 50),
        loadCollection<TimelineEventItem>('timeline', isAdmin, 50),
        loadCollection<MemoryItem>('memories', isAdmin, 80),
        loadCollection<GoalItem>('goals', isAdmin, 60),
        loadCollection<TechnologyItem>('technologies', isAdmin, 60),
      ]);

      const anySynced =
        profileDocs.length > 0 ||
        projectDocs.length > 0 ||
        achievementDocs.length > 0 ||
        timelineDocs.length > 0 ||
        memoryDocs.length > 0 ||
        goalDocs.length > 0 ||
        techDocs.length > 0;
      setHasSyncedDocs(anySynced);

      if (profileDocs.length > 0) {
        const main = profileDocs.find((p) => p.id === 'main') || profileDocs[0];
        setProfile({ ...main, isSeed: false });
      } else {
        setProfile(SEED_PROFILE);
      }

      setProjects(
        projectDocs.length > 0
          ? projectDocs.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          : SEED_PROJECTS
      );
      setAchievements(
        achievementDocs.length > 0
          ? achievementDocs.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          : SEED_ACHIEVEMENTS
      );
      setTimeline(
        timelineDocs.length > 0
          ? timelineDocs.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          : SEED_TIMELINE
      );
      setMemories(memoryDocs.length > 0 ? memoryDocs : SEED_MEMORIES);
      setGoals(
        goalDocs.length > 0
          ? goalDocs.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          : SEED_GOALS
      );
      setTechnologies(
        techDocs.length > 0
          ? techDocs.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          : SEED_TECHNOLOGIES
      );

      if (isAdmin) {
        try {
          const msgSnap = await getDocs(query(collection(db, 'messages'), limit(50)));
          setMessages(
            msgSnap.docs.map((d) => ({ ...(d.data() as ContactMessageItem), id: d.id }))
          );
        } catch (err) {
          console.warn('Unable to load messages:', err);
        }
      } else {
        setMessages([]);
      }
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Unable to load archive records.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, loadCollection]);

  useEffect(() => {
    if (!authReady) return;
    refreshArchive().catch(() => undefined);
  }, [authReady, isAdmin, refreshArchive]);

  const signInAdmin = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  const requireAdminUid = (): string => {
    const uid = auth.currentUser?.uid;
    if (!uid || !isAdmin) {
      throw new Error('Admin sign-in is required to modify archive records.');
    }
    return uid;
  };

  const syncStarterToFirestore = useCallback(async () => {
    const uid = requireAdminUid();
    try {
      const batch = writeBatch(db);
      const now = serverTimestamp();

      const { id: pId, isSeed: _pSeed, ...pData } = SEED_PROFILE;
      batch.set(doc(db, 'profile', pId), { ...pData, ownerId: uid, createdAt: now, updatedAt: now });

      for (const item of SEED_PROJECTS) {
        const { id, isSeed: _s, ...rest } = item;
        batch.set(doc(db, 'projects', id), { ...rest, ownerId: uid, createdAt: now, updatedAt: now });
      }
      for (const item of SEED_ACHIEVEMENTS) {
        const { id, isSeed: _s, ...rest } = item;
        batch.set(doc(db, 'achievements', id), { ...rest, ownerId: uid, createdAt: now, updatedAt: now });
      }
      for (const item of SEED_TIMELINE) {
        const { id, isSeed: _s, ...rest } = item;
        batch.set(doc(db, 'timeline', id), { ...rest, ownerId: uid, createdAt: now, updatedAt: now });
      }
      for (const item of SEED_MEMORIES) {
        const { id, isSeed: _s, ...rest } = item;
        batch.set(doc(db, 'memories', id), { ...rest, ownerId: uid, createdAt: now, updatedAt: now });
      }
      for (const item of SEED_GOALS) {
        const { id, isSeed: _s, ...rest } = item;
        batch.set(doc(db, 'goals', id), { ...rest, ownerId: uid, createdAt: now, updatedAt: now });
      }
      for (const item of SEED_TECHNOLOGIES) {
        const { id, isSeed: _s, ...rest } = item;
        batch.set(doc(db, 'technologies', id), { ...rest, ownerId: uid, createdAt: now, updatedAt: now });
      }

      await batch.commit();
      await refreshArchive();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'archive-sync');
    }
  }, [isAdmin, refreshArchive]);

  const saveProfile = useCallback(
    async (input: Omit<ArchiveProfile, 'id' | 'ownerId' | 'isSeed'>) => {
      const uid = requireAdminUid();
      const path = 'profile/main';
      try {
        const ref = doc(db, 'profile', 'main');
        const snap = await getDoc(ref);
        const payload = {
          name: sanitizeText(input.name, FIELD_LIMITS.NAME),
          appTitle: sanitizeText(input.appTitle, FIELD_LIMITS.APP_TITLE),
          tagline: sanitizeText(input.tagline, FIELD_LIMITS.TAGLINE),
          heroTitle: sanitizeText(input.heroTitle, FIELD_LIMITS.HERO_TITLE),
          heroSubtitle: sanitizeText(input.heroSubtitle, FIELD_LIMITS.HERO_SUBTITLE),
          intro: sanitizeText(input.intro, FIELD_LIMITS.INTRO),
          githubUrl: sanitizeUrl(input.githubUrl, 300),
          visionTitle: sanitizeText(input.visionTitle, FIELD_LIMITS.HERO_TITLE),
          motto: sanitizeText(input.motto, 240),
          finalMessage: sanitizeText(input.finalMessage, 800),
          isPublic: Boolean(input.isPublic),
          updatedAt: serverTimestamp(),
        };
        if (snap.exists()) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, { ...payload, ownerId: uid, createdAt: serverTimestamp() });
        }
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, refreshArchive]
  );

  const saveProject = useCallback(
    async (input: Omit<ProjectItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => {
      const uid = requireAdminUid();
      const id = existingId || toDocId(input.title, 'project');
      const path = `projects/${id}`;
      try {
        const ref = doc(db, 'projects', id);
        const snap = existingId ? await getDoc(ref) : null;
        const payload = {
          title: sanitizeText(input.title, FIELD_LIMITS.PROJECT_TITLE),
          summary: sanitizeText(input.summary, FIELD_LIMITS.PROJECT_SUMMARY),
          description: sanitizeText(input.description, FIELD_LIMITS.PROJECT_DESC),
          category: input.category,
          status: input.status,
          techStack: sanitizeStringList(input.techStack, 12, 60),
          highlights: sanitizeStringList(input.highlights, 8, 160),
          githubUrl: sanitizeUrl(input.githubUrl, FIELD_LIMITS.URL),
          liveUrl: sanitizeUrl(input.liveUrl, FIELD_LIMITS.URL),
          evidenceUrl: sanitizeUrl(input.evidenceUrl, FIELD_LIMITS.URL),
          imageUrl: sanitizeUrl(input.imageUrl, 600),
          featured: Boolean(input.featured),
          sortOrder: Math.max(0, Math.min(10000, Number(input.sortOrder) || 0)),
          isPublic: Boolean(input.isPublic),
          updatedAt: serverTimestamp(),
        };
        if (snap && snap.exists()) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, { ...payload, ownerId: uid, createdAt: serverTimestamp() });
        }
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, refreshArchive]
  );

  const removeProject = useCallback(
    async (id: string) => {
      requireAdminUid();
      try {
        await deleteDoc(doc(db, 'projects', id));
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      }
    },
    [isAdmin, refreshArchive]
  );

  const saveAchievement = useCallback(
    async (input: Omit<AchievementItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => {
      const uid = requireAdminUid();
      const id = existingId || toDocId(input.title, 'achievement');
      const path = `achievements/${id}`;
      try {
        const ref = doc(db, 'achievements', id);
        const snap = existingId ? await getDoc(ref) : null;
        const payload = {
          title: sanitizeText(input.title, FIELD_LIMITS.ACH_TITLE),
          organization: sanitizeText(input.organization, 120),
          period: sanitizeText(input.period, 80),
          description: sanitizeText(input.description, FIELD_LIMITS.ACH_DESC),
          metricLabel: sanitizeText(input.metricLabel, 80),
          metricValue: sanitizeText(input.metricValue, 40),
          highlights: sanitizeStringList(input.highlights, 8, 160),
          projectTitle: sanitizeText(input.projectTitle, 120),
          githubUrl: sanitizeUrl(input.githubUrl, FIELD_LIMITS.URL),
          liveUrl: sanitizeUrl(input.liveUrl, FIELD_LIMITS.URL),
          evidenceUrl: sanitizeUrl(input.evidenceUrl, FIELD_LIMITS.URL),
          iconName: sanitizeText(input.iconName || 'award', 40),
          sortOrder: Math.max(0, Math.min(10000, Number(input.sortOrder) || 0)),
          isPublic: Boolean(input.isPublic),
          updatedAt: serverTimestamp(),
        };
        if (snap && snap.exists()) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, { ...payload, ownerId: uid, createdAt: serverTimestamp() });
        }
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, refreshArchive]
  );

  const removeAchievement = useCallback(
    async (id: string) => {
      requireAdminUid();
      try {
        await deleteDoc(doc(db, 'achievements', id));
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `achievements/${id}`);
      }
    },
    [isAdmin, refreshArchive]
  );

  const saveTimelineEvent = useCallback(
    async (input: Omit<TimelineEventItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => {
      const uid = requireAdminUid();
      const id = existingId || toDocId(`${input.period}-${input.title}`, 'timeline');
      const path = `timeline/${id}`;
      try {
        const ref = doc(db, 'timeline', id);
        const snap = existingId ? await getDoc(ref) : null;
        const payload = {
          period: sanitizeText(input.period, 80),
          title: sanitizeText(input.title, 160),
          summary: sanitizeText(input.summary, 400),
          notes: sanitizeText(input.notes, FIELD_LIMITS.TIMELINE_NOTES),
          highlights: sanitizeStringList(input.highlights, 8, 160),
          badges: sanitizeStringList(input.badges, 6, 40),
          imageUrl: sanitizeUrl(input.imageUrl, 600),
          sortOrder: Math.max(0, Math.min(10000, Number(input.sortOrder) || 0)),
          isPublic: Boolean(input.isPublic),
          updatedAt: serverTimestamp(),
        };
        if (snap && snap.exists()) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, { ...payload, ownerId: uid, createdAt: serverTimestamp() });
        }
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, refreshArchive]
  );

  const removeTimelineEvent = useCallback(
    async (id: string) => {
      requireAdminUid();
      try {
        await deleteDoc(doc(db, 'timeline', id));
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `timeline/${id}`);
      }
    },
    [isAdmin, refreshArchive]
  );

  const saveMemory = useCallback(
    async (
      input: Omit<MemoryItem, 'id' | 'ownerId' | 'isSeed' | 'imageUrl' | 'storagePath'> & {
        imageUrl?: string;
        storagePath?: string;
      },
      file?: File | null,
      existingId?: string
    ): Promise<{ storageFallbackWarning?: string }> => {
      const uid = requireAdminUid();
      const id = existingId || toDocId(`${input.title}-${Date.now()}`, 'memory');
      const path = `memories/${id}`;
      let finalImageUrl = sanitizeUrl(input.imageUrl || '', FIELD_LIMITS.IMAGE_URL);
      let finalStoragePath = sanitizeText(input.storagePath || '', 400);
      let storageFallbackWarning: string | undefined;

      if (file) {
        const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
        const objectPath = `memories/${uid}/${id}-${cleanName}`;
        try {
          const sRef = storageRef(storage, objectPath);
          await uploadBytes(sRef, file, { contentType: file.type || 'image/jpeg' });
          finalImageUrl = await getDownloadURL(sRef);
          finalStoragePath = objectPath;
        } catch (err) {
          console.warn('Firebase Storage upload failed:', err);
          storageFallbackWarning =
            'Direct file upload requires Firebase Storage rules/activation on your project. The memory entry was saved without the uploaded file — you can paste an HTTPS image URL anytime.';
        }
      }

      try {
        const ref = doc(db, 'memories', id);
        const snap = existingId ? await getDoc(ref) : null;
        const payload = {
          title: sanitizeText(input.title, FIELD_LIMITS.MEMORY_TITLE),
          description: sanitizeText(input.description, FIELD_LIMITS.MEMORY_DESC),
          notes: sanitizeText(input.notes, FIELD_LIMITS.MEMORY_NOTES),
          category: input.category,
          month: sanitizeText(input.month, 40),
          year: Math.max(2020, Math.min(2035, Number(input.year) || 2026)),
          imageUrl: finalImageUrl,
          storagePath: finalStoragePath,
          tags: sanitizeStringList(input.tags, 8, 40),
          isPublic: Boolean(input.isPublic),
          updatedAt: serverTimestamp(),
        };
        if (snap && snap.exists()) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, { ...payload, ownerId: uid, createdAt: serverTimestamp() });
        }
        await refreshArchive();
        return { storageFallbackWarning };
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, refreshArchive]
  );

  const removeMemory = useCallback(
    async (item: MemoryItem) => {
      requireAdminUid();
      try {
        if (item.storagePath) {
          try {
            await deleteObject(storageRef(storage, item.storagePath));
          } catch {
            // ignore missing object
          }
        }
        await deleteDoc(doc(db, 'memories', item.id));
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `memories/${item.id}`);
      }
    },
    [isAdmin, refreshArchive]
  );

  const saveGoal = useCallback(
    async (input: Omit<GoalItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => {
      const uid = requireAdminUid();
      const id = existingId || toDocId(input.title, 'goal');
      const path = `goals/${id}`;
      const progress = Math.max(0, Math.min(100, Math.round(Number(input.progress) || 0)));
      try {
        const ref = doc(db, 'goals', id);
        const snap = existingId ? await getDoc(ref) : null;
        const payload = {
          category: input.category,
          title: sanitizeText(input.title, FIELD_LIMITS.GOAL_TITLE),
          description: sanitizeText(input.description, FIELD_LIMITS.GOAL_DESC),
          progress,
          completed: Boolean(input.completed || progress >= 100),
          targetMonth: sanitizeText(input.targetMonth, 40),
          milestones: sanitizeStringList(input.milestones, 8, 140),
          sortOrder: Math.max(0, Math.min(10000, Number(input.sortOrder) || 0)),
          isPublic: Boolean(input.isPublic),
          updatedAt: serverTimestamp(),
        };
        if (snap && snap.exists()) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, { ...payload, ownerId: uid, createdAt: serverTimestamp() });
        }
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, refreshArchive]
  );

  const updateGoalProgress = useCallback(
    async (goal: GoalItem, progress: number, completed: boolean) => {
      const uid = requireAdminUid();
      const clamped = Math.max(0, Math.min(100, Math.round(progress)));
      const nextCompleted = completed || clamped >= 100;
      const path = `goals/${goal.id}`;
      try {
        const ref = doc(db, 'goals', goal.id);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            progress: clamped,
            completed: nextCompleted,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            category: goal.category,
            title: sanitizeText(goal.title, FIELD_LIMITS.GOAL_TITLE),
            description: sanitizeText(goal.description, FIELD_LIMITS.GOAL_DESC),
            progress: clamped,
            completed: nextCompleted,
            targetMonth: sanitizeText(goal.targetMonth, 40),
            milestones: sanitizeStringList(goal.milestones, 8, 140),
            sortOrder: goal.sortOrder,
            isPublic: goal.isPublic,
            ownerId: uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, refreshArchive]
  );

  const removeGoal = useCallback(
    async (id: string) => {
      requireAdminUid();
      try {
        await deleteDoc(doc(db, 'goals', id));
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `goals/${id}`);
      }
    },
    [isAdmin, refreshArchive]
  );

  const saveTechnology = useCallback(
    async (input: Omit<TechnologyItem, 'id' | 'ownerId' | 'isSeed'>, existingId?: string) => {
      const uid = requireAdminUid();
      const id = existingId || toDocId(input.name, 'tech');
      const path = `technologies/${id}`;
      try {
        const ref = doc(db, 'technologies', id);
        const snap = existingId ? await getDoc(ref) : null;
        const payload = {
          name: sanitizeText(input.name, FIELD_LIMITS.TECH_NAME),
          category: input.category,
          focusArea: sanitizeText(input.focusArea, 100),
          note: sanitizeText(input.note, FIELD_LIMITS.TECH_NOTE),
          sortOrder: Math.max(0, Math.min(10000, Number(input.sortOrder) || 0)),
          isPublic: Boolean(input.isPublic),
          updatedAt: serverTimestamp(),
        };
        if (snap && snap.exists()) {
          await updateDoc(ref, payload);
        } else {
          await setDoc(ref, { ...payload, ownerId: uid, createdAt: serverTimestamp() });
        }
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, refreshArchive]
  );

  const removeTechnology = useCallback(
    async (id: string) => {
      requireAdminUid();
      try {
        await deleteDoc(doc(db, 'technologies', id));
        await refreshArchive();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `technologies/${id}`);
      }
    },
    [isAdmin, refreshArchive]
  );

  const submitContactMessage = useCallback(
    async (input: {
      senderName: string;
      senderEmail: string;
      subject: string;
      body: string;
    }) => {
      const senderName = sanitizeText(input.senderName, FIELD_LIMITS.NAME);
      const senderEmail = sanitizeText(input.senderEmail, FIELD_LIMITS.EMAIL);
      const subject = sanitizeText(input.subject, FIELD_LIMITS.SUBJECT);
      const body = sanitizeText(input.body, FIELD_LIMITS.MESSAGE_BODY);

      if (!senderName || !subject || !body) {
        throw new Error('Please fill in your name, subject, and message.');
      }
      if (!isValidEmail(senderEmail)) {
        throw new Error('Please enter a valid email address.');
      }

      const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const path = `messages/${id}`;
      try {
        await setDoc(doc(db, 'messages', id), {
          senderName,
          senderEmail,
          subject,
          body,
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    []
  );

  const markMessageRead = useCallback(
    async (id: string, read: boolean) => {
      requireAdminUid();
      try {
        await updateDoc(doc(db, 'messages', id), { read });
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read } : m)));
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
      }
    },
    [isAdmin]
  );

  const removeMessage = useCallback(
    async (id: string) => {
      requireAdminUid();
      try {
        await deleteDoc(doc(db, 'messages', id));
        setMessages((prev) => prev.filter((m) => m.id !== id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
      }
    },
    [isAdmin]
  );

  const value = useMemo<ArchiveContextValue>(
    () => ({
      theme,
      toggleTheme,
      user,
      authReady,
      isAdmin,
      signInAdmin,
      signOutAdmin,
      loadingData,
      dataError,
      hasSyncedDocs,
      profile,
      projects,
      achievements,
      timeline,
      memories,
      goals,
      technologies,
      messages,
      refreshArchive,
      syncStarterToFirestore,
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
      updateGoalProgress,
      removeGoal,
      saveTechnology,
      removeTechnology,
      submitContactMessage,
      markMessageRead,
      removeMessage,
    }),
    [
      theme,
      toggleTheme,
      user,
      authReady,
      isAdmin,
      signInAdmin,
      signOutAdmin,
      loadingData,
      dataError,
      hasSyncedDocs,
      profile,
      projects,
      achievements,
      timeline,
      memories,
      goals,
      technologies,
      messages,
      refreshArchive,
      syncStarterToFirestore,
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
      updateGoalProgress,
      removeGoal,
      saveTechnology,
      removeTechnology,
      submitContactMessage,
      markMessageRead,
      removeMessage,
    ]
  );

  return <ArchiveContext.Provider value={value}>{children}</ArchiveContext.Provider>;
};

export function useArchive(): ArchiveContextValue {
  const ctx = useContext(ArchiveContext);
  if (!ctx) throw new Error('useArchive must be used inside ArchiveProvider');
  return ctx;
}
