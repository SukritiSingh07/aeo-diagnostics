'use client';

import { useState } from 'react';
import { getActiveNiche } from '@/data/niche.config';

const niche = getActiveNiche();
const CATEGORIES = niche.categories;

export default function CategoryBrowser({ onQuerySelect }) {
  const [selectedCategory, setSelectedCategory]       = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);

  const topLevelKeys = Object.keys(CATEGORIES);

  function selectCategory(cat) {
    setSelectedCategory((prev) => (prev === cat ? null : cat));
    setSelectedSubcategory(null);
  }

  function selectSubcategory(sub) {
    setSelectedSubcategory((prev) => (prev === sub ? null : sub));
  }

  const subcategories = selectedCategory ? Object.keys(CATEGORIES[selectedCategory]) : [];
  const queryPills    =
    selectedCategory && selectedSubcategory
      ? CATEGORIES[selectedCategory][selectedSubcategory]
      : [];

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">
        Or browse by service type
      </p>

      {/* Level 1 — top-level categories */}
      <div className="flex flex-wrap gap-2">
        {topLevelKeys.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => selectCategory(cat)}
            className={`text-sm px-4 py-2 rounded-lg border font-medium transition-colors
              ${selectedCategory === cat
                ? 'bg-[#3C3489] border-[#3C3489] text-white'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400 hover:text-gray-800'
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Level 2 — subcategories */}
      {selectedCategory && (
        <div className="flex flex-wrap gap-1.5 pl-1">
          {subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => selectSubcategory(sub)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors
                ${selectedSubcategory === sub
                  ? 'bg-[#EEEDFE] border-[#AFA9EC] text-[#3C3489] font-medium'
                  : 'border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-700'
                }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Query pills for the selected subcategory */}
      {queryPills.length > 0 && (
        <div className="flex flex-col gap-1.5 pl-1">
          {queryPills.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onQuerySelect?.(q)}
              className="text-left text-xs text-gray-600 bg-gray-50 border border-gray-100
                         px-3 py-2 rounded-lg hover:bg-[#EEEDFE] hover:border-[#AFA9EC]
                         hover:text-[#3C3489] transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
