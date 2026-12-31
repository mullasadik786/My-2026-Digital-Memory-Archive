import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Github, Send } from 'lucide-react';
import { useArchive } from '../context/ArchiveContext';
import { FIELD_LIMITS } from '../types/archive';

export const ContactPage: React.FC = () => {
  const { profile, submitContactMessage } = useArchive();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);
    setSubmitting(true);
    try {
      await submitContactMessage({ senderName, senderEmail, subject, body });
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setBody('');
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
            Get in Touch
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Contact
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Whether you want to talk about BharatSathi AI, AI Scam Shield, Google Cloud learning, Salesforce development, or collaborating in 2027, send a message directly to my archive inbox.
          </p>

          <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] space-y-3 text-sm">
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400"
            >
              <Github className="w-4 h-4" />
              github.com/mullasadik786
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Messages submitted through this form are private and visible only to the archive owner inside the protected Admin Dashboard.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="archive-surface rounded-2xl p-6 sm:p-8 space-y-5">
            {submitted && (
              <div className="flex items-start gap-2.5 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 text-sm text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Your message has been delivered to {profile.name}'s private inbox.</span>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.NAME}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#080D1B] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={FIELD_LIMITS.EMAIL}
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#080D1B] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-subject" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                maxLength={FIELD_LIMITS.SUBJECT}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#080D1B] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-body" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Message
              </label>
              <textarea
                id="contact-body"
                required
                rows={5}
                maxLength={FIELD_LIMITS.MESSAGE_BODY}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-[#080D1B] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
