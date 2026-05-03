'use client';

import Link from 'next/link';

export default function ThankYou() {
  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: 'African Stories',
        text: 'I just shared my story on African Stories! Share yours too.',
        url: window.location.origin,
      });
    } else {
      // Fallback: copy link
      navigator.clipboard?.writeText(window.location.origin);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <main className="min-h-screen bg-brand-green flex flex-col items-center px-6 py-12 text-white">
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 w-full max-w-md">
        {/* Success check */}
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-xl">
          <svg
            className="w-12 h-12 text-brand-green"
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
        </div>

        <div>
          <h1 className="text-4xl font-black mb-2">Thank you!</h1>
          <p className="text-green-200 text-lg leading-relaxed">
            Your story has been submitted successfully.
          </p>
        </div>

        {/* Africa globe icon */}
        <div className="text-8xl my-2" role="img" aria-label="Africa">🌍</div>

        <div className="space-y-1">
          <p className="text-2xl font-bold">You are part of something bigger.</p>
          <p className="text-green-300 text-base">We will be in touch.</p>
        </div>
      </div>

      {/* Actions */}
      <div className="w-full max-w-md space-y-3 mt-10">
        <Link
          href="/"
          className="block border-2 border-white/40 text-white rounded-2xl py-4 text-center
                     font-semibold active:scale-95 transition-all"
        >
          Submit Another Story
        </Link>

        <button
          onClick={handleShare}
          className="w-full text-green-300 text-sm font-medium py-2 flex items-center
                     justify-center gap-2 active:opacity-70"
        >
          <span>↗</span> Share with Friends
        </button>
      </div>
    </main>
  );
}
