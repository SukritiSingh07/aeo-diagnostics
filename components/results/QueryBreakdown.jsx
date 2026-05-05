import Badge from '@/components/ui/Badge';

export default function QueryBreakdown({ query_breakdown }) {
  if (!query_breakdown) return null;

  const { priority_factors = [], key_phrases = [], buyer_intent, category } = query_breakdown;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
          What AI looks for in this category
        </h2>
        {category && (
          <Badge variant="blue">{category}</Badge>
        )}
      </div>

      {/* Buyer intent */}
      {buyer_intent && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
            What your potential client actually wants:
          </p>
          <p className="text-sm text-gray-700 leading-relaxed">{buyer_intent}</p>
        </div>
      )}

      {/* Key phrases */}
      {key_phrases.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            Phrases that trigger recommendations:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {key_phrases.map((phrase, i) => (
              <span
                key={i}
                className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full"
              >
                {phrase}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Priority factors */}
      {priority_factors.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
            AI weighs these signals most:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {priority_factors.map((factor, i) => (
              <span
                key={i}
                className="text-xs bg-amber-50 text-amber-700 border border-amber-100 px-2.5 py-1 rounded-full"
              >
                {factor}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
