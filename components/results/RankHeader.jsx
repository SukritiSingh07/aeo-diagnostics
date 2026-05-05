'use client';

import { useRouter } from 'next/navigation';
import Badge from '@/components/ui/Badge';

const MODEL_COLORS = { gemini: 'blue', groq: 'purple', openai: 'green', grok: 'gray' };

const CONFIDENCE_COLORS = { high: 'green', medium: 'amber', low: 'gray' };

// ── State A — service found in AI rankings ─────────────────────────────────
function RankedState({ rank_result }) {
  const { overall_rank, rank_per_model, mentioned_in } = rank_result;

  const rankLabel =
    overall_rank === 1 ? '1st' :
    overall_rank === 2 ? '2nd' :
    overall_rank === 3 ? '3rd' :
    `${overall_rank}th`;

  const modelCount  = Object.keys(rank_per_model ?? {}).length;
  const modelNames  = Object.keys(rank_per_model ?? {}).map((m) =>
    m.charAt(0).toUpperCase() + m.slice(1)
  ).join(' and ');

  return (
    <div className="bg-green-50 border border-green-100 rounded-xl p-6">
      <div className="flex items-start gap-5">
        {/* Big rank number */}
        <div className="flex-shrink-0 flex flex-col items-center justify-center w-20 h-20
                        rounded-full bg-white border-2 border-green-300 shadow-sm">
          <span className="text-3xl font-bold text-green-600 leading-none">#{overall_rank}</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <h2 className="text-lg font-semibold text-gray-900">
            You&apos;re ranked #{overall_rank} in AI recommendations
          </h2>
          <p className="text-sm text-green-700">
            AI recommends your service for this query across {modelNames}
          </p>

          {/* Per-model breakdown */}
          {rank_per_model && (
            <div className="flex flex-wrap gap-2 mt-1">
              {Object.entries(rank_per_model).map(([model, rank]) => (
                <span
                  key={model}
                  className="text-xs bg-white border border-green-200 text-green-800
                             px-2.5 py-1 rounded-full font-medium capitalize"
                >
                  {model} {rank != null ? `#${rank}` : '—'}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── State B — service not in AI rankings ───────────────────────────────────
function NotRankedState({ rank_result }) {
  const { estimated_rank, confidence, reason } = rank_result;

  return (
    <div className="border-2 border-dashed border-amber-200 bg-amber-50 rounded-xl p-6">
      <div className="flex items-start gap-5">
        {/* Ghost rank */}
        <div className="flex-shrink-0 flex flex-col items-center justify-center w-20 h-20
                        rounded-full bg-white border-2 border-dashed border-amber-300">
          <span className="text-2xl font-bold text-amber-400 leading-none">
            #{estimated_rank ?? '?'}
          </span>
          <span className="text-[10px] text-amber-400 font-medium mt-0.5">est.</span>
        </div>

        <div className="flex flex-col gap-1.5">
          <h2 className="text-lg font-semibold text-gray-900">
            AI isn&apos;t recommending you for this query
          </h2>
          <p className="text-sm text-amber-700">
            Estimated position: #{estimated_rank ?? '?'} — based on your service description
          </p>
          {confidence && (
            <Badge variant={CONFIDENCE_COLORS[confidence] ?? 'gray'} className="self-start mt-1">
              {confidence} confidence
            </Badge>
          )}
          {reason && (
            <p className="text-xs text-gray-500 mt-1 max-w-md">{reason}</p>
          )}
          <p className="text-xs text-amber-600 mt-1 max-w-md">
            Potential clients searching this query are being sent to your competitors
          </p>
        </div>
      </div>
    </div>
  );
}

// ── State C — no service / name not matched ────────────────────────────────
function NoProductState({ query, message }) {
  const router = useRouter();

  const hasName = message && message.includes("wasn't found");
  const heading = hasName
    ? message
    : `AI landscape for: "${query}"`;
  const sub = hasName
    ? 'Go back and add a service description to estimate where you\'d rank.'
    : 'Add your service name to see where you rank.';

  return (
    <div className="bg-gray-50 border border-gray-100 rounded-xl p-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-gray-700">{heading}</h2>
          <p className="text-sm text-gray-400">{sub}</p>
        </div>
        <button
          onClick={() => router.push('/')}
          className="flex-shrink-0 text-sm font-medium text-[#3C3489] bg-[#EEEDFE]
                     border border-[#AFA9EC] px-4 py-2 rounded-lg hover:bg-[#e0deff]
                     transition-colors whitespace-nowrap"
        >
          {hasName ? '← Add description' : 'Add my service →'}
        </button>
      </div>
    </div>
  );
}

// ── Export ─────────────────────────────────────────────────────────────────
export default function RankHeader({ rank_result, query }) {
  if (!rank_result) return null;

  if (rank_result.status === 'ranked')
    return <RankedState rank_result={rank_result} />;
  if (rank_result.status === 'not_ranked')
    return <NotRankedState rank_result={rank_result} />;
  return <NoProductState query={query} message={rank_result.message} />;
}
