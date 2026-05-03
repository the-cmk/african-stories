import Link from 'next/link';
import PrizeBanner from '@/components/PrizeBanner';

function AfricaLogo() {
  return (
    <div className="flex items-center gap-3">
      {/* Stylised Africa continent icon */}
      <div className="relative w-10 h-12 flex-shrink-0">
        <svg viewBox="0 0 40 50" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M12 2 C18 0 28 2 34 8 C40 14 42 24 38 34 C35 42 30 46 26 49 C22 52 16 50 12 46 C6 40 2 32 2 22 C2 12 6 4 12 2 Z"
            fill="#D97706"
          />
          <path
            d="M14 5 C20 3 28 5 33 10 C38 16 39 25 36 34 C33 41 29 45 25 47 C21 49 16 47 12 43 C7 38 4 30 4 21 C4 12 8 7 14 5 Z"
            fill="#1B4332"
          />
          {/* Horn of Africa */}
          <path d="M34 16 L40 14 L36 22 Z" fill="#D97706" />
        </svg>
      </div>

      <div>
        <p className="text-xs font-black tracking-[0.2em] text-brand-gold uppercase leading-none">
          AFRICAN
        </p>
        <p className="text-xs font-black tracking-[0.2em] text-brand-gold uppercase leading-none">
          STORIES
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-brand-cream flex flex-col">
      <div className="flex-1 px-6 pt-12 pb-8 max-w-md mx-auto w-full">
        {/* Logo */}
        <AfricaLogo />

        {/* Hero */}
        <h1 className="text-[2.75rem] font-black text-brand-green mt-8 mb-3 leading-[1.1]">
          Every story
          <br />
          matters.
        </h1>
        <p className="text-gray-500 text-base mb-1">Share your story. Inspire Africa.</p>
        <p className="text-gray-800 font-semibold text-base mb-8">
          Choose how you want to share your story.
        </p>

        {/* Submission type cards */}
        <div className="space-y-4 mb-8">
          <Link href="/submit?type=text" className="block">
            <div className="card flex items-center gap-4 active:scale-95 transition-transform">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl">
                ✏️
              </div>
              <div>
                <p className="font-bold text-gray-900">Write / Paste Story</p>
                <p className="text-sm text-gray-500">Type or paste your story</p>
              </div>
              <span className="ml-auto text-gray-300 text-xl">›</span>
            </div>
          </Link>

          <Link href="/submit?type=audio" className="block">
            <div className="card flex items-center gap-4 active:scale-95 transition-transform">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl">
                🎙️
              </div>
              <div>
                <p className="font-bold text-gray-900">Record Story</p>
                <p className="text-sm text-gray-500">
                  Record your voice to tell your story
                </p>
              </div>
              <span className="ml-auto text-gray-300 text-xl">›</span>
            </div>
          </Link>
        </div>

        <p className="text-center text-sm text-gray-400">
          🔒 Your story is safe with us.
        </p>
      </div>

      {/* Prize banner pinned to bottom */}
      <PrizeBanner />
    </main>
  );
}
