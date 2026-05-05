import Fuse from 'fuse.js';
import OpenAI from 'openai';

// ── Groq client (used only for the LLM estimation path) ───────────────────
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

// ── Shared helpers ─────────────────────────────────────────────────────────

function fuseSearch(list, query) {
  if (!list || list.length === 0) return [];
  const fuse = new Fuse(list, {
    keys: ['product_name', 'brand'],
    threshold: 0.4,
    includeScore: true,
  });
  return fuse.search(query);
}

function safeParseJSON(text) {
  try {
    const cleaned = text.replace(/```(?:json)?\n?/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

// Builds a deduplicated, rank-sorted list — avg_rank averaged across all models.
// Exported so route.js can pass a clean list to getInsights.
export function buildRankTable(allProducts) {
  const accum = {};
  for (const p of allProducts) {
    const key = p.product_name.toLowerCase().trim();
    if (!accum[key]) accum[key] = { ref: p, total: 0, n: 0 };
    accum[key].total += p.rank ?? 5;
    accum[key].n += 1;
  }
  return Object.values(accum)
    .map(({ ref, total, n }) => ({ ...ref, avg_rank: total / n }))
    .sort((a, b) => a.avg_rank - b.avg_rank);
}

// Maps a ranked product to the { rank, product_name, brand, reason } wire shape.
function toRankEntry(p) {
  return {
    rank: Math.round(p.avg_rank),
    product_name: p.product_name,
    brand: p.brand ?? '',
    reason: p.reason ?? '',
  };
}

// ── scoreVisibility (kept for backwards compatibility) ─────────────────────
// Scoring breakdown (max 10):
//   +5  — product mentioned in ALL active models
//   +2  — product mentioned in at least one model (but not all)
//   +3  — best rank across models is 1–3
//   +1  — best rank across models is 4–5
//   +2  — at least one model marked sentiment as "recommended"

export function scoreVisibility(parsedData, productName) {
  const { perModel, allProducts } = parsedData;
  const modelNames = Object.keys(perModel);

  const nullResult = {
    total: 0,
    mentioned_in: [],
    rank: Object.fromEntries(modelNames.map((m) => [m, null])),
    matched_as: null,
  };

  if (!productName || allProducts.length === 0) return nullResult;

  const globalMatches = fuseSearch(allProducts, productName);
  if (globalMatches.length === 0) return nullResult;

  const matchedName = globalMatches[0].item.product_name;
  const mentionedIn = [];
  const rankPerModel = {};

  for (const [model, products] of Object.entries(perModel)) {
    const modelMatches = fuseSearch(products, matchedName);
    if (modelMatches.length > 0) {
      mentionedIn.push(model);
      rankPerModel[model] = modelMatches[0].item.rank ?? null;
    } else {
      rankPerModel[model] = null;
    }
  }

  let score = 0;
  if (modelNames.length > 0 && mentionedIn.length === modelNames.length) score += 5;
  else if (mentionedIn.length >= 1) score += 2;

  const validRanks = Object.values(rankPerModel).filter((r) => r !== null);
  if (validRanks.length > 0) {
    const bestRank = Math.min(...validRanks);
    score += bestRank <= 3 ? 3 : 1;
  }

  const allMatchedFuse = new Fuse(allProducts, { keys: ['product_name', 'brand'], threshold: 0.4 });
  const allMatchedItems = allMatchedFuse.search(matchedName).map((r) => r.item);
  if (allMatchedItems.some((p) => p.sentiment === 'recommended')) score += 2;

  return {
    total: Math.min(score, 10),
    mentioned_in: mentionedIn,
    rank: rankPerModel,
    matched_as: matchedName,
  };
}

// ── estimateRank ───────────────────────────────────────────────────────────
// Answers: "Where does MY product stand in AI rankings?"
//
// parsedData       — output of parseResponses: { perModel, allProducts, competitors }
// productName      — user's product name (may be empty string)
// productDescription — user's product description (may be empty string)
// query            — original search query (used in the estimation prompt)
//
// Returns one of three shapes:
//   { status: 'no_product', message }
//   { status: 'ranked',     rank_per_model, overall_rank, mentioned_in, matched_as, above, below, reason, what_its_missing, confidence, estimated_rank }
//   { status: 'not_ranked', estimated_rank, confidence, reason, what_its_missing, mentioned_in, rank_per_model, overall_rank, matched_as, above, below }

export async function estimateRank(parsedData, productName, productDescription, query = '') {
  const { perModel, allProducts, competitors } = parsedData;

  // Pre-compute avg rank per unique product (used for above/below in all cases)
  const ranked = buildRankTable(allProducts);

  // ── Case: nothing to work with — still return the category landscape ──
  if (!productName && !productDescription) {
    return {
      status: 'no_product',
      message: 'Enter your product name to see where you rank',
      above: ranked.map(toRankEntry),
      below: [],
      mentioned_in: [],
      rank_per_model: null,
      overall_rank: null,
      estimated_rank: null,
      confidence: null,
      matched_as: null,
      reason: null,
      what_its_missing: null,
    };
  }

  // ── Case: try fuzzy name match ─────────────────────────────────────────
  if (productName) {
    const globalMatches = fuseSearch(allProducts, productName);

    if (globalMatches.length > 0) {
      const matchedName = globalMatches[0].item.product_name;
      const matchedKey  = matchedName.toLowerCase().trim();

      const mentionedIn  = [];
      const rankPerModel = {};

      for (const [model, products] of Object.entries(perModel)) {
        const modelMatches = fuseSearch(products, matchedName);
        if (modelMatches.length > 0) {
          mentionedIn.push(model);
          rankPerModel[model] = modelMatches[0].item.rank ?? null;
        } else {
          rankPerModel[model] = null;
        }
      }

      const validRanks = Object.values(rankPerModel).filter((r) => r !== null);
      const overallRank =
        validRanks.length > 0
          ? Math.round(validRanks.reduce((a, b) => a + b, 0) / validRanks.length)
          : null;

      const otherProducts = ranked.filter((p) => p.product_name.toLowerCase().trim() !== matchedKey);
      const above = otherProducts.filter((p) => p.avg_rank < (overallRank ?? 999)).map(toRankEntry);
      const below = otherProducts.filter((p) => p.avg_rank > (overallRank ?? -1)).map(toRankEntry);

      return {
        status: 'ranked',
        rank_per_model: rankPerModel,
        overall_rank: overallRank,
        estimated_rank: null,
        confidence: null,
        mentioned_in: mentionedIn,
        matched_as: matchedName,
        above,
        below,
        reason: null,
        what_its_missing: null,
      };
    }
  }

  // ── Case: name given but not found, no description to estimate with ────
  if (!productDescription) {
    return {
      status: 'no_product',
      message: productName
        ? `"${productName}" wasn't found in AI results — add a description to estimate your position.`
        : 'Enter your product name to see where you rank',
    };
  }

  // Build ranked product list for the prompt
  const productList = competitors
    .slice(0, 5)
    .map((p, i) => `${i + 1}. ${p.product_name} by ${p.brand ?? 'Unknown'}: ${p.reason ?? 'no reason provided'}`)
    .join('\n');

  const estimationPrompt =
    `Given these AI-recommended products${query ? ` for '${query}'` : ''}:\n` +
    `${productList}\n\n` +
    `And this product description:\n'${productDescription}'\n\n` +
    `Where would this product rank in this list and why?\n` +
    `Return ONLY valid JSON:\n` +
    `{\n` +
    `  "estimated_rank": <number 1-5>,\n` +
    `  "confidence": "<high|medium|low>",\n` +
    `  "reason": "<why it would rank here, max 20 words>",\n` +
    `  "what_its_missing": "<single most important gap, max 15 words>"\n` +
    `}`;

  // Defaults used if the LLM call fails
  let estimated_rank   = 4;
  let confidence       = 'low';
  let reason           = 'Not enough information to determine rank accurately.';
  let what_its_missing = 'More product details needed for precise analysis.';

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: estimationPrompt }],
      temperature: 0,
    });
    const parsed = safeParseJSON(response.choices[0].message.content);
    if (parsed) {
      estimated_rank   = parsed.estimated_rank   ?? estimated_rank;
      confidence       = parsed.confidence       ?? confidence;
      reason           = parsed.reason           ?? reason;
      what_its_missing = parsed.what_its_missing ?? what_its_missing;
    }
  } catch (err) {
    console.error('[estimateRank] LLM estimation failed:', err.message);
  }

  const above = ranked.filter((p) => p.avg_rank < estimated_rank).map(toRankEntry);
  const below = ranked.filter((p) => p.avg_rank > estimated_rank).map(toRankEntry);

  return {
    status: 'not_ranked',
    estimated_rank,
    confidence,
    reason,
    what_its_missing,
    mentioned_in: [],
    rank_per_model: null,
    overall_rank: null,
    matched_as: null,
    above,
    below,
  };
}
