'use client';

import QueryForm from '@/components/input/QueryForm';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Top nav ───────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-10 bg-white border-b border-gray-100 px-6 h-12
                      flex items-center justify-between">
        <span className="text-sm font-bold text-[#3C3489] tracking-tight">AEO Diagnostic</span>
        <span className="text-xs text-gray-400 hidden sm:block">
          Powered by Gemini · Groq · OpenAI
        </span>
      </nav>

      {/* ── Hero / Form ───────────────────────────────────────────────────── */}
      <section className="flex flex-col items-center justify-center min-h-screen px-4 pt-12 pb-20">
        <div className="text-center mb-10 max-w-xl">
          <div className="inline-flex items-center gap-2 bg-[#EEEDFE] text-[#3C3489] text-xs
                          font-semibold px-3 py-1 rounded-full mb-5 border border-[#AFA9EC]">
            B2B Services · AI Visibility
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight leading-tight">
            Are you invisible to AI?
          </h1>
          <p className="text-gray-400 text-base leading-relaxed">
            When potential clients ask AI who to hire — your agency either appears or it
            doesn&apos;t. Find out where you stand and exactly what to fix.
          </p>
        </div>
        <QueryForm />
      </section>

    </div>
  );
}
