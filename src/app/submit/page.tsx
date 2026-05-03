'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import AudioRecorder from '@/components/AudioRecorder';
import type { SubmitFormData } from '@/lib/types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const LANGUAGES = [
  'English',
  'French',
  'Portuguese',
  'Arabic',
  'Swahili',
  'Hausa',
  'Yoruba',
  'Igbo',
  'Amharic',
  'Zulu',
  'Xhosa',
  'Twi',
  'Wolof',
  'Somali',
  'Shona',
  'Lingala',
  'Other',
];

const INITIAL_FORM: SubmitFormData = {
  full_name: '',
  email: '',
  phone: '',
  country: '',
  state_city: '',
  age_range: '',
  story_title: '',
  story_language: '',
  original_text: '',
  audio_blob: null,
  audio_file: null,
  consent_original: false,
  consent_rules: false,
  consent_publish: false,
};

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function StepIndicator({
  step,
  total,
  title,
}: {
  step: number;
  total: number;
  title: string;
}) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-1">
        <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">
          Step {step} of {total}
        </p>
      </div>
      <h2 className="text-2xl font-black text-brand-green">{title}</h2>
      {/* Progress bar */}
      <div className="mt-3 h-1 bg-gray-200 rounded-full">
        <div
          className="h-1 bg-brand-green rounded-full transition-all duration-300"
          style={{ width: `${(step / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

function Checkbox({
  id,
  checked,
  onChange,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className="flex items-start gap-3 cursor-pointer group"
    >
      <div className="relative mt-0.5 flex-shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
            checked
              ? 'bg-brand-green border-brand-green'
              : 'border-gray-300 bg-white'
          }`}
        >
          {checked && (
            <svg
              className="w-4 h-4 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          )}
        </div>
      </div>
      <span className="text-sm text-gray-700 leading-relaxed">{children}</span>
    </label>
  );
}

// ---------------------------------------------------------------------------
// Main form (inner — uses useSearchParams, wrapped in Suspense below)
// ---------------------------------------------------------------------------

function SubmitFormContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const submissionType =
    (searchParams.get('type') as 'text' | 'audio') || 'text';

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<SubmitFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof SubmitFormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // ---- helpers ----

  const set = <K extends keyof SubmitFormData>(key: K, val: SubmitFormData[K]) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const clearError = (key: keyof SubmitFormData) =>
    setErrors((prev) => ({ ...prev, [key]: undefined }));

  // ---- validation ----

  const validateStep1 = (): boolean => {
    const e: typeof errors = {};
    if (!form.full_name.trim()) e.full_name = 'Required';
    if (!form.email.trim() || !/^\S+@\S+\.\S+$/.test(form.email))
      e.email = 'Valid email required';
    if (!form.country.trim()) e.country = 'Required';
    if (!form.state_city.trim()) e.state_city = 'Required';
    if (!form.age_range) e.age_range = 'Required';
    if (!form.story_title.trim()) e.story_title = 'Required';
    if (!form.story_language) e.story_language = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = (): boolean => {
    if (submissionType === 'text') {
      if (form.original_text.trim().length < 30) {
        setErrors({ original_text: 'Please write at least 30 characters.' });
        return false;
      }
    } else {
      if (!form.audio_blob && !form.audio_file) {
        setErrors({ audio_blob: 'Please record or upload an audio file.' } as never);
        return false;
      }
    }
    setErrors({});
    return true;
  };

  const validateStep3 = (): boolean => {
    if (!form.consent_original || !form.consent_rules || !form.consent_publish) {
      setApiError('Please check all three consent boxes to continue.');
      return false;
    }
    setApiError(null);
    return true;
  };

  // ---- navigation ----

  const goNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    setStep((s) => s + 1);
    window.scrollTo(0, 0);
  };

  const goBack = () => {
    setStep((s) => s - 1);
    setApiError(null);
    window.scrollTo(0, 0);
  };

  // ---- submit ----

  const handleSubmit = async () => {
    if (!validateStep3()) return;
    setSubmitting(true);
    setApiError(null);

    try {
      const data = new FormData();
      data.append('full_name', form.full_name.trim());
      data.append('email', form.email.trim().toLowerCase());
      data.append('phone', form.phone.trim());
      data.append('country', form.country.trim());
      data.append('state_city', form.state_city.trim());
      data.append('age_range', form.age_range);
      data.append('story_title', form.story_title.trim());
      data.append('story_language', form.story_language);
      data.append('submission_type', submissionType);
      data.append('consent_original', String(form.consent_original));
      data.append('consent_rules', String(form.consent_rules));
      data.append('consent_publish', String(form.consent_publish));

      if (submissionType === 'text') {
        data.append('original_text', form.original_text);
      } else {
        const audio = form.audio_blob || form.audio_file;
        if (audio) {
          const ext = audio instanceof File ? audio.name.split('.').pop() || 'webm' : 'webm';
          data.append('audio_file', audio, `recording.${ext}`);
        }
      }

      const res = await fetch('/api/submit', { method: 'POST', body: data });
      const json = await res.json();

      if (!res.ok) {
        setApiError(json.error || 'Something went wrong. Please try again.');
        return;
      }

      router.push('/thank-you');
    } catch {
      setApiError('Network error. Check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ---- render ----

  return (
    <main className="min-h-screen bg-brand-cream">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-brand-cream border-b border-gray-100 px-4 py-3 flex items-center gap-3">
        {step > 1 ? (
          <button
            onClick={goBack}
            className="p-1 text-gray-600 text-xl leading-none"
            aria-label="Go back"
          >
            ‹
          </button>
        ) : (
          <Link href="/" className="p-1 text-gray-600 text-xl leading-none" aria-label="Home">
            ‹
          </Link>
        )}
        <p className="font-semibold text-gray-800 text-sm">
          {submissionType === 'text' ? 'Write Your Story' : 'Record Your Story'}
        </p>
      </header>

      <div className="px-5 py-6 max-w-md mx-auto">
        {/* -------------------------------------------------------- */}
        {/* Step 1 — Details                                          */}
        {/* -------------------------------------------------------- */}
        {step === 1 && (
          <div>
            <StepIndicator step={1} total={3} title="Tell us about you" />

            <div className="space-y-4">
              <div>
                <label className="form-label">Your Name *</label>
                <input
                  className={`input-field ${errors.full_name ? 'border-red-400' : ''}`}
                  placeholder="e.g. Amina Kofi"
                  value={form.full_name}
                  onChange={(e) => { set('full_name', e.target.value); clearError('full_name'); }}
                />
                {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name}</p>}
              </div>

              <div>
                <label className="form-label">Email Address *</label>
                <input
                  className={`input-field ${errors.email ? 'border-red-400' : ''}`}
                  type="email"
                  placeholder="e.g. amina@example.com"
                  value={form.email}
                  onChange={(e) => { set('email', e.target.value); clearError('email'); }}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="form-label">WhatsApp / Phone</label>
                <input
                  className="input-field"
                  type="tel"
                  placeholder="e.g. +234 812 345 6789"
                  value={form.phone}
                  onChange={(e) => set('phone', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="form-label">Country *</label>
                  <input
                    className={`input-field ${errors.country ? 'border-red-400' : ''}`}
                    placeholder="e.g. Nigeria"
                    value={form.country}
                    onChange={(e) => { set('country', e.target.value); clearError('country'); }}
                  />
                  {errors.country && <p className="text-red-500 text-xs mt-1">{errors.country}</p>}
                </div>
                <div>
                  <label className="form-label">State / City *</label>
                  <input
                    className={`input-field ${errors.state_city ? 'border-red-400' : ''}`}
                    placeholder="e.g. Lagos"
                    value={form.state_city}
                    onChange={(e) => { set('state_city', e.target.value); clearError('state_city'); }}
                  />
                  {errors.state_city && <p className="text-red-500 text-xs mt-1">{errors.state_city}</p>}
                </div>
              </div>

              <div>
                <label className="form-label">Age Range *</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['under_18', '18_plus'] as const).map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => { set('age_range', val); clearError('age_range'); }}
                      className={`py-3 rounded-xl border-2 font-semibold text-sm transition-all ${
                        form.age_range === val
                          ? 'bg-brand-green text-white border-brand-green'
                          : 'border-gray-200 text-gray-700 bg-white'
                      }`}
                    >
                      {val === 'under_18' ? 'Under 18' : '18+'}
                    </button>
                  ))}
                </div>
                {errors.age_range && <p className="text-red-500 text-xs mt-1">{errors.age_range}</p>}
              </div>

              <div>
                <label className="form-label">Story Title *</label>
                <input
                  className={`input-field ${errors.story_title ? 'border-red-400' : ''}`}
                  placeholder="Give your story a title"
                  value={form.story_title}
                  onChange={(e) => { set('story_title', e.target.value); clearError('story_title'); }}
                />
                {errors.story_title && <p className="text-red-500 text-xs mt-1">{errors.story_title}</p>}
              </div>

              <div>
                <label className="form-label">Story Language *</label>
                <select
                  className={`input-field ${errors.story_language ? 'border-red-400' : ''}`}
                  value={form.story_language}
                  onChange={(e) => { set('story_language', e.target.value); clearError('story_language'); }}
                >
                  <option value="">Select language</option>
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
                {errors.story_language && <p className="text-red-500 text-xs mt-1">{errors.story_language}</p>}
              </div>
            </div>

            <button className="btn-primary mt-8" onClick={goNext}>
              Next →
            </button>
          </div>
        )}

        {/* -------------------------------------------------------- */}
        {/* Step 2 — Story content                                    */}
        {/* -------------------------------------------------------- */}
        {step === 2 && (
          <div>
            <StepIndicator
              step={2}
              total={3}
              title={submissionType === 'text' ? 'Write your story' : 'Record your story'}
            />

            {submissionType === 'text' ? (
              <div>
                <label className="form-label">Your Story *</label>
                <textarea
                  className={`input-field resize-none ${errors.original_text ? 'border-red-400' : ''}`}
                  rows={12}
                  placeholder="Start writing your story here…"
                  value={form.original_text}
                  onChange={(e) => { set('original_text', e.target.value); clearError('original_text'); }}
                />
                <div className="flex justify-between mt-1">
                  {errors.original_text ? (
                    <p className="text-red-500 text-xs">{errors.original_text}</p>
                  ) : (
                    <span />
                  )}
                  <p className="text-xs text-gray-400 ml-auto">
                    {form.original_text.length} characters
                  </p>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-gray-500 text-sm mb-4">
                  Tap the mic to start recording. Speak clearly and take your time.
                </p>
                <AudioRecorder
                  hasAudio={!!form.audio_blob || !!form.audio_file}
                  onRecordingComplete={(blob) => {
                    set('audio_blob', blob);
                    set('audio_file', null);
                    setErrors({});
                  }}
                  onFileSelected={(file) => {
                    set('audio_file', file);
                    set('audio_blob', null);
                    setErrors({});
                  }}
                />
                {'audio_blob' in errors && (
                  <p className="text-red-500 text-sm mt-2">
                    Please record or upload an audio file.
                  </p>
                )}
              </div>
            )}

            <button className="btn-primary mt-8" onClick={goNext}>
              Review My Story →
            </button>
          </div>
        )}

        {/* -------------------------------------------------------- */}
        {/* Step 3 — Review + Consent                                 */}
        {/* -------------------------------------------------------- */}
        {step === 3 && (
          <div>
            <StepIndicator step={3} total={3} title="Review your story" />

            {/* Summary card */}
            <div className="card space-y-3 mb-6">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Story Title</p>
                <p className="font-bold text-gray-900">{form.story_title}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Submitted by</p>
                <p className="text-gray-800">{form.full_name}</p>
                <p className="text-gray-500 text-sm">{form.email}</p>
                <p className="text-gray-500 text-sm">{form.state_city}, {form.country}</p>
              </div>
              <div className="flex gap-4">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Language</p>
                  <p className="text-gray-800">{form.story_language}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Type</p>
                  <p className="text-gray-800 capitalize">{submissionType}</p>
                </div>
              </div>

              {submissionType === 'text' && form.original_text && (
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">Your Story</p>
                  <p className="text-gray-700 text-sm leading-relaxed line-clamp-4">
                    {form.original_text}
                  </p>
                </div>
              )}

              {submissionType === 'audio' && (form.audio_blob || form.audio_file) && (
                <div className="flex items-center gap-2 bg-green-50 rounded-xl p-3">
                  <span className="text-xl">🎙️</span>
                  <p className="text-sm text-green-800 font-medium">Audio recording attached</p>
                </div>
              )}
            </div>

            {/* Consent */}
            <div className="card space-y-4 mb-6">
              <p className="font-bold text-gray-900 text-sm">Before you submit, please confirm:</p>

              <Checkbox
                id="consent_original"
                checked={form.consent_original}
                onChange={(v) => set('consent_original', v)}
              >
                I confirm this is my original story and I have not copied it from anyone else.
              </Checkbox>

              <Checkbox
                id="consent_rules"
                checked={form.consent_rules}
                onChange={(v) => set('consent_rules', v)}
              >
                I agree to the African Stories contest rules.
              </Checkbox>

              <Checkbox
                id="consent_publish"
                checked={form.consent_publish}
                onChange={(v) => set('consent_publish', v)}
              >
                I allow African Stories to publish, edit, translate, transcribe, promote, and
                reuse my story.
              </Checkbox>
            </div>

            {apiError && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm mb-4">
                {apiError}
              </div>
            )}

            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? 'Submitting…' : 'Submit Story'}
            </button>

            <button className="btn-secondary mt-3" onClick={goBack}>
              Edit Story
            </button>

            <p className="text-center text-xs text-gray-400 mt-4">
              By submitting, you agree to our Terms.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

// ---------------------------------------------------------------------------
// Page export — wraps inner component in Suspense (required for useSearchParams)
// ---------------------------------------------------------------------------

export default function SubmitPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-brand-cream flex items-center justify-center">
          <p className="text-gray-400">Loading…</p>
        </div>
      }
    >
      <SubmitFormContent />
    </Suspense>
  );
}
