import { jsPDF } from 'jspdf';
import type {
  AchievementItem,
  ArchiveProfile,
  GoalItem,
  MemoryItem,
  ProjectItem,
  TechnologyItem,
  TimelineEventItem,
} from '../types/archive';

interface ExportPayload {
  profile: ArchiveProfile;
  achievements: AchievementItem[];
  projects: ProjectItem[];
  timeline: TimelineEventItem[];
  memories: MemoryItem[];
  technologies: TechnologyItem[];
  goals: GoalItem[];
}

export function generateArchivePdf(data: ExportPayload): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 52) {
      doc.addPage();
      y = 56;
    }
  };

  const addSectionHeading = (title: string) => {
    ensureSpace(44);
    y += 14;
    doc.setDrawColor(59, 130, 246);
    doc.setLineWidth(1.2);
    doc.line(margin, y, margin + 40, y);
    y += 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text(title, margin, y);
    y += 18;
  };

  const addWrapped = (text: string, size = 10, color: [number, number, number] = [51, 65, 85], bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    const lines = doc.splitTextToSize(text, contentWidth);
    ensureSpace(lines.length * (size + 4) + 6);
    doc.text(lines, margin, y);
    y += lines.length * (size + 4) + 4;
  };

  // Header band
  doc.setFillColor(6, 10, 20);
  doc.rect(0, 0, pageWidth, 148, 'F');
  doc.setTextColor(147, 197, 253);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('MY 2026 DIGITAL MEMORY ARCHIVE & 2027 VISION', margin, 44);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(data.profile.heroTitle, contentWidth);
  doc.text(titleLines, margin, 74);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(203, 213, 225);
  doc.text(`${data.profile.name}  •  ${data.profile.tagline}`, margin, 118);
  doc.setFontSize(9);
  doc.text(data.profile.githubUrl, margin, 134);

  y = 178;
  addWrapped(data.profile.intro, 10.5, [30, 41, 59]);

  // Achievements
  addSectionHeading('Verified 2026 Achievements');
  data.achievements.forEach((a) => {
    ensureSpace(56);
    addWrapped(`${a.title} — ${a.organization} (${a.period})`, 11, [15, 23, 42], true);
    if (a.metricValue) {
      addWrapped(`${a.metricLabel || 'Highlight'}: ${a.metricValue}`, 9.5, [37, 99, 235], true);
    }
    addWrapped(a.description, 9.5, [71, 85, 105]);
    if (a.githubUrl) addWrapped(`GitHub: ${a.githubUrl}`, 8.5, [100, 116, 139]);
    if (a.liveUrl) addWrapped(`Live Demo: ${a.liveUrl}`, 8.5, [100, 116, 139]);
    y += 4;
  });

  // Projects
  addSectionHeading('2026 Project Portfolio');
  data.projects.forEach((p) => {
    ensureSpace(56);
    addWrapped(`${p.title} [${p.status} · ${p.category}]`, 11, [15, 23, 42], true);
    addWrapped(p.summary, 9.5, [51, 65, 85]);
    if (p.techStack.length > 0) {
      addWrapped(`Stack: ${p.techStack.join(', ')}`, 8.5, [71, 85, 105]);
    }
    if (p.githubUrl) addWrapped(`Repo: ${p.githubUrl}`, 8.5, [100, 116, 139]);
    if (p.liveUrl) addWrapped(`Demo: ${p.liveUrl}`, 8.5, [100, 116, 139]);
    y += 4;
  });

  // Timeline
  addSectionHeading('Interactive 2026 Timeline');
  data.timeline.forEach((t) => {
    ensureSpace(44);
    addWrapped(`${t.period} — ${t.title}`, 10.5, [15, 23, 42], true);
    addWrapped(t.summary, 9.5, [71, 85, 105]);
    y += 3;
  });

  // Tech Journey
  addSectionHeading('Technology Journey');
  const techGroups: Array<'Used in Projects' | 'Currently Learning' | 'Exploring Next'> = [
    'Used in Projects',
    'Currently Learning',
    'Exploring Next',
  ];
  techGroups.forEach((group) => {
    const names = data.technologies.filter((t) => t.category === group).map((t) => t.name);
    if (names.length > 0) {
      addWrapped(`${group}: ${names.join(', ')}`, 9.5, [51, 65, 85]);
    }
  });

  // 2027 Vision Board
  addSectionHeading(data.profile.visionTitle);
  addWrapped(`Motto: "${data.profile.motto}"`, 10, [37, 99, 235], true);
  data.goals.forEach((g) => {
    ensureSpace(26);
    addWrapped(
      `[${g.category}] ${g.title} — ${g.progress}%${g.completed ? ' (Completed)' : ''}`,
      9.5,
      [30, 41, 59]
    );
  });

  // Memories count note
  addSectionHeading('Memory Vault Summary');
  addWrapped(`${data.memories.length} archived memory item(s) recorded in this archive.`, 9.5, [71, 85, 105]);

  // Final Message
  addSectionHeading('Closing Reflection');
  addWrapped(`"${data.profile.finalMessage}"`, 10.5, [15, 23, 42], true);

  // Footer pagination
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `${data.profile.appTitle}  ·  ${data.profile.name}  ·  Page ${i} of ${totalPages}`,
      margin,
      pageHeight - 24
    );
  }

  doc.save('Shaik-Mulla-Sadik-2026-Digital-Archive.pdf');
}
