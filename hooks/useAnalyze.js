'use client';

import { useRouter } from 'next/navigation';
import { useResultsStore } from '@/store/results.store';

export function useAnalyze() {
  const { setResults, setLoading, setError, isLoading, error } = useResultsStore();
  const router = useRouter();

  async function analyze(payload) {
    setLoading(true);
    setError(null);
    router.push('/results');
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed.');
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return { analyze, isLoading, error };
}
