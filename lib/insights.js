import OpenAI from 'openai';
import { INSIGHTS_PROMPT, QUERY_BREAKDOWN_PROMPT } from './prompts.js';

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Strips markdown code fences and parses JSON. Returns null on failure.
function safeParseJSON(text) {
  try {
    const cleaned = text.replace(/```(?:json)?\n?/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

// Tries Groq first; falls back to OpenAI gpt-4o-mini on rate-limit or auth error.
async function callLLM(prompt) {
  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0,
    });
    return response.choices[0].message.content;
  } catch (err) {
    const shouldFallback = err.status === 429 || err.status === 401 || err.status === 403;
    if (shouldFallback && process.env.OPENAI_API_KEY) {
      console.warn('[insights] Groq failed, falling back to OpenAI:', err.message);
      const response = await openai.chat.completions.create({
        model: 'gpt-4.1-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0,
      });
      return response.choices[0].message.content;
    }
    throw err;
  }
}

// Generates a competitor-referenced gap analysis via two parallel Groq calls:
//   1. INSIGHTS_PROMPT        — blockers, fixes, priority_fix, missing_signals
//   2. QUERY_BREAKDOWN_PROMPT — query intent decomposition
//
// userService         — name of the user's service/agency
// serviceDescription  — user-supplied description
// query               — original search query
// rankedProviders     — parsedData.allProducts.slice(0, 5) — {rank, product_name, brand, reason, sentiment}
//
// Returns { blockers, fixes, priority_fix, missing_signals, query_breakdown }
export async function getInsights(userService, serviceDescription, query, rankedProviders = []) {
  const [insightsRaw, breakdownRaw] = await Promise.all([
    callLLM(INSIGHTS_PROMPT(userService, serviceDescription, query, rankedProviders)),
    callLLM(QUERY_BREAKDOWN_PROMPT(query)),
  ]);

  const insights = safeParseJSON(insightsRaw) ?? {
    blockers: [],
    fixes: [],
    priority_fix: null,
    missing_signals: [],
  };

  const queryBreakdown = safeParseJSON(breakdownRaw) ?? {
    priority_factors: [],
    key_phrases: [],
    buyer_intent: 'Unknown',
    category: 'Unknown',
  };

  return {
    blockers:         insights.blockers         ?? [],
    fixes:            insights.fixes            ?? [],
    priority_fix:     insights.priority_fix     ?? null,
    missing_signals:  insights.missing_signals  ?? [],
    query_breakdown:  queryBreakdown,
  };
}
