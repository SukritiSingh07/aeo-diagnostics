'use client';

import { useState } from 'react';
import { useAnalyze } from '@/hooks/useAnalyze';
import Spinner from '@/components/ui/Spinner';
import { getActiveNiche } from '@/data/niche.config';

// ── Niche config ───────────────────────────────────────────────────────────

const niche = getActiveNiche();

// Flatten all example queries from every sub-category — take first 4 unique ones.
const EXAMPLE_QUERIES = Object.values(niche.categories)
  .flatMap((sub) => Object.values(sub).flat())
  .slice(0, 4);

const ATTRIBUTES = niche.attributes;

// ── Mode config ────────────────────────────────────────────────────────────

const MODES = [
  {
    id: 'my-product',
    label: 'My service',
    subtext: 'Check my visibility',
    nameLabel: 'Your agency / service name',
    descriptionLabel: 'What makes your service unique?',
    namePlaceholder: 'e.g. Growthline, The Content Lab, Studio Minimal',
    descriptionPlaceholder:
      'e.g. We help B2B SaaS companies grow organic traffic through technical SEO and content. Google Partner certified. Worked with 30+ SaaS startups.',
    infoNote:
      'Enter your agency or consulting service details to see if AI recommends you when clients search',
  },
  {
    id: 'competitor',
    label: 'Competitor',
    subtext: 'Why do they get recommended?',
    nameLabel: 'Competitor agency or consultant name',
    descriptionLabel: 'Their service description or positioning',
    namePlaceholder: 'e.g. Rival Agency or Consultant Name',
    descriptionPlaceholder: 'Describe what they offer and who they serve…',
    infoNote:
      'Enter a competitor agency or consultant to see why AI recommends them over you',
  },
  {
    id: 'explore',
    label: 'Explore',
    subtext: 'Research the landscape',
    nameLabel: '',
    descriptionLabel: '',
    namePlaceholder: '',
    descriptionPlaceholder: '',
    infoNote:
      'Search any service category to see which providers AI recommends — no service details needed',
  },
];

// ── Shared input className ─────────────────────────────────────────────────

const inputCls =
  'w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm text-gray-800 ' +
  'placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-400 ' +
  'focus:border-transparent transition';

// ── Component ──────────────────────────────────────────────────────────────

