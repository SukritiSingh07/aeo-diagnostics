import OpenAI from 'openai';
import { SCRAPE_PROMPT } from './prompts.js';

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

// Extracts signal-rich text from HTML, discarding nav/footer/cookie/boilerplate noise.
function extractText(html) {
  return html
    // Remove entire noisy blocks before touching individual tags
    .replace(/<(script|style|noscript|iframe|svg|canvas|video|audio)[\s\S]*?<\/\1>/gi, '')
    .replace(/<(nav|header|footer|aside|form|dialog|figure)[\s\S]*?<\/\1>/gi, '')
    // Remove HTML comments
    .replace(/<!--[\s\S]*?-->/g, '')
    // Remove elements that are typically cookie banners / hidden overlays by attribute
    .replace(/<[^>]*(cookie|gdpr|consent|banner|popup|modal|overlay)[^>]*>[\s\S]*?<\/[^>]+>/gi, '')
    // Decode common HTML entities before stripping tags
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#?\w+;/g, ' ')
    // Strip remaining tags
    .replace(/<[^>]+>/g, ' ')
    // Collapse whitespace and blank lines
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Parses JSON from LLM output, stripping markdown fences if present.
function safeParseJSON(text) {
  try {
    const cleaned = text.replace(/```(?:json)?\n?/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

// Fetches a URL and returns the page's plain text body.
// Throws on network error or non-2xx response.
async function fetchPageText(url) {
  const res = await fetch(url, {
    headers: {
      // Mimic a browser so sites don't block the request
      'User-Agent':
        'Mozilla/5.0 (compatible; AEO-Diagnostic/1.0; +https://aeo-diagnostic.com)',
      Accept: 'text/html,application/xhtml+xml',
    },
    signal: AbortSignal.timeout(10_000), // 10 s timeout
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${url} — HTTP ${res.status}`);
  }

  const html = await res.text();
  return extractText(html);
}

// Calls Groq to extract structured provider details from page text.
async function extractWithLLM(pageText) {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: SCRAPE_PROMPT(pageText) }],
    temperature: 0,
  });
  return safeParseJSON(response.choices[0].message.content);
}

// Scrapes up to 3 competitor websites in parallel and merges the copy back
// into the providers list. Providers without a website_url are returned as-is.
// Never throws — failed scrapes are silently skipped.
//
// providers — array of { rank, product_name, brand, reason, website_url?, … }
// Returns the same array with scraped_description and proof_points added where available.
export async function scrapeCompetitors(providers = []) {
  const toScrape = providers.filter((p) => p.website_url).slice(0, 3);
  if (toScrape.length === 0) return providers;

  const results = await Promise.allSettled(
    toScrape.map(async (p) => {
      const data = await scrapeUrl(p.website_url);
      return {
        ...p,
        scraped_description: data.description ?? null,
        proof_points:        data.proof_points ?? [],
      };
    })
  );

  // Build a lookup from product_name → enriched provider
  const enriched = {};
  results
    .filter((r) => r.status === 'fulfilled')
    .forEach((r) => { enriched[r.value.product_name] = r.value; });

  return providers.map((p) => enriched[p.product_name] ?? p);
}

// Main tool: fetch a URL and extract service provider details via LLM.
//
// Returns:
//   { provider_name, description, specialisations, proof_points }
//
// Throws on fetch failure. Returns partial data if LLM extraction fails.
export async function scrapeUrl(url) {
  const pageText = await fetchPageText(url);
  const extracted = await extractWithLLM(pageText);

  return {
    provider_name:   extracted?.provider_name   ?? null,
    description:     extracted?.description     ?? null,
    specialisations: extracted?.specialisations ?? [],
    proof_points:    extracted?.proof_points    ?? [],
  };
}
