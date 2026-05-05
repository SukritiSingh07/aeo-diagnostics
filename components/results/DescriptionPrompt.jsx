'use client';

import { useState } from 'react';
import { useAnalyze } from '@/hooks/useAnalyze';
import { useResultsStore } from '@/store/results.store';
import Spinner from '@/components/ui/Spinner';

// Builds context-aware placeholder text from the products ranked above the user.
function buildPlaceholder(above = []) {
  if (above.length === 0) {
    return 'e.g. Lightweight, fragrance-free formula with niacinamide — for oily to combination skin. Dermatologist tested.';
  }
  const top = above.slice(0, 2).map((p) => p.product_name).join(' and ');
  return `e.g. Unlike ${top}, describe your key ingredients, certifications (fragrance-free, dermatologist-tested), and who it's for…`;
}

// Builds a hint showing which competitors AI ranked above the user.
function buildAboveHint(above = [], status) {
  if (status === 'no_product') {
    if (above.length === 0) {
      return "Your product wasn't found in AI results. Describe it so we can estimate where it would rank and what's holding it back.";
    }
    const names = above.slice(0, 3).map((p) => p.product_name).join(', ');
    return `AI recommended ${names} instead. Describe your product so we can show you exactly why — and what to fix.`;
  }
  if (above.length === 0) return null;
  const names = above.slice(0, 3).map((p) => p.product_name).join(', ');
  return `AI ranked ${names} above you. Describe what makes your product different to see why — and how to fix it.`;
}

export default function DescriptionPrompt({ rank_result }) {
  const [description, setDescription] = useState('');
  const { analyze, isLoading } = useAnalyze();
  const results = useResultsStore((s) => s.results);

  // Show for not_ranked (name found, not in results) OR no_product (name not matched at all)
  const visible =
    rank_result &&
    (rank_result.status === 'not_ranked' || rank_result.status === 'no_product');
  if (!visible) return null;
  if (results?.blockers) return null; // already have insights

  const above       = rank_result.above ?? [];
  const placeholder = buildPlaceholder(above);
  const hint        = buildAboveHint(above, rank_result.status);
  const canSubmit   = description.trim().length > 20;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit || !results) return;
    await analyze({
      query:               results.query,
      product_name:        results.product_name ?? '',
      product_description: description.trim(),
    });
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-[#3C3489]">

      {/* Header */}
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-800">
          {rank_result.status === 'no_product'
            ? 'Describe your product to get a gap analysis'
            : "Why isn't AI recommending you?"}
        </h3>
        {hint && (
          <p className="text-sm text-gray-500 mt-1 leading-relaxed">{hint}</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/* Guided textarea */}
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">
            Describe your product
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={placeholder}
            rows={4}
            className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800
                       placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#3C3489]
                       focus:border-transparent transition resize-none"
          />
          {/* Live writing hints */}
          <div className="flex flex-wrap gap-2 mt-2">
            {['Key ingredients', 'Who it\'s for', 'Certifications', 'What makes it unique'].map((hint) => (
              <span
                key={hint}
                className="text-xs text-gray-400 bg-gray-50 border border-gray-100
                           px-2 py-0.5 rounded-full"
              >
                {hint}
              </span>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!canSubmit || isLoading}
          className={`w-full text-sm font-medium py-2.5 rounded-lg transition-colors
            flex items-center justify-center gap-2
            ${canSubmit && !isLoading
              ? 'bg-[#3C3489] hover:bg-[#2e2870] text-white'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
        >
          {isLoading ? (
            <><Spinner size="sm" /> Analyzing gap…</>
          ) : (
            'See why you\'re not ranking →'
          )}
        </button>

        {!canSubmit && description.length > 0 && (
          <p className="text-xs text-gray-400 text-center">
            Add a bit more detail for a useful analysis
          </p>
        )}
      </form>
    </div>
  );
}
