'use client';

import Link from 'next/link';
import { useResultsStore } from '@/store/results.store';
import RankHeader        from '@/components/results/RankHeader';
import RankLadder        from '@/components/results/RankLadder';
import CompetitorTable   from '@/components/results/CompetitorTable';
import DescriptionPrompt from '@/components/results/DescriptionPrompt';
import MissingSignals    from '@/components/results/MissingSignals';
import BlockerList       from '@/components/results/BlockerList';
import FixList           from '@/components/results/FixList';
import AISimulator       from '@/components/results/AISimulator';
import AnalysisLoader    from '@/components/ui/AnalysisLoader';

// ── Loading state ──────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full px-4">
        <AnalysisLoader />
      </div>
    </div>
  );
}

// ── Error state ────────────────────────────────────────────────────────────
function ErrorScreen({ error }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4">
      <div className="bg-white rounded-xl shadow-sm p-8 max-w-md w-full text-center space-y-3">
        <p className="text-sm font-semibold text-red-600">Analysis failed</p>
        <p className="text-sm text-gray-500">{error}</p>
        <Link
          href="/"
          className="inline-block mt-2 text-sm text-[#3C3489] font-medium hover:underline"
        >
          ← Try again
        </Link>
      </div>
    </div>
  );
}

// ── Empty state ────────────────────────────────────────────────────────────
function EmptyScreen() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-3">
      <p className="text-sm text-gray-400">No analysis results yet.</p>
      <Link href="/" className="text-sm text-[#3C3489] font-medium hover:underline">
        ← Run an analysis
      </Link>
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function ResultsPage() {
  const results   = useResultsStore((s) => s.results);
  const isLoading = useResultsStore((s) => s.isLoading);
  const error     = useResultsStore((s) => s.error);

  if (isLoading)  return <LoadingScreen />;
  if (error)      return <ErrorScreen error={error} />;
  if (!results)   return <EmptyScreen />;

  const {
    query,
    product_name,
    rank_result,
    competitors     = [],
    blockers,
    fixes,
    missing_signals,
    raw_responses,
    models_used = [],
    latency_ms  = {},
  } = results;

  const showBlockers =
    rank_result?.status === 'not_ranked' && blockers && blockers.length > 0;

  const showFixes =
    fixes && fixes.length > 0 &&
    (rank_result?.status === 'not_ranked' ||
      (rank_result?.status === 'ranked' && (rank_result.overall_rank ?? 0) > 3));

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Nav ───────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-10 bg-white border-b border-gray-100 px-6 h-12
                      flex items-center justify-between">
        <span className="text-sm font-bold text-[#3C3489] tracking-tight">AEO Diagnostic</span>
        <Link
          href="/"
          className="text-xs text-gray-400 hover:text-[#3C3489] transition-colors font-medium"
        >
          ← New analysis
        </Link>
      </nav>

    <main className="max-w-3xl mx-auto px-4 pt-20 pb-24 space-y-4">

        {/* ── Context bar ───────────────────────────────────────────────── */}
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3
                        border-b border-gray-100">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs text-gray-400 flex-shrink-0">Results for</span>
            <span className="text-sm font-semibold text-gray-700 truncate">&ldquo;{query}&rdquo;</span>
          </div>

          {/* Model badges */}
          <div className="flex gap-1.5 flex-wrap">
            {models_used.map((m) => (
              <span
                key={m}
                className="text-xs bg-white border border-gray-200 text-gray-500
                           px-2.5 py-0.5 rounded-full capitalize"
              >
                {m} · {latency_ms[m] != null ? `${(latency_ms[m] / 1000).toFixed(1)}s` : '—'}
              </span>
            ))}
          </div>
        </div>

        {/* ── 1. Rank header ─────────────────────────────────────────────── */}
        <RankHeader rank_result={rank_result} query={query} />

        {/* ── 2. Rank ladder ─────────────────────────────────────────────── */}
        <RankLadder
          rank_result={rank_result}
          product_name={product_name}
          models_used={models_used}
        />

        {/* ── 3. Competitor table ────────────────────────────────────────── */}
        <CompetitorTable competitors={competitors} models_used={models_used} />

        {/* ── 4. Description prompt (not_ranked, no insights yet) ────────── */}
        <DescriptionPrompt rank_result={rank_result} />

        {/* ── 5. Missing signals ─────────────────────────────────────────── */}
        {missing_signals?.length > 0 && (
          <MissingSignals signals={missing_signals} />
        )}

        {/* ── 6. Blockers (not_ranked only) ──────────────────────────────── */}
        {showBlockers && <BlockerList blockers={blockers} />}

        {/* ── 7. Fixes (not_ranked or rank > 3) ─────────────────────────── */}
        {showFixes && <FixList fixes={fixes} rank_result={rank_result} />}

        {/* ── 6. Raw AI responses ────────────────────────────────────────── */}
        {raw_responses && models_used.length > 0 && (
          <AISimulator
            raw_responses={raw_responses}
            models_used={models_used}
            latency_ms={latency_ms}
          />
        )}

    </main>
    </div>
  );
}
