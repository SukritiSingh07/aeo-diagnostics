'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';

const MODEL_COLORS = {
  gemini: 'blue',
  groq:   'purple',
  openai: 'green',
  grok:   'gray',
};

const DOT_CLASS = {
  blue:   'bg-blue-500',
  purple: 'bg-purple-500',
  green:  'bg-green-500',
  gray:   'bg-gray-400',
};

// Markdown component overrides — scoped styles for the response card
const mdComponents = {
  h1: ({ children }) => <h1 className="text-base font-bold text-gray-800 mt-4 mb-1">{children}</h1>,
  h2: ({ children }) => <h2 className="text-sm font-semibold text-gray-800 mt-3 mb-1">{children}</h2>,
  h3: ({ children }) => <h3 className="text-sm font-semibold text-gray-700 mt-2 mb-0.5">{children}</h3>,
  p:  ({ children }) => <p  className="text-sm text-gray-600 leading-relaxed mb-2">{children}</p>,
  ul: ({ children }) => <ul className="list-disc list-inside space-y-1 mb-2">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 mb-2">{children}</ol>,
  li: ({ children }) => <li className="text-sm text-gray-600 leading-relaxed">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-gray-800">{children}</strong>,
  em:     ({ children }) => <em     className="italic text-gray-600">{children}</em>,
  code:   ({ children }) => (
    <code className="bg-gray-100 text-purple-700 text-xs font-mono px-1.5 py-0.5 rounded">
      {children}
    </code>
  ),
  hr: () => <hr className="border-gray-100 my-3" />,
};

function ModelCard({ model, text, latency }) {
  const [expanded, setExpanded] = useState(false);
  const isLong      = text && text.length > 600;
  const displayText = expanded || !isLong ? text : text.slice(0, 600) + '\n\n…';
  const color       = MODEL_COLORS[model] ?? 'gray';

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${DOT_CLASS[color]}`} />
          <span className="text-sm font-semibold text-gray-800 capitalize">{model}</span>
        </div>
        {latency != null && (
          <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
            {latency.toLocaleString()} ms
          </span>
        )}
      </div>

      {/* Markdown-rendered response */}
      <div className="bg-gray-50 rounded-lg px-4 py-3 text-sm">
        {text ? (
          <ReactMarkdown components={mdComponents}>{displayText}</ReactMarkdown>
        ) : (
          <span className="text-gray-300 italic text-sm">No response</span>
        )}
      </div>

      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-[#3C3489] hover:text-[#2e2870] text-left transition-colors font-medium"
        >
          {expanded ? 'Show less ↑' : 'Show full response ↓'}
        </button>
      )}
    </div>
  );
}

export default function AISimulator({ raw_responses = {}, models_used = [], latency_ms = {} }) {
  const [open, setOpen] = useState(false);

  if (models_used.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      {/* Toggle header */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
      >
        <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          Raw AI Responses
        </span>
        <span className="text-xs text-gray-400 flex items-center gap-2">
          {models_used.map((m) => (
            <span key={m} className="capitalize">{m}</span>
          ))}
          <span className="ml-1 text-gray-300">{open ? '▲' : '▼'}</span>
        </span>
      </button>

      {/* Collapsible content */}
      {open && (
        <div className="px-6 pb-6 pt-2 border-t border-gray-50">
          <div className={`grid gap-4 ${models_used.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
            {models_used.map((model) => (
              <ModelCard
                key={model}
                model={model}
                text={raw_responses[model]}
                latency={latency_ms[model]}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
