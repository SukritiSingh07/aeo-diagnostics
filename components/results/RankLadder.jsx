'use client';

import { useState } from 'react';

const MODEL_LABEL = { gemini: 'Gemini', groq: 'Groq', openai: 'OpenAI', grok: 'Grok' };

// Returns true if the per-model ranks differ from each other
function modelsDisagree(rank_per_model) {
  if (!rank_per_model) return false;
  const ranks = Object.values(rank_per_model).filter((r) => r != null);
  return ranks.length > 1 && new Set(ranks).size > 1;
}

// Single product row
function ProductRow({ item, position }) {
  return (
    <div className="flex items-start gap-3 py-3 px-4 rounded-lg hover:bg-gray-50 transition-colors">
      <span className="flex-shrink-0 w-6 text-xs font-mono text-gray-300 pt-0.5 text-right">
        {position}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-sm font-medium ${item._dim ? 'text-gray-400' : 'text-gray-800'}`}>
            {item.product_name}
          </span>
          {item.brand && (
            <span className="text-xs text-gray-400">{item.brand}</span>
          )}
        </div>
        {item.reason && (
          <p className={`text-xs mt-0.5 leading-relaxed ${item._dim ? 'text-gray-300' : 'text-gray-500'}`}>
            {item.reason}
          </p>
        )}
      </div>
    </div>
  );
}

// User's row — highlighted if ranked, ghost/dashed if estimated
function UserRow({ rank_result, productName, selectedModel }) {
  const { status, overall_rank, estimated_rank, matched_as, rank_per_model } = rank_result;

  const displayName = matched_as || productName || 'Your product';
  const displayRank =
    selectedModel && rank_per_model?.[selectedModel] != null
      ? rank_per_model[selectedModel]
      : overall_rank ?? estimated_rank ?? '?';

  if (status === 'ranked') {
    return (
      <div className="flex items-start gap-3 py-3 px-4 rounded-lg bg-[#EEEDFE] border border-[#AFA9EC]">
        <span className="flex-shrink-0 w-6 text-xs font-mono text-[#3C3489] pt-0.5 text-right font-bold">
          {displayRank}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-[#3C3489]">{displayName}</span>
            <span className="text-[10px] font-bold bg-[#3C3489] text-white px-2 py-0.5 rounded-full uppercase tracking-wide">
              YOU
            </span>
            {selectedModel && rank_per_model && (
              <span className="text-xs text-[#5a54b0] capitalize">{selectedModel}</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // not_ranked — ghost row
  return (
    <div className="flex items-start gap-3 py-3 px-4 rounded-lg border-2 border-dashed border-gray-200 bg-gray-50">
      <span className="flex-shrink-0 w-6 text-xs font-mono text-gray-300 pt-0.5 text-right">
        ~{displayRank}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm italic text-gray-400">{displayName}</span>
          <span className="text-[10px] bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full">
            your estimated position
          </span>
        </div>
      </div>
    </div>
  );
}

export default function RankLadder({ rank_result, product_name, models_used = [] }) {
  const [selectedModel, setSelectedModel] = useState(null);

  if (!rank_result) return null;

  const { status, above = [], below = [], rank_per_model } = rank_result;
  const showUserRow = status === 'ranked' || status === 'not_ranked';
  const showToggle  = modelsDisagree(rank_per_model) && models_used.length > 1;

  // Build the combined ordered list
  // Assign a display position to each item
  let position = 1;
  const aboveItems  = above.map((p) => ({ ...p, _dim: false, _pos: position++ }));
  const userRankPos = position++;
  const belowItems  = below.map((p) => ({ ...p, _dim: true,  _pos: position++ }));

  // Determine label for heading
  const headingModel =
    selectedModel ? (MODEL_LABEL[selectedModel] ?? selectedModel) :
    models_used.length === 1 ? (MODEL_LABEL[models_used[0]] ?? models_used[0]) :
    models_used.map((m) => MODEL_LABEL[m] ?? m).join(' + ');

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      {/* Header row */}
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
          Who AI recommends when clients ask this — {headingModel}
        </p>

        {/* Model toggle */}
        {showToggle && (
          <div className="flex gap-1 bg-gray-100 p-0.5 rounded-lg">
            <button
              onClick={() => setSelectedModel(null)}
              className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                selectedModel === null
                  ? 'bg-white text-gray-800 shadow-sm font-medium'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Combined
            </button>
            {models_used.map((m) => (
              <button
                key={m}
                onClick={() => setSelectedModel(selectedModel === m ? null : m)}
                className={`text-xs px-2.5 py-1 rounded-md transition-colors capitalize ${
                  selectedModel === m
                    ? 'bg-white text-gray-800 shadow-sm font-medium'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {MODEL_LABEL[m] ?? m}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Ranked list */}
      <div className="divide-y divide-gray-50">
        {aboveItems.map((item) => (
          <ProductRow key={item.product_name} item={item} position={item._pos} />
        ))}

        {showUserRow && (
          <div className="py-1">
            <UserRow
              rank_result={rank_result}
              productName={product_name}
              selectedModel={selectedModel}
            />
          </div>
        )}

        {belowItems.map((item) => (
          <ProductRow key={item.product_name} item={item} position={item._pos} />
        ))}

        {!showUserRow && aboveItems.length === 0 && (
          <p className="text-sm text-gray-400 py-4 text-center">No providers found for this query.</p>
        )}
      </div>

      {/* Footer note — only shown when user is not ranked */}
      {(status === 'not_ranked' || status === 'no_product') && (
        <p className="text-xs text-gray-400 italic mt-4 pt-4 border-t border-gray-50">
          These are the providers your potential clients are being sent to instead of you
        </p>
      )}
    </div>
  );
}
