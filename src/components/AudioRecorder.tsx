'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface AudioRecorderProps {
  onRecordingComplete: (blob: Blob) => void;
  onFileSelected: (file: File) => void;
  hasAudio: boolean;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function AudioRecorder({
  onRecordingComplete,
  onFileSelected,
  hasAudio,
}: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startRecording = useCallback(async () => {
    setMicError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : 'audio/mp4';

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
        onRecordingComplete(blob);
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start(100);
      setIsRecording(true);
      setDuration(0);
      setAudioUrl(null);

      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    } catch {
      setMicError(
        'Cannot access microphone. Please allow microphone access or upload a file instead.',
      );
    }
  }, [onRecordingComplete]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  }, [isRecording]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    onFileSelected(file);
  };

  const clearRecording = () => {
    setAudioUrl(null);
    setDuration(0);
    setIsRecording(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {micError && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
          {micError}
        </div>
      )}

      {/* Record button */}
      <div className="flex flex-col items-center gap-3 py-4">
        <button
          type="button"
          onClick={isRecording ? stopRecording : startRecording}
          className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-90 ${
            isRecording
              ? 'bg-red-500 animate-pulse'
              : 'bg-brand-green'
          }`}
          aria-label={isRecording ? 'Stop recording' : 'Start recording'}
        >
          <span className="text-4xl">{isRecording ? '⏹' : '🎙️'}</span>
        </button>

        <p className="text-3xl font-mono font-bold text-gray-700 tabular-nums">
          {formatTime(duration)}
        </p>

        <p className="text-sm text-gray-500 text-center">
          {isRecording
            ? 'Tap to stop recording'
            : hasAudio
            ? 'Recording saved'
            : 'Tap the mic to start recording.\nSpeak clearly and take your time.'}
        </p>
      </div>

      {/* Playback */}
      {audioUrl && (
        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-3">
          <p className="text-sm font-semibold text-gray-700">Preview your recording</p>
          <audio controls src={audioUrl} className="w-full" />
          <button
            type="button"
            onClick={clearRecording}
            className="text-sm text-red-500 font-medium underline"
          >
            Delete &amp; re-record
          </button>
        </div>
      )}

      {/* Upload alternative */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-3 w-full">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400 uppercase tracking-widest">or</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>
        <label className="cursor-pointer text-brand-green font-semibold underline text-sm">
          Upload Audio File Instead
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
        <p className="text-xs text-gray-400">MP3, WAV, M4A, OGG accepted</p>
      </div>
    </div>
  );
}
