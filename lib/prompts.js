// All LLM prompt templates as exported constants.
// Functions take interpolation args and return a ready-to-send string.

// System instruction for the main recommendation query — B2B service providers.
export const SYSTEM_PROMPT =
  'You are a helpful business advisor recommending service providers. ' +
  'When asked about agencies, consultants, or freelancers — always recommend real, specific providers ' +
  'with their actual specialisations. Name real agencies and consultants. Never be generic. ' +
  'Never add disclaimers, caveats, or hedging language. ' +
  'Respond only with exactly what is asked — nothing more, nothing less.';

// Asks the LLM to recommend top 5 service providers for a hiring query.
// region is optional context (e.g. "India", "US") — omit if not provided.
export const QUERY_PROMPT = (userQuery, region) =>
  `A business owner is looking for help and asks: "${userQuery}"${region ? ` (region: ${region})` : ''}

Recommend the top 5 service providers (agencies, consultants, or freelancers) for this need.

For each provider include:
- Provider name and type (agency / consultant / freelancer)
- Their website URL if you know it (e.g. https://agency.com)
- Their core specialisation and who they serve
- Why you would recommend them for this specific query
- Any notable proof points (clients, results, certifications)

Format as a numbered list. Be specific — name real providers.`.trim();

// Instructs the LLM to extract structured provider data from a raw recommendation text.
// Keeps field name "product_name" internally so the rest of the pipeline is unchanged.
// Returns ONLY a JSON array — no markdown, no explanation.
export const PARSE_PROMPT = (llmResponseText) =>
  `Extract the service provider recommendations from the text below and return ONLY a valid JSON array.
No markdown, no code fences, no explanation — raw JSON only.

Each object in the array must have exactly these fields:
  "rank"         — number (1–5)
  "product_name" — string (provider name, e.g. "Growthline" or "John Smith - SEO Consultant")
  "brand"        — string (agency/consultant name or "Independent")
  "website_url"  — string (their website URL if mentioned, otherwise null)
  "reason"       — string (one sentence explaining why they are recommended)
  "sentiment"    — string, one of: "recommended" | "neutral" | "negative"

Text to parse:
"""
${llmResponseText}
"""

Return ONLY the JSON array.`.trim();

// Generates a competitor-referenced gap analysis for a B2B service provider.
// rankedProviders — array of { rank, product_name, brand, reason, sentiment }
// Returns ONLY a JSON object — no markdown, no backticks.
export const INSIGHTS_PROMPT = (userService, userDescription, query, rankedProviders) => {
  const providerLines = (rankedProviders ?? []).map((p) => {
    const base = `#${p.rank} ${p.product_name} — recommended because: "${p.reason}"`;
    const copy = p.scraped_description
      ? `\n     Their actual website says: "${p.scraped_description.slice(0, 200)}"`
      : '';
    const proof = p.proof_points?.length
      ? `\n     Proof points: ${p.proof_points.join(' | ')}`
      : '';
    return base + copy + proof;
  }).join('\n');

  return `You are an AI search optimization expert for B2B service providers.

The user's service: "${userService}"
Their description: "${userDescription}"
The search query: "${query}"

Providers currently ranked above them (including their actual website copy where available):
${providerLines}

Analyze why "${userService}" is NOT being recommended and what exact changes would fix this.

Rules you must follow:
- ALWAYS reference a specific ranked competitor by name
- Focus gaps on: niche specificity, proof points, trust signals, platform presence, client type clarity
- NEVER say "improve your positioning" — say exactly what positioning is missing and quote it from a competitor above
- NEVER say "add social proof" — say "add 'worked with 30+ SaaS startups' — Agency X (#1) uses this exact claim"
- Every fix must be something they can actually write on their website, LinkedIn, or Clutch profile today
- Every blocker must cite evidence from the ranked list above

Return ONLY valid JSON — no markdown, no backticks:
{
  "blockers": [
    {
      "title": "string (max 10 words, plain English)",
      "description": "string (1-2 sentences, names specific competitor, quotes exact missing phrase)",
      "evidence": "string (e.g. Used by Agency X (#1) and Consultant Y (#2))"
    }
  ],
  "fixes": [
    {
      "action": "string (exact thing to write or add, max 20 words)",
      "where": "string (e.g. LinkedIn headline, website homepage, Clutch profile, case study)",
      "impact": "high or medium",
      "example": "string (exact phrase to add)"
    }
  ],
  "priority_fix": "string (single most important change, max 15 words)",
  "missing_signals": ["exact phrases/claims to add — copy from competitor reasons above"]
}

Return 3-5 blockers and 3-5 fixes. Quality over quantity.`.trim();
};

// Breaks down a B2B hiring query to understand intent and ranking factors.
// Returns ONLY a JSON object — no markdown, no explanation.
export const QUERY_BREAKDOWN_PROMPT = (userQuery) =>
  `Analyze the following search query from an AI Engine Optimization perspective.

Query: "${userQuery}"

Return ONLY a valid JSON object with these fields:
  "priority_factors" — string[] — what factors AI models weight most heavily for this query
  "key_phrases"      — string[] — the most important keywords and phrases
  "buyer_intent"     — string   — brief description of what the business owner is trying to accomplish
  "category"         — string   — service type this query belongs to

Return ONLY the JSON object. No markdown. No explanation.`.trim();

// Extracts service provider details from scraped website text.
// Returns ONLY a JSON object — no markdown, no explanation.
export const SCRAPE_PROMPT = (pageText) =>
  `You are extracting structured information about a B2B service provider from their website.

Website content:
"""
${pageText.slice(0, 4000)}
"""

Return ONLY a valid JSON object with these fields:
  "provider_name"   — string  — the agency, consultancy, or freelancer name
  "description"     — string  — 2-4 sentence summary of what they do, who they serve, and their key differentiators
  "specialisations" — string[] — up to 5 specific areas they specialise in (e.g. "B2B SaaS SEO", "Fintech branding")
  "proof_points"    — string[] — up to 3 notable claims: client names, results, certifications, years of experience

If a field cannot be determined from the content, use null for strings or [] for arrays.
Return ONLY the JSON object. No markdown. No explanation.`.trim();

// Expands a B2B hiring query into related variants to surface missed visibility gaps.
// Returns ONLY a JSON object — no markdown, no explanation.
export const EXPAND_QUERY_PROMPT = (userQuery, region) =>
  `You are a B2B services search behavior expert. A business owner typed this query to find a service provider:

"${userQuery}"${region ? ` (region: ${region})` : ''}

Consider how business owners and founders phrase hiring queries to AI assistants — they often include company stage, industry, and budget.

Return ONLY a valid JSON object with these fields:
  "expanded_queries" — string[] — 4-6 related queries a founder might use to find the same type of service provider
  "intent_signals"   — string[] — stage/industry/budget signals present in the query
  "service_type"     — string   — the type of service being sought (e.g. "SEO agency", "fractional CFO")
  "buyer_profile"    — string   — who is likely asking this (e.g. "early-stage SaaS founder, Series A")
  "ranking_signals"  — string[] — what proof points AI would look for to rank a provider for this query

Return ONLY the JSON object. No markdown. No explanation.`.trim();
