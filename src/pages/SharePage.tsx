import React, { useState } from 'react';
import { Check, Copy, Download, Share2 } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { ARCHIVE_IMAGES } from '../data/seedArchive';
import { ArchiveImage } from '../components/ArchiveImage';

interface SharePageProps {
  onExportPdf: () => void;
}

export const SharePage: React.FC<SharePageProps> = ({ onExportPdf }) => {
  const { profile, achievements, projects, goals, technologies } = useArchive();
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/` : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: profile.appTitle,
          text: `${profile.heroTitle} — ${profile.name}`,
          url: shareUrl,
        });
      } catch {
        // user dismissed
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 space-y-10">
      <div className="space-y-3">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Shareable Capsule
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Share My 2026 Archive
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Send this link to mentors, recruiters, or fellow builders, or download a formatted PDF snapshot of the archive.
        </p>
      </div>

      {/* Preview Card */}
      <div className="archive-surface rounded-2xl overflow-hidden">
        <div className="aspect-[21/9] w-full overflow-hidden">
          <ArchiveImage
            src={ARCHIVE_IMAGES.hero}
            alt={profile.appTitle}
            fallbackTitle={profile.appTitle}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-7 space-y-5">
          <div>
            <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
              {profile.name} · {profile.tagline}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
              {profile.heroTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {profile.heroSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200 dark:border-white/[0.08] text-sm">
            <div>
              <p className="font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">148</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Arcade Points</p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{achievements.length}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Achievements</p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{projects.length}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Portfolio Tracks</p>
            </div>
            <div>
              <p className="font-mono text-xl font-semibold text-slate-900 dark:text-white tabular-nums">{goals.length}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">2027 Goals</p>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Core technologies featured: {technologies.slice(0, 7).map((t) => t.name).join(' · ')}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              aria-label="Shareable archive URL"
              className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#080D1B] text-xs font-mono text-slate-700 dark:text-slate-300"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-blue-600 text-white text-sm font-medium hover:bg-slate-800 dark:hover:bg-blue-500 whitespace-nowrap cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleNativeShare}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              Share via Device
            </button>
            <button
              type="button"
              onClick={onExportPdf}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-white/15 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download PDF Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
