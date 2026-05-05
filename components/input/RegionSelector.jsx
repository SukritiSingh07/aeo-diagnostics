'use client';

import { useState } from 'react';

const REGIONS = [
  { value: '', label: 'Global' },
  { value: 'US', label: 'United States' },
  { value: 'IN', label: 'India' },
  { value: 'UK', label: 'United Kingdom' },
  { value: 'AU', label: 'Australia' },
  { value: 'CA', label: 'Canada' },
  { value: 'EU', label: 'Europe' },
  { value: 'SG', label: 'Singapore' },
];

const TOOLTIP =
  'AI recommends different agencies per market — an agency well-known in India may be invisible in US searches and vice versa';

export default function RegionSelector({ value, onChange }) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
        Region
      </label>

      <select
        value={value ?? ''}
        onChange={(e) => onChange?.(e.target.value)}
        className="text-sm border border-gray-200 rounded-lg px-3 py-2 text-gray-700
                   focus:outline-none focus:ring-2 focus:ring-purple-400 focus:border-transparent
                   transition bg-white"
      >
        {REGIONS.map(({ value: v, label }) => (
          <option key={v} value={v}>{label}</option>
        ))}
      </select>

      {/* Info tooltip */}
      <div className="relative">
        <button
          type="button"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          onFocus={() => setShowTooltip(true)}
          onBlur={() => setShowTooltip(false)}
          className="flex items-center justify-center w-4 h-4 rounded-full bg-gray-200
                     text-gray-500 text-[10px] font-bold hover:bg-gray-300 transition-colors"
          aria-label="Region info"
        >
          ?
        </button>

        {showTooltip && (
          <div className="absolute left-1/2 -translate-x-1/2 bottom-6 w-64 z-10
                          bg-gray-900 text-white text-xs rounded-lg px-3 py-2 shadow-lg
                          leading-relaxed pointer-events-none">
            {TOOLTIP}
            <div className="absolute left-1/2 -translate-x-1/2 top-full w-2 h-2
                            border-4 border-transparent border-t-gray-900" />
          </div>
        )}
      </div>
    </div>
  );
}
