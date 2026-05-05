'use client';

import { useState } from 'react';
import Badge from '@/components/ui/Badge';

const IMPACT_BADGE = { high: 'green', medium: 'amber' };

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available (e.g. non-https) — silently ignore
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`flex-shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-md border transition-all
        ${copied
          ? 'bg-green-50 border-green-200 text-green-600'
          : 'bg-white border-gray-200 text-gray-400 hover:border-[#AFA9EC] hover:text-[#3C3489]'
        }`}
    >
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  );
}

export default function FixList({ fixes, rank_result }) {
  if (!fixes || fixes.length === 0) return null;

  const { status, overall_rank } = rank_result ?? {};
  if (status === 'ranked' && overall_rank != null && overall_rank <= 3) return null;
  if (status === 'no_product') return null;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
        What to change to get recommended
      </h2>

      <div className="bg-green-50 border border-green-100 rounded-lg px-4 py-3 mb-5">
        <p className="text-sm text-green-700 font-medium">
          Fix items 1 + 2 → re-run to verify improvement
        </p>
      </div>

      <ol className="space-y-4">
        {fixes.map((fix, i) => {
          const action  = fix.action  ?? fix;
          const where   = fix.where   ?? null;
          const impact  = fix.impact  ?? (i < 2 ? 'high' : 'medium');
          const example = fix.example ?? null;

          return (
            <li key={i} className="flex items-start gap-3">
              {/* Step number */}
              <span className="flex-shrink-0 flex items-center justify-center h-6 w-6 rounded-full
                               bg-gray-100 text-gray-600 text-xs font-bold mt-0.5">
                {i + 1}
              </span>

              <div className="flex-1 space-y-1.5">
                {/* Action + badges row */}
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <p className="text-sm text-gray-700 leading-relaxed flex-1">{action}</p>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {where && (
                      <span className="text-[11px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md font-medium">
                        {where}
                      </span>
                    )}
                    <Badge variant={IMPACT_BADGE[impact] ?? 'gray'} className="capitalize">
                      {impact}
                    </Badge>
                  </div>
                </div>

                {/* Example phrase + copy button */}
                {example && (
                  <div className="flex items-center gap-2">
                    <p className="flex-1 text-xs text-[#3C3489] bg-[#EEEDFE] border border-[#AFA9EC]
                                   rounded-md px-3 py-1.5 font-medium leading-relaxed">
                      → Add: &ldquo;{example}&rdquo;
                    </p>
                    <CopyButton text={example} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="text-xs text-gray-400 italic mt-5 pt-4 border-t border-gray-50">
        Update these on your website and LinkedIn, then re-run this analysis in 2–4 weeks
      </p>
    </div>
  );
}
