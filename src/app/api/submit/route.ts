import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient, getWeekKey } from '@/lib/supabase';

export const runtime = 'nodejs'; // needed for FormData + file handling
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const supabase = getAdminClient();
    const formData = await req.formData();

    const email = (formData.get('email') as string | null)?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
    }

    // -----------------------------------------------------------------------
    // Weekly duplicate check
    // -----------------------------------------------------------------------
    const weekKey = getWeekKey();

    const { data: existing, error: checkErr } = await supabase
      .from('submissions')
      .select('id')
      .eq('email', email)
      .eq('week_key', weekKey)
      .limit(1);

    if (checkErr) {
      console.error('Week check error:', checkErr);
      return NextResponse.json({ error: 'Database error. Please try again.' }, { status: 500 });
    }

    if (existing && existing.length > 0) {
      return NextResponse.json(
        {
          error:
            "You've already submitted a story this week. Come back next week with another one.",
        },
        { status: 429 },
      );
    }

    // -----------------------------------------------------------------------
    // Audio upload (if applicable)
    // -----------------------------------------------------------------------
    const submissionType = formData.get('submission_type') as string;
    let audioFileUrl: string | null = null;

    if (submissionType === 'audio') {
      const audioFile = formData.get('audio_file') as File | null;

      if (audioFile && audioFile.size > 0) {
        const ext = audioFile.name.split('.').pop() || 'webm';
        const fileName = `${crypto.randomUUID()}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from('audio-stories')
          .upload(fileName, audioFile, {
            contentType: audioFile.type || 'audio/webm',
            upsert: false,
          });

        if (uploadErr) {
          console.error('Storage upload error:', uploadErr);
          return NextResponse.json(
            { error: 'Failed to upload audio. Please try again.' },
            { status: 500 },
          );
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from('audio-stories').getPublicUrl(fileName);

        audioFileUrl = publicUrl;
      }
    }

    // -----------------------------------------------------------------------
    // Insert submission
    // -----------------------------------------------------------------------
    const row = {
      full_name:       (formData.get('full_name') as string).trim(),
      email,
      phone:           ((formData.get('phone') as string) || '').trim() || null,
      country:         (formData.get('country') as string).trim(),
      state_city:      (formData.get('state_city') as string).trim(),
      age_range:       formData.get('age_range') as string,
      story_title:     (formData.get('story_title') as string).trim(),
      story_language:  formData.get('story_language') as string,
      submission_type: submissionType,
      original_text:
        submissionType === 'text'
          ? ((formData.get('original_text') as string) || '').trim() || null
          : null,
      audio_file_url:   audioFileUrl,
      status:           'new',
      consent_original: formData.get('consent_original') === 'true',
      consent_rules:    formData.get('consent_rules') === 'true',
      consent_publish:  formData.get('consent_publish') === 'true',
      week_key:         weekKey,
    };

    const { error: insertErr } = await supabase.from('submissions').insert(row);

    if (insertErr) {
      console.error('Insert error:', insertErr);
      return NextResponse.json(
        { error: 'Failed to save your submission. Please try again.' },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Unexpected error in /api/submit:', err);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