export default function QueryForm() {
  const [mode, setMode]                       = useState('my-product');
  const [query, setQuery]                     = useState('');
  const [providerName, setProviderName]       = useState('');
  const [serviceDescription, setServiceDesc] = useState('');
  const [profileUrl, setProfileUrl]           = useState('');
  const [specialisation, setSpecialisation]   = useState('');
  const [isAutoFilling, setIsAutoFilling]     = useState(false);
  const [scrapeError, setScrapeError]         = useState('');

  const { analyze, isLoading, error } = useAnalyze();

  const currentMode  = MODES.find((m) => m.id === mode);
  const showFields   = mode !== 'explore';
  const canSubmit    = query.trim().length >= 3;

  // ── Handlers ──────────────────────────────────────────────────────────

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    await analyze({
      query,
      product_name:        providerName,
      product_description: serviceDescription,
      niche:               specialisation,
      mode,
    });
  }

  async function handleAutoFill() {
    setScrapeError('');
    setIsAutoFilling(true);
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: profileUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setScrapeError(data.error ?? 'Could not extract details from that URL.');
      } else {
        if (data.provider_name) setProviderName(data.provider_name);

        // Build a rich description: base description + specialisations + proof points
        // so the gap analysis has the fullest possible picture of the user's positioning
        const parts = [];
        if (data.description)                     parts.push(data.description);
        if (data.specialisations?.length)         parts.push(`Specialisations: ${data.specialisations.join(', ')}.`);
        if (data.proof_points?.length)            parts.push(`Proof points: ${data.proof_points.join(' ')}`);
        if (parts.length) setServiceDesc(parts.join(' '));
      }
    } catch {
      setScrapeError('Network error — could not reach the URL.');
    } finally {
      setIsAutoFilling(false);
    }
  }

  function toggleSpecialisation(attr) {
    setSpecialisation((prev) => (prev === attr ? '' : attr));
  }

  // ── Render ─────────────────────────────────────────────────────────────

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 w-full max-w-2xl">
      <h2 className="text-lg font-semibold text-gray-800 mb-1">Check AI Visibility</h2>
      <p className="text-sm text-gray-400 mb-5">
        See if your {niche.product_type} appears when business owners ask AI who to hire.
      </p>

      {/* Mode toggle — 3 columns */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {MODES.map(({ id, label, subtext }) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`flex flex-col items-center justify-center h-16 px-2 rounded-xl border text-center transition-all
              ${mode === id
                ? 'bg-[#3C3489] border-[#3C3489] text-[#EEEDFE]'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
              }`}
          >
            <span className="text-sm font-semibold leading-tight">{label}</span>
            <span className={`text-xs mt-0.5 ${mode === id ? 'text-[#c5c2f5]' : 'text-gray-400'}`}>
              {subtext}
            </span>
          </button>
        ))}
      </div>

      {/* Mode info note — shown for all modes */}
      {currentMode.infoNote && (
        <div className={`flex items-start gap-2 text-xs px-3 py-2.5 rounded-lg mb-4 ${
          mode === 'competitor'
            ? 'bg-blue-50 text-blue-600 border border-blue-100'
            : 'bg-gray-50 text-gray-500 border border-gray-100'
        }`}>
          <span className="mt-px flex-shrink-0">{mode === 'competitor' ? 'ℹ️' : '💡'}</span>
          <span>{currentMode.infoNote}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Search query */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            What would your client ask AI? <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. best SEO agency for B2B SaaS startups"
            required
            className={inputCls}
          />

          {/* Example query pills */}
          <div className="mt-2">
            <p className="text-xs text-gray-400 mb-1.5">or try an example</p>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_QUERIES.map((eq) => (
                <button
                  key={eq}
                  type="button"
                  onClick={() => setQuery(eq)}
                  className="text-xs border border-gray-200 text-gray-500 px-2.5 py-1 rounded-full
                             hover:border-gray-400 hover:text-gray-700 transition-colors"
                >
                  {eq}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Provider fields — hidden in Explore mode */}
        {showFields && (
          <>
            {/* Website URL with auto-fill */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Your website URL
                <span className="ml-1.5 text-xs text-gray-400 font-normal">
                  optional — auto-fills details below
                </span>
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={profileUrl}
                  onChange={(e) => setProfileUrl(e.target.value)}
                  placeholder="https://yourwebsite.com or linkedin.com/company/..."
                  className={`${inputCls} flex-1`}
                />
                <button
                  type="button"
                  onClick={handleAutoFill}
                  disabled={isAutoFilling || !profileUrl.trim()}
                  className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium
                             bg-gray-100 text-gray-600 rounded-lg border border-gray-200
                             hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isAutoFilling ? <><Spinner size="sm" /> Filling…</> : 'Auto-fill from website'}
                </button>
              </div>
              {scrapeError ? (
                <p className="text-xs text-red-500 mt-1.5">{scrapeError}</p>
              ) : (
                <p className="text-xs text-gray-400 mt-1.5">
                  We&apos;ll extract your service description, specialisations, and positioning automatically
                </p>
              )}
            </div>

            {/* Provider name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {currentMode.nameLabel}
                <span className="ml-1.5 text-xs text-gray-400 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={providerName}
                onChange={(e) => setProviderName(e.target.value)}
                placeholder={currentMode.namePlaceholder}
                className={inputCls}
              />
            </div>

            {/* Service description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {currentMode.descriptionLabel}
                <span className="ml-1.5 text-xs text-gray-400 font-normal">(optional)</span>
              </label>
              <textarea
                value={serviceDescription}
                onChange={(e) => setServiceDesc(e.target.value)}
                placeholder={currentMode.descriptionPlaceholder}
                rows={3}
                className={`${inputCls} resize-none`}
              />
              {mode === 'my-product' && (
                <p className="text-xs text-gray-400 mt-1.5 leading-relaxed">
                  Include your niche, who you serve, results you&apos;ve achieved, and any
                  certifications or proof points — the more specific, the better your gap analysis
                </p>
              )}
            </div>
          </>
        )}

        {/* Specialisation pills */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {niche.attribute_label}
            <span className="ml-1.5 text-xs text-gray-400 font-normal">(optional)</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {ATTRIBUTES.map((attr) => (
              <button
                key={attr}
                type="button"
                onClick={() => toggleSpecialisation(attr)}
                className={`text-xs px-3 py-1 rounded-full border transition-colors
                  ${specialisation === attr
                    ? 'bg-[#EEEDFE] border-[#AFA9EC] text-[#3C3489] font-medium'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400 hover:text-gray-700'
                  }`}
              >
                {attr}
              </button>
            ))}
          </div>
        </div>

        {/* Error */}
        {error && (
          <p className="text-sm text-red-500 bg-red-50 px-4 py-2.5 rounded-lg border border-red-100">
            {error}
          </p>
        )}

        {/* Submit */}
        <div>
          <button
            type="submit"
            disabled={isLoading || !canSubmit}
            className={`w-full text-sm font-medium py-2.5 rounded-lg transition-colors
              flex items-center justify-center gap-2
              ${canSubmit && !isLoading
                ? 'bg-[#3C3489] hover:bg-[#2e2870] text-white'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
          >
            {isLoading ? (
              <><Spinner size="sm" /> Analysing…</>
            ) : (
              'Analyse AI Visibility'
            )}
          </button>

          <p className={`text-xs text-center mt-2 transition-colors ${
            canSubmit ? 'text-gray-400' : 'text-gray-300'
          }`}>
            {canSubmit
              ? 'Checking across Gemini and Groq — takes ~10 seconds'
              : 'Enter a hiring query to get started'}
          </p>
        </div>

      </form>
    </div>
  );
}
