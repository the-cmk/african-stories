export type AgeRange = 'under_18' | '18_plus';
export type SubmissionType = 'text' | 'audio';
export type SubmissionStatus =
  | 'new'
  | 'transcribed'
  | 'cleaned'
  | 'translated'
  | 'scored'
  | 'shortlisted'
  | 'winner'
  | 'rejected';

export interface Submission {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  phone: string | null;
  country: string;
  state_city: string;
  age_range: AgeRange;
  story_title: string;
  story_language: string;
  submission_type: SubmissionType;
  original_text: string | null;
  audio_file_url: string | null;
  raw_transcript: string | null;
  cleaned_story: string | null;
  english_translation: string | null;
  originality_score: number | null;
  originality_reason: string | null;
  status: SubmissionStatus;
  consent_original: boolean;
  consent_rules: boolean;
  consent_publish: boolean;
  week_key: string;
}

// Form state used across the multi-step submit flow
export interface SubmitFormData {
  full_name: string;
  email: string;
  phone: string;
  country: string;
  state_city: string;
  age_range: AgeRange | '';
  story_title: string;
  story_language: string;
  original_text: string;
  audio_blob: Blob | null;
  audio_file: File | null;
  consent_original: boolean;
  consent_rules: boolean;
  consent_publish: boolean;
}
