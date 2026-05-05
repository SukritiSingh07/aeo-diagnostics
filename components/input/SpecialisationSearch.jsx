'use client';

import { useState } from 'react';

const SPECIALISATIONS = [
  { label: 'SaaS',         query: 'best marketing agency for SaaS companies' },
  { label: 'E-commerce',   query: 'best digital agency for e-commerce brands' },
  { label: 'Startups',     query: 'best agency for early stage startups' },
  { label: 'B2B',          query: 'best B2B marketing consultant' },
  { label: 'D2C',          query: 'best growth agency for D2C brands' },
  { label: 'Fintech',      query: 'best marketing agency for fintech' },
  { label: 'Series A',     query: 'best growth consultant for Series A startup' },
  { label: 'Remote teams', query: 'best HR consultant for remote teams' },
  { label: 'Enterprise',   query: 'best enterprise software consultant' },
  { label: 'Healthcare',   query: 'best digital marketing agency for healthcare' },
];

function buildQuery(selected) {
  if (selected.length === 0) return '';
  if (selected.length === 1) return selected[0].query;
  const tags = selected.map((s) => s.label).join(' and ');
  return `best agency specialising in ${tags}`;
}

export default function SpecialisationSearch({ onQuerySelect }) {
  const [selected, setSelected] = useState([]);

  function toggle(item) {
    setSelected((prev) => {
      const isActive = prev.some((s) => s.label === item.label);
      const next = isActive
        ? prev.filter((s) => s.label !== item.label)
        : [...prev, item];
      onQuerySelect?.(buildQuery(next));
      return next;
    });
  }

  const isSelected = (item) => selected.some((s) => s.label === item.label);

  return (
    <div className="space-y-2">
      <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">
        Or search by specialisation
      </p>

      <div className="flex flex-wrap gap-1.5">
        {SPECIALISATIONS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => toggle(item)}
            className={`text-xs px-3 py-1 rounded-full border transition-colors
              ${isSelected(item)
                ? 'bg-[#EEEDFE] border-[#AFA9EC] text-[#3C3489] font-medium'
                : 'border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-700'
              }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {selected.length > 0 && (
        <p className="text-xs text-gray-500 pt-1">
          Query:{' '}
          <span className="font-medium text-[#3C3489]">{buildQuery(selected)}</span>
        </p>
      )}
    </div>
  );
}
