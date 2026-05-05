'use client';

import { create } from 'zustand';

export const useResultsStore = create((set) => ({
  results: null,
  isLoading: false,
  error: null,

  setResults: (results) => set({ results }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set({ results: null, isLoading: false, error: null }),
}));
