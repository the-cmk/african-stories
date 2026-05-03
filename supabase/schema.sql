-- ============================================================
-- African Stories — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Submissions table
CREATE TABLE IF NOT EXISTS submissions (
  id               UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at       TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  -- Submitter info
  full_name        TEXT        NOT NULL,
  email            TEXT        NOT NULL,
  phone            TEXT,
  country          TEXT        NOT NULL,
  state_city       TEXT        NOT NULL,
  age_range        TEXT        NOT NULL CHECK (age_range IN ('under_18', '18_plus')),

  -- Story metadata
  story_title      TEXT        NOT NULL,
  story_language   TEXT        NOT NULL,
  submission_type  TEXT        NOT NULL CHECK (submission_type IN ('text', 'audio')),

  -- Story content
  original_text    TEXT,
  audio_file_url   TEXT,

  -- AI processing fields (populated by n8n / backend jobs)
  raw_transcript   TEXT,
  cleaned_story    TEXT,
  english_translation TEXT,
  originality_score   NUMERIC(4, 2),
  originality_reason  TEXT,

  -- Workflow status
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN (
      'new', 'transcribed', 'cleaned', 'translated',
      'scored', 'shortlisted', 'winner', 'rejected'
    )),

  -- Consent
  consent_original BOOLEAN NOT NULL DEFAULT FALSE,
  consent_rules    BOOLEAN NOT NULL DEFAULT FALSE,
  consent_publish  BOOLEAN NOT NULL DEFAULT FALSE,

  -- Weekly uniqueness key — format: YYYY-WW (ISO week)
  week_key         TEXT NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_submissions_email_week
  ON submissions (email, week_key);

CREATE INDEX IF NOT EXISTS idx_submissions_status
  ON submissions (status);

CREATE INDEX IF NOT EXISTS idx_submissions_created_at
  ON submissions (created_at DESC);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- Anyone can insert (public submission form)
CREATE POLICY "public_insert" ON submissions
  FOR INSERT TO anon
  WITH CHECK (true);

-- Only service role can read / update (admin dashboard + n8n)
CREATE POLICY "service_select" ON submissions
  FOR SELECT TO service_role
  USING (true);

CREATE POLICY "service_update" ON submissions
  FOR UPDATE TO service_role
  USING (true);

-- ============================================================
-- Storage bucket for audio files
-- ============================================================
-- Run in Supabase Dashboard > Storage > New bucket:
--   Name: audio-stories
--   Public: true  (so audio URLs work in admin player)
--
-- Then add this storage policy (Storage > Policies > audio-stories):
--   INSERT for anon:   true   (allow public uploads)
--   SELECT for public: true   (allow public playback)
--
-- Or run via SQL:
INSERT INTO storage.buckets (id, name, public)
VALUES ('audio-stories', 'audio-stories', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "anon_upload_audio" ON storage.objects
  FOR INSERT TO anon
  WITH CHECK (bucket_id = 'audio-stories');

CREATE POLICY "public_read_audio" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'audio-stories');
