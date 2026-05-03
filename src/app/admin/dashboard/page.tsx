'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { Submission, SubmissionStatus } from '@/lib/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STATUS_BADGE: Record<SubmissionStatus, string> = {
  new: 'bg-yellow-100 text-yellow-800',
  transcribed: 'bg-blue-100 text-blue-800',
  cleaned: 'bg-cyan-100 text-cyan-800',
  translated: 'bg-purple-100 text-purple-800',
  scored: 'bg-indigo-100 text-indigo-800',
  shortlisted: 'bg-orange-100 text-orange-800',
  winner: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const ALL_STATUSES: SubmissionStatus[] = [
  'new',
  'transcribed',
  'cleaned',
  'translated',
  'scored',
  'shortlisted',
  'winner',
  'rejected',
];

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ---------------------------------------------------------------------------
// Submission card
// ---------------------------------------------------------------------------

function SubmissionCard({
  sub,
  onStatusChange,
}: {
  sub: Submission;
  onStatusChange: (id: string, status: SubmissionStatus) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);

  const handleStatusChange = async (newStatus: SubmissionStatus) => {
    setUpdating(true);
    await onStatusChange(sub.id, newStatus);
    setUpdating(false);
  };

  return (
    <div className="card mb-4">
      {/* Header row */}
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-white font-bold flex-shrink-0 text-sm">
          {sub.full_name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-bold text-gray-900 truncate">{sub.story_title}</p>
              <p className="text-sm text-gray-600 truncate">{sub.full_name}</p>
              <p className="text-xs text-gray-400 truncate">
                {sub.email} · {sub.state_city}, {sub.country}
              </p>
            </div>
            <span
              className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${
                STATUS_BADGE[sub.status]
              }`}
            >
              {sub.status}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full capitalize">
              {sub.submission_type}
            </span>
            <span className="text-xs text-gray-400">{formatDate(sub.created_at)}</span>
          </div>
        </div>
      </div>

      {/* Expand / collapse */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="mt-3 w-full text-xs text-brand-green font-semibold uppercase tracking-wide text-left"
      >
        {expanded ? '▲ Hide details' : '▼ View details'}
      </button>

      {expanded && (
        <div className="mt-4 space-y-4 border-t border-gray-100 pt-4">
          {/* Contact */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Phone</p>
              <p className="text-gray-700">{sub.phone || '—'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Age</p>
              <p className="text-gray-700">{sub.age_range === 'under_18' ? 'Under 18' : '18+'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Language</p>
              <p className="text-gray-700">{sub.story_language}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Week</p>
              <p className="text-gray-700">{sub.week_key}</p>
            </div>
          </div>

          {/* Story text */}
          {sub.original_text && (
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">
                Original Story
              </p>
              <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-3 whitespace-pre-wrap">
                {sub.original_text}
              </p>
            </div>
          )}

          {/* Audio */}
          {sub.audio_file_url && (
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">
                Audio Recording
              </p>
              <audio controls src={sub.audio_file_url} className="w-full" />
            </div>
          )}

          {/* AI fields */}
          {sub.raw_transcript && (
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">
                Transcript
              </p>
              <p className="text-sm text-gray-700 bg-blue-50 rounded-xl p-3 whitespace-pre-wrap">
                {sub.raw_transcript}
              </p>
            </div>
          )}

          {sub.cleaned_story && (
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">
                Cleaned Story
              </p>
              <p className="text-sm text-gray-700 bg-cyan-50 rounded-xl p-3 whitespace-pre-wrap">
                {sub.cleaned_story}
              </p>
            </div>
          )}

          {sub.english_translation && (
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">
                English Translation
              </p>
              <p className="text-sm text-gray-700 bg-purple-50 rounded-xl p-3 whitespace-pre-wrap">
                {sub.english_translation}
              </p>
            </div>
          )}

          {sub.originality_score !== null && (
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-0.5">
                  Originality Score
                </p>
                <p className="text-2xl font-black text-brand-green">{sub.originality_score}/10</p>
              </div>
              {sub.originality_reason && (
                <p className="text-sm text-gray-600 flex-1 italic">{sub.originality_reason}</p>
              )}
            </div>
          )}

          {/* Status update */}
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">
              Update Status
            </p>
            <select
              value={sub.status}
              onChange={(e) => handleStatusChange(e.target.value as SubmissionStatus)}
              disabled={updating}
              className="input-field text-sm"
            >
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s}
                </option>
              ))}
            </select>
            {updating && (
              <p className="text-xs text-gray-400 mt-1">Updating…</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard page
// ---------------------------------------------------------------------------

export default function AdminDashboard() {
  const router = useRouter();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filter !== 'all') params.set('status', filter);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/admin/submissions?${params}`);

      if (res.status === 401) {
        router.push('/admin');
        return;
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSubmissions(data.submissions);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load submissions.');
    } finally {
      setLoading(false);
    }
  }, [filter, search, router]);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleStatusChange = async (id: string, status: SubmissionStatus) => {
    await fetch(`/api/admin/submissions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    // Optimistic update
    setSubmissions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s)),
    );
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin');
  };

  const countByStatus = (s: string) =>
    submissions.filter((x) => x.status === s).length;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Topbar */}
      <header className="bg-brand-green text-white px-4 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <span className="text-xl">🌍</span>
          <div>
            <p className="font-bold text-sm leading-none">African Stories Admin</p>
            <p className="text-green-300 text-xs">{submissions.length} total submissions</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="text-green-300 text-sm font-medium border border-green-600 rounded-xl px-3 py-1.5"
        >
          Logout
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Status filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
          {['all', ...ALL_STATUSES].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                filter === s
                  ? 'bg-brand-green text-white'
                  : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              {s === 'all' ? `All (${submissions.length})` : `${s} (${countByStatus(s)})`}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <input
            className="input-field pl-9"
            placeholder="Search by name, email, or title…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchSubmissions()}
          />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
        </div>

        {/* List */}
        {loading && (
          <div className="text-center py-12 text-gray-400">Loading submissions…</div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm mb-4">
            {error}
          </div>
        )}

        {!loading && !error && submissions.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400 text-lg">No submissions found.</p>
          </div>
        )}

        {!loading &&
          submissions.map((sub) => (
            <SubmissionCard
              key={sub.id}
              sub={sub}
              onStatusChange={handleStatusChange}
            />
          ))}
      </div>
    </main>
  );
}
