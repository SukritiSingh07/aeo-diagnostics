'use client';

import { useState } from 'react';

function CopyChip({ text }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Click to copy"
      className={`group flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border
                  font-medium transition-all cursor-pointer
        ${copied
          ? 'bg-green-50 border-green-200 text-green-700'
          : 'bg-red-50 border-red-100 text-red-600 hover:bg-red-100 hover:border-red-300'
        }`}
    >
      <span>{text}</span>
      <span className="text-[10px] opacity-50 group-hover:opacity-100 transition-opacity">
        {copied ? '✓' : '⎘'}
      </span>
    </button>
  );
}

export default function MissingSignals({ signals }) {
  if (!signals || signals.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          Missing from your positioning
        </h2>
        <span className="text-xs text-gray-400">Click any phrase to copy it</span>
      </div>
      <p className="text-xs text-gray-400 mb-3 leading-relaxed">
        These exact phrases appear in top-ranked competitors but not in your description.
        Add them to your website, LinkedIn, and Clutch profile.
      </p>
      <div className="flex flex-wrap gap-2">
        {signals.map((signal, i) => (
          <CopyChip key={i} text={signal} />
        ))}
      </div>
    </div>
  );
}
