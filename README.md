# African Stories

A mobile-first web app for collecting original African stories via text or audio recording. Built with **Next.js 14** + **Supabase**.

---

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 14 (App Router, TypeScript) |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| File Storage | Supabase Storage |
| Deployment | Vercel |
| AI Automation | n8n (connect later) |

---

## Local Setup

### 1. Clone and install

```bash
git clone https://github.com/the-cmk/african-stories.git
cd african-stories
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the full contents of `supabase/schema.sql`
3. The schema creates:
   - `submissions` table with all required fields
   - Row Level Security policies
   - `audio-stories` storage bucket (public)

### 3. Environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

```env
# From Supabase > Project Settings > API
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Admin dashboard credentials — choose strong values
ADMIN_PASSWORD=your-strong-password
ADMIN_TOKEN=a-long-random-secret-string
```

> **Security note:** `SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_TOKEN` are server-only. Never prefix them with `NEXT_PUBLIC_`.

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Pages

| Route | Description |
|---|---|
| `/` | Landing — choose write or record |
| `/submit?type=text` | Multi-step text submission form |
| `/submit?type=audio` | Multi-step audio submission form |
| `/thank-you` | Success screen |
| `/admin` | Admin login |
| `/admin/dashboard` | Admin submissions dashboard |

---

## Admin Dashboard

- Protected by HTTP-only cookie set on login
- Shows all submissions with expandable detail cards
- Audio playback inline
- Status update dropdown (per submission)
- Filter by status / search by name, email, title

Login at `/admin` using the password from `ADMIN_PASSWORD` env var.

---

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → import your repo
3. Add all env vars from `.env.example` in the Vercel dashboard (Settings → Environment Variables)
4. Deploy — Vercel auto-detects Next.js

---

## Weekly Submission Limit

One submission per email per ISO week (Monday–Sunday).
The `week_key` field stores the ISO year+week (e.g. `"2024-22"`).
On duplicate submission, the API returns a friendly error message.

---

## Audio File Limits

- Max file size: ~50 MB (configured in `next.config.ts`)
- Accepted formats: WebM (recorded), MP3, WAV, M4A, OGG (uploaded)
- Files are stored in the `audio-stories` Supabase Storage bucket
- Public URLs are saved in `submissions.audio_file_url`

---

## n8n / AI Automation Integration

The database is structured for automated post-processing. Connect n8n to Supabase and build these workflows:

### Workflow 1 — Transcribe Audio
- **Trigger:** New row in `submissions` where `status = 'new'` AND `submission_type = 'audio'`
- **Action:** Call Whisper API with `audio_file_url`
- **Update:** Set `raw_transcript`, `status = 'transcribed'`

### Workflow 2 — Clean Story Text
- **Trigger:** `status = 'transcribed'` OR new text submission
- **Action:** Send `raw_transcript` or `original_text` to GPT/Claude to remove filler words
- **Update:** Set `cleaned_story`, `status = 'cleaned'`

### Workflow 3 — Translate to English
- **Trigger:** `status = 'cleaned'` AND `story_language != 'English'`
- **Action:** Translate `cleaned_story` to English
- **Update:** Set `english_translation`, `status = 'translated'`

### Workflow 4 — Score Originality
- **Trigger:** `status = 'translated'` (or `'cleaned'` for English stories)
- **Action:** Send story to LLM with originality scoring prompt
- **Update:** Set `originality_score`, `originality_reason`, `status = 'scored'`

### Admin PATCH endpoint for n8n updates
n8n can PATCH submission fields via:
```
PATCH /api/admin/submissions/:id
Authorization: Cookie admin_auth=<ADMIN_TOKEN>
Body: { "raw_transcript": "...", "status": "transcribed" }
```

Allowed update fields: `status`, `raw_transcript`, `cleaned_story`, `english_translation`, `originality_score`, `originality_reason`

---

## Database Schema Reference

See `supabase/schema.sql` for the full schema.

Key fields for AI pipelines:

| Field | Set by |
|---|---|
| `raw_transcript` | Whisper / n8n |
| `cleaned_story` | GPT/Claude / n8n |
| `english_translation` | GPT/Claude / n8n |
| `originality_score` | LLM scoring / n8n |
| `originality_reason` | LLM scoring / n8n |
| `status` | n8n at each step |
