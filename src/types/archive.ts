export type NavRoute =
  | 'overview'
  | 'achievements'
  | 'projects'
  | 'timeline'
  | 'vault'
  | 'technologies'
  | 'vision'
  | 'contact'
  | 'admin'
  | 'share'
  | 'not-found';

export type ProjectCategory =
  | 'AI & Gemini'
  | 'Security & Codex'
  | 'Sustainability'
  | 'Future Experiments'
  | 'Cloud & Web';

export type ProjectStatus = 'Live' | 'In Progress' | 'Exploring' | 'Planned';

export type MemoryCategory =
  | 'Photograph'
  | 'Certificate'
  | 'Screenshot'
  | 'Moment'
  | 'Milestone';

export type GoalCategory =
  | 'Career'
  | 'Technology'
  | 'Projects'
  | 'Personal Growth';

export type TechCategory =
  | 'Currently Learning'
  | 'Used in Projects'
  | 'Exploring Next';

export interface ArchiveProfile {
  id: string;
  name: string;
  appTitle: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  intro: string;
  githubUrl: string;
  visionTitle: string;
  motto: string;
  finalMessage: string;
  isPublic: boolean;
  ownerId: string;
  isSeed?: boolean;
}

export interface ProjectItem {
  id: string;
  title: string;
  summary: string;
  description: string;
  category: ProjectCategory;
  status: ProjectStatus;
  techStack: string[];
  highlights: string[];
  githubUrl: string;
  liveUrl: string;
  evidenceUrl: string;
  imageUrl: string;
  featured: boolean;
  sortOrder: number;
  isPublic: boolean;
  ownerId: string;
  isSeed?: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  metricLabel: string;
  metricValue: string;
  highlights: string[];
  projectTitle: string;
  githubUrl: string;
  liveUrl: string;
  evidenceUrl: string;
  iconName: string;
  sortOrder: number;
  isPublic: boolean;
  ownerId: string;
  isSeed?: boolean;
}

export interface TimelineEventItem {
  id: string;
  period: string;
  title: string;
  summary: string;
  notes: string;
  highlights: string[];
  badges: string[];
  imageUrl: string;
  sortOrder: number;
  isPublic: boolean;
  ownerId: string;
  isSeed?: boolean;
}

export interface MemoryItem {
  id: string;
  title: string;
  description: string;
  notes: string;
  category: MemoryCategory;
  month: string;
  year: number;
  imageUrl: string;
  storagePath: string;
  tags: string[];
  isPublic: boolean;
  ownerId: string;
  isSeed?: boolean;
}

export interface GoalItem {
  id: string;
  category: GoalCategory;
  title: string;
  description: string;
  progress: number;
  completed: boolean;
  targetMonth: string;
  milestones: string[];
  sortOrder: number;
  isPublic: boolean;
  ownerId: string;
  isSeed?: boolean;
}

export interface TechnologyItem {
  id: string;
  name: string;
  category: TechCategory;
  focusArea: string;
  note: string;
  sortOrder: number;
  isPublic: boolean;
  ownerId: string;
  isSeed?: boolean;
}

export interface ContactMessageItem {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  read: boolean;
  createdAt?: unknown;
}

export const FIELD_LIMITS = {
  NAME: 100,
  APP_TITLE: 120,
  TAGLINE: 200,
  HERO_TITLE: 160,
  HERO_SUBTITLE: 400,
  INTRO: 1200,
  URL: 400,
  IMAGE_URL: 800,
  PROJECT_TITLE: 120,
  PROJECT_SUMMARY: 280,
  PROJECT_DESC: 2500,
  ACH_TITLE: 140,
  ACH_DESC: 1200,
  TIMELINE_NOTES: 1500,
  MEMORY_TITLE: 140,
  MEMORY_DESC: 800,
  MEMORY_NOTES: 2000,
  GOAL_TITLE: 160,
  GOAL_DESC: 800,
  TECH_NAME: 80,
  TECH_NOTE: 300,
  MESSAGE_BODY: 2000,
  EMAIL: 160,
  SUBJECT: 160,
} as const;

export const MONTHS_LIST = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  '2026 Overview',
] as const;

export const BOOTSTRAPPED_ADMIN_EMAIL = 'shaikmullasadik01@gmail.com';
