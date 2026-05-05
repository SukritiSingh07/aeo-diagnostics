export default function InsightsPanel({ insights }) {
  if (!insights) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Positioning gaps
        </h2>
        <p className="text-sm text-gray-400">
          Add your service description to see specific positioning gaps and suggestions.
        </p>
      </div>
    );
  }

  const { priority_theme, missing_keywords = [], competitor_strengths = [], suggestions = [] } = insights;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 space-y-6">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
        Positioning gaps
      </h2>

      {/* Priority theme callout */}
      {priority_theme && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 flex items-start gap-3">
          <span className="text-blue-500 mt-0.5">⚡</span>
          <div>
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-0.5">
              Priority Theme
            </p>
            <p className="text-sm font-medium text-blue-900">{priority_theme}</p>
          </div>
        </div>
      )}

      {/* Missing keywords */}
      {missing_keywords.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Add these exact phrases to your website and LinkedIn:
          </h3>
          <div className="flex flex-wrap gap-2">
            {missing_keywords.map((kw, i) => (
              <span
                key={i}
                className="bg-red-50 text-red-600 text-xs font-medium px-3 py-1 rounded-full border border-red-100"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Competitor strengths */}
      {competitor_strengths.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Why Competitors Win
          </h3>
          <ul className="space-y-1.5">
            {competitor_strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Specific changes to make:
          </h3>
          <ol className="space-y-2">
            {suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
                <span className="flex-shrink-0 flex items-center justify-center h-5 w-5 rounded-full bg-blue-100 text-blue-600 text-xs font-semibold">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
