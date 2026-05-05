import Badge from '@/components/ui/Badge';

function scoreConfig(score) {
  if (score <= 3) return { ring: 'ring-red-400',   text: 'text-red-500',   label: 'Low visibility',    badge: 'red'   };
  if (score <= 6) return { ring: 'ring-amber-400', text: 'text-amber-500', label: 'Moderate visibility', badge: 'amber' };
  return           { ring: 'ring-green-400',  text: 'text-green-500', label: 'High visibility',    badge: 'green' };
}

const MODEL_COLORS = {
  gemini: 'blue',
  groq:   'purple',
  openai: 'green',
  grok:   'gray',
};

export default function ScoreCard({ visibility_score = 0, mentioned_in = [], matched_as }) {
  const cfg = scoreConfig(visibility_score);

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
        AI Visibility Score
      </h2>

      <div className="flex items-center gap-6">
        {/* Ring score */}
        <div
          className={`flex-shrink-0 flex flex-col items-center justify-center w-24 h-24 rounded-full ring-4 ${cfg.ring} bg-white`}
        >
          <span className={`text-4xl font-bold ${cfg.text}`}>{visibility_score}</span>
          <span className="text-xs text-gray-400 font-medium">/10</span>
        </div>

        <div className="flex flex-col gap-2">
          <span className={`text-sm font-semibold ${cfg.text}`}>{cfg.label}</span>

          {matched_as && (
            <p className="text-xs text-gray-400">
              Matched as &nbsp;
              <span className="font-medium text-gray-600">&quot;{matched_as}&quot;</span>
            </p>
          )}

          {mentioned_in.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {mentioned_in.map((model) => (
                <Badge key={model} variant={MODEL_COLORS[model] ?? 'gray'}>
                  {model}
                </Badge>
              ))}
              <span className="text-xs text-gray-400 self-center ml-1">mentioned your product</span>
            </div>
          ) : (
            <p className="text-xs text-gray-400">Not mentioned by any model</p>
          )}
        </div>
      </div>
    </div>
  );
}
