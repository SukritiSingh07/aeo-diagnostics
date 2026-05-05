import { NextResponse } from 'next/server';
import { QUERY_PROMPT } from '@/lib/prompts';
import { queryAllLLMs } from '@/lib/llm.config';
import { parseResponses } from '@/lib/parser';
import { estimateRank, buildRankTable } from '@/lib/scorer';
import { getInsights } from '@/lib/insights';
import { scrapeCompetitors } from '@/lib/scraper';

export async function POST(request) {
  try {
    // ── 1. Parse & validate request body ────────────────────────────────────
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
    }

    const { query, product_name, product_description } = body ?? {};

    if (!query || typeof query !== 'string' || query.trim() === '') {
      return NextResponse.json(
        { error: '`query` is required and must be a non-empty string.' },
        { status: 400 }
      );
    }

    const cleanQuery       = query.trim();
    const cleanProduct     = product_name?.trim()     ?? '';
    const cleanDescription = product_description?.trim() ?? '';

    console.log(
      `[analyze] ▶ query="${cleanQuery}" | product="${cleanProduct || 'none'}" | description=${cleanDescription ? 'yes' : 'no'}`
    );

    // ── 2. Fan-out to all active LLMs ────────────────────────────────────────
    const prompt = QUERY_PROMPT(cleanQuery);
    console.log(`[analyze] Querying LLMs… (prompt ${prompt.length} chars)`);

    const llmResults = await queryAllLLMs(prompt);

    if (llmResults.length === 0) {
      return NextResponse.json(
        { error: 'All LLM adapters failed. Check API keys in .env.local.' },
        { status: 502 }
      );
    }

    console.log(
      `[analyze] LLM responses received from: [${llmResults.map((r) => r.name).join(', ')}]`
    );

    // ── 3. Parse raw text → structured product arrays ────────────────────────
    console.log('[analyze] Parsing LLM responses…');
    const parsedData = await parseResponses(llmResults);
    console.log(
      `[analyze] Parsed ${parsedData.allProducts.length} total mentions, ` +
        `${parsedData.competitors.length} unique products`
    );

    // ── 4. Deduplicate + rank-sort providers (used in both rank + insights) ──
    const rankedProviders = buildRankTable(parsedData.allProducts)
      .slice(0, 5)
      .map((p, i) => ({
        rank:         i + 1,
        product_name: p.product_name,
        brand:        p.brand        ?? '',
        reason:       p.reason       ?? '',
        website_url:  p.website_url  ?? null,
      }));

    // ── 5. Estimate rank + scrape competitors in parallel ────────────────────
    console.log(`[analyze] Estimating rank + scraping competitors…`);
    const [rankResult, enrichedProviders] = await Promise.all([
      estimateRank(parsedData, cleanProduct, cleanDescription, cleanQuery),
      cleanDescription
        ? scrapeCompetitors(rankedProviders).catch((err) => {
            console.warn('[analyze] Competitor scrape failed (non-fatal):', err.message);
            return rankedProviders;
          })
        : Promise.resolve(rankedProviders),
    ]);
    console.log(
      `[analyze] Rank result: status=${rankResult.status} | ` +
        `overall_rank=${rankResult.overall_rank ?? rankResult.estimated_rank ?? 'n/a'} | ` +
        `competitors scraped: ${enrichedProviders.filter((p) => p.scraped_description).length}`
    );

    // ── 6. Generate insights → blockers + fixes ──────────────────────────────
    let blockers         = null;
    let fixes            = null;
    let priority_fix     = null;
    let missing_signals  = null;

    if (cleanDescription) {
      console.log('[analyze] Generating insights…');
      try {
        const insights = await getInsights(
          cleanProduct,
          cleanDescription,
          cleanQuery,
          enrichedProviders,
        );

        blockers         = insights.blockers;
        fixes            = insights.fixes;
        priority_fix     = insights.priority_fix;
        missing_signals  = insights.missing_signals;

        console.log(
          `[analyze] Insights ready | ${blockers.length} blocker(s) | ${fixes.length} fix(es)`
        );
      } catch (err) {
        console.warn('[analyze] Insights failed (non-fatal):', err.message);
      }
    } else {
      console.log('[analyze] Skipping insights — no product_description provided');
    }

    // ── 7. Build ancillary fields ────────────────────────────────────────────
    const rawResponses = Object.fromEntries(llmResults.map(({ name, text })       => [name, text]));
    const latencyMs    = Object.fromEntries(llmResults.map(({ name, latency_ms }) => [name, latency_ms]));
    const modelsUsed   = llmResults.map((r) => r.name);

    console.log('[analyze] ✓ Analysis complete');

    // ── 8. Return unified response ───────────────────────────────────────────
    return NextResponse.json({
      query:        cleanQuery,
      product_name: cleanProduct || null,

      rank_result: {
        status:         rankResult.status,
        rank_per_model: rankResult.rank_per_model  ?? null,
        overall_rank:   rankResult.overall_rank    ?? null,
        estimated_rank: rankResult.estimated_rank  ?? null,
        confidence:     rankResult.confidence      ?? null,
        mentioned_in:   rankResult.mentioned_in    ?? [],
        matched_as:     rankResult.matched_as      ?? null,
        above:          rankResult.above           ?? [],
        below:          rankResult.below           ?? [],
        what_its_missing: rankResult.what_its_missing ?? null,
        reason:           rankResult.reason           ?? null,
        // surface the no_product message when applicable
        message:          rankResult.message          ?? null,
      },

      // Full competitor table — rank-sorted, deduplicated, with cross-model frequency
      competitors: rankedProviders.map((p) => {
        const match = parsedData.competitors.find(
          (c) => c.product_name.toLowerCase() === p.product_name.toLowerCase()
        );
        return {
          rank:         p.rank,
          product_name: p.product_name,
          brand:        p.brand,
          reason:       p.reason,
          sentiment:    match?.sentiment ?? 'recommended',
          count:        match?.count     ?? 1,
          models:       match?.models    ?? [],
        };
      }),

      blockers,
      fixes,
      priority_fix,
      missing_signals,

      raw_responses: rawResponses,
      models_used:   modelsUsed,
      latency_ms:    latencyMs,
    });
  } catch (error) {
    console.error('[analyze] ✖ Fatal error:', error);
    return NextResponse.json(
      { error: 'Analysis failed.', message: error.message },
      { status: 500 }
    );
  }
}
