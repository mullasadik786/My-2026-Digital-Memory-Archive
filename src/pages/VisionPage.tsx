import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Lock } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import type { GoalCategory, GoalItem, NavRoute } from '../types/archive';

interface VisionPageProps {
  onNavigate: (route: NavRoute) => void;
}

const CATEGORIES: Array<'All' | GoalCategory> = [
  'All',
  'Career',
  'Technology',
  'Projects',
  'Personal Growth',
];

export const VisionPage: React.FC<VisionPageProps> = ({ onNavigate }) => {
  const { profile, goals, isAdmin, updateGoalProgress } = useArchive();
  const [selectedCategory, setSelectedCategory] = useState<'All' | GoalCategory>('All');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [draftProgress, setDraftProgress] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleGoals = useMemo(() => {
    if (selectedCategory === 'All') return goals;
    return goals.filter((g) => g.category === selectedCategory);
  }, [goals, selectedCategory]);

  const stats = useMemo(() => {
    const total = goals.length;
    const completed = goals.filter((g) => g.completed || g.progress >= 100).length;
    const avg =
      total > 0 ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / total) : 0;
    return { total, completed, avg };
  }, [goals]);

  const handleSaveProgress = async (goal: GoalItem, nextProgress: number, nextCompleted: boolean) => {
    setSavingId(goal.id);
    setFeedback(null);
    try {
      await updateGoalProgress(goal, nextProgress, nextCompleted);
      setFeedback(`Updated "${goal.title}" to ${nextCompleted ? 100 : nextProgress}%.`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to save progress.');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 space-y-12">
      <div className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          2027 Vision Board
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white leading-tight">
          {profile.visionTitle}
        </h1>
        <p className="text-lg font-medium text-slate-700 dark:text-slate-200">
          “{profile.motto}”
        </p>
      </div>

      {/* Overall Progress Summary */}
      <div className="archive-surface rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Overall 2027 Roadmap Progress
            </h2>
            <p className="font-mono text-2xl font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
              {stats.avg}%
            </p>
          </div>
          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${stats.avg}%` }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-500"
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {stats.completed} of {stats.total} goals completed
          </p>
        </div>

        {!isAdmin && (
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] whitespace-nowrap cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            Owner sign-in to update progress
          </button>
        )}
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/25 text-sm text-blue-800 dark:text-blue-200">
          {feedback}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-200/70 dark:bg-white/[0.05] w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              selectedCategory === cat
                ? 'bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Goal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleGoals.map((goal) => {
          const sliderVal = draftProgress[goal.id] ?? goal.progress;
          const isDone = goal.completed || goal.progress >= 100;

          return (
            <motion.article
              layout
              key={goal.id}
              className="archive-surface rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {goal.category}
                    {goal.targetMonth ? ` · ${goal.targetMonth}` : ''}
                  </p>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    {isDone && (
                      <motion.span
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      </motion.span>
                    )}
                    {goal.progress}%
                  </span>
                </div>

                <h3
                  className={`font-display text-xl font-semibold ${
                    isDone
                      ? 'text-slate-500 dark:text-slate-400 line-through'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {goal.title}
                </h3>

                {goal.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {goal.description}
                  </p>
                )}

                <div className="h-2 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isDone
                        ? 'bg-emerald-500'
                        : 'bg-gradient-to-r from-blue-600 to-violet-500'
                    }`}
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>

                {goal.milestones.length > 0 && (
                  <ul className="pt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    {goal.milestones.map((m, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 w-1 h-1 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {isAdmin && (
                <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.08] space-y-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={sliderVal}
                      aria-label={`Progress for ${goal.title}`}
                      onChange={(e) =>
                        setDraftProgress((prev) => ({
                          ...prev,
                          [goal.id]: Number(e.target.value),
                        }))
                      }
                      className="flex-1 accent-blue-600"
                    />
                    <span className="font-mono text-xs w-10 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {sliderVal}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={savingId === goal.id}
                      onClick={() => handleSaveProgress(goal, sliderVal, sliderVal >= 100)}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-medium cursor-pointer"
                    >
                      {savingId === goal.id ? 'Saving...' : 'Save Progress'}
                    </button>
                    <button
                      type="button"
                      disabled={savingId === goal.id}
                      onClick={() => handleSaveProgress(goal, isDone ? 0 : 100, !isDone)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-white/15 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {isDone ? 'Reopen' : 'Mark Complete'}
                    </button>
                  </div>
                </div>
              )}
            </motion.article>
          );
        })}
      </div>
    </div>
  );
};
