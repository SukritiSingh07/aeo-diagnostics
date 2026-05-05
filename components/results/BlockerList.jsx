export default function BlockerList({ blockers }) {
  if (!blockers || blockers.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
        Why AI isn&apos;t recommending you
      </h2>


      <div className="space-y-3">
        {blockers.map((blocker, i) => (
          <div
            key={i}
            className="border border-gray-100 rounded-lg p-4 space-y-1.5"
          >
            <p className="text-sm font-semibold text-gray-800">{blocker.title}</p>

            {blocker.description && blocker.description !== blocker.title && (
              <p className="text-sm text-gray-600 leading-relaxed">{blocker.description}</p>
            )}

            {blocker.evidence && (
              <p className="text-xs text-gray-400 italic leading-relaxed">{blocker.evidence}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
