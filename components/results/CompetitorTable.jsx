'use client';

import { useState } from 'react';
import Badge from '@/components/ui/Badge';

const SENTIMENT_BADGE = {
  recommended: 'green',
  neutral:     'gray',
  negative:    'red',
};

const MODEL_COLOR = {
  gemini: 'bg-blue-100 text-blue-700',
  groq:   'bg-purple-100 text-purple-700',
  openai: 'bg-green-100 text-green-700',
  grok:   'bg-gray-100 text-gray-600',
};

export default function CompetitorTable({ competitors = [], models_used = [] }) {
  const [expanded, setExpanded] = useState(false);
  const totalModels = models_used.length || 1;
  const visible     = expanded ? competitors : competitors.slice(0, 5);

  if (competitors.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          Who AI recommends for this query
        </h2>
        <span className="text-xs text-gray-400">
          {competitors.length} provider{competitors.length !== 1 ? 's' : ''} found
        </span>
      </div>

      <div className="overflow-x-auto -mx-6 px-6">
        <table className="w-full text-sm min-w-[520px]">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left text-xs font-medium text-gray-400 pb-2 pr-3 w-8">#</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-2 pr-4">Provider</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-2 pr-4">Why AI recommends them</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-2 pr-4 whitespace-nowrap">Mentioned by</th>
              <th className="text-left text-xs font-medium text-gray-400 pb-2">Signal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {visible.map((c, i) => (
              <tr key={`${c.product_name}-${i}`} className="hover:bg-gray-50 transition-colors group">
                {/* Rank */}
                <td className="py-3 pr-3 text-gray-300 font-mono text-xs align-top pt-4">
                  {c.rank ?? i + 1}
                </td>

                {/* Provider name + brand */}
                <td className="py-3 pr-4 align-top">
                  <p className="font-medium text-gray-800 leading-tight">{c.product_name}</p>
                  {c.brand && c.brand !== c.product_name && (
                    <p className="text-xs text-gray-400 mt-0.5">{c.brand}</p>
                  )}
                </td>

                {/* Reason */}
                <td className="py-3 pr-4 align-top max-w-xs">
                  <p className="text-xs text-gray-500 leading-relaxed">
                    {c.reason || '—'}
                  </p>
                </td>

                {/* Cross-model frequency */}
                <td className="py-3 pr-4 align-top">
                  <div className="flex flex-col gap-1">
                    {/* Frequency bar */}
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 rounded-full bg-gray-100 w-14 overflow-hidden">
                        <div
                          className="h-full bg-[#3C3489] rounded-full"
                          style={{ width: `${((c.count ?? 1) / totalModels) * 100}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500">
                        {c.count ?? 1}/{totalModels}
                      </span>
                    </div>
                    {/* Model pills */}
                    <div className="flex flex-wrap gap-1">
                      {(c.models ?? []).map((m) => (
                        <span
                          key={m}
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium capitalize
                            ${MODEL_COLOR[m] ?? 'bg-gray-100 text-gray-500'}`}
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </td>

                {/* Sentiment */}
                <td className="py-3 align-top">
                  <Badge variant={SENTIMENT_BADGE[c.sentiment] ?? 'gray'} className="capitalize">
                    {c.sentiment ?? 'recommended'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {competitors.length > 5 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-4 text-xs text-[#3C3489] font-medium hover:underline"
        >
          {expanded
            ? 'Show fewer ↑'
            : `Show all ${competitors.length} providers ↓`}
        </button>
      )}
    </div>
  );
}
