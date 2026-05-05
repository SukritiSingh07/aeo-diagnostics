# AEO Diagnostic

**Find out if AI recommends your agency — and exactly what to fix if it doesn't.**

AEO Diagnostic queries multiple AI models simultaneously and tells B2B service providers (agencies, consultants, freelancers) where they rank in AI-generated recommendations. When potential clients ask AI who to hire, you either appear or you don't. This tool shows you where you stand and gives you specific, actionable fixes.

---

## What it does

1. **Run a query** — enter the search a potential client would use (e.g. *"best SEO agency for B2B SaaS startups"*)
2. **Add your service** — paste your agency name and a short description of what you do
3. **See your AI rank** — the tool fans out to Gemini and Groq, parses their responses, and shows you ranked among all recommended providers
4. **Get a gap analysis** — see exactly which phrases competitors use that you're missing, what's blocking your recommendations, and specific copy changes to make

---

## Features

| Feature | Description |
|---|---|
| **AI Rank** | Your position across Gemini + Groq, with per-model breakdown |
| **Competitor Table** | Every provider AI recommends — ranked, with reasons and cross-model frequency |
| **Missing Signals** | Exact phrases top competitors use that aren't in your description |
| **Blockers** | Specific reasons AI isn't recommending you, grounded in competitor evidence |
| **Fixes** | Actionable copy changes with example phrases you can copy directly |
| **Competitor Scraping** | Fetches competitor websites and injects their actual copy into the gap analysis |
| **Raw AI Responses** | Full Markdown-rendered responses from each model |

---

## Tech stack

- **Framework** — [Next.js 14](https://nextjs.org/) (App Router)
- **AI Models** — [Gemini 2.0 Flash](https://ai.google.dev/) · [Groq / LLaMA 3.3 70B](https://groq.com/)
- **State** — [Zustand](https://github.com/pmndrs/zustand)
- **Styling** — [Tailwind CSS](https://tailwindcss.com/)
- **Fuzzy matching** — [Fuse.js](https://fusejs.io/)
- **Markdown** — [react-markdown](https://github.com/remarkjs/react-markdown)

---

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/your-username/aeo-diagnostic.git
cd aeo-diagnostic
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env.local
```

Then fill in your API keys in `.env.local`:

```env
GEMINI_API_KEY=your_gemini_key_here
GROQ_API_KEY=your_groq_key_here
```

> **Where to get keys**
> - Gemini: [aistudio.google.com](https://aistudio.google.com/) → Get API key (free tier available)
> - Groq: [console.groq.com](https://console.groq.com/) → API Keys (free tier available)

`OPENAI_API_KEY` and `GROK_API_KEY` are optional — the tool works with just Gemini + Groq.

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project structure

```
aeo-diagnostic/
├── app/
│   ├── api/
│   │   ├── analyze/route.js   # Main analysis endpoint (fan-out → parse → rank → insights)
│   │   └── scrape/route.js    # Competitor URL scraping endpoint
│   ├── page.jsx               # Home page with form + results
│   └── results/page.jsx       # Dedicated results page
├── components/
│   ├── input/
│   │   └── QueryForm.jsx      # Query + service description form
│   └── results/
│       ├── RankHeader.jsx     # Rank status headline
│       ├── RankLadder.jsx     # Ranked list of AI-recommended providers
│       ├── CompetitorTable.jsx # Full competitor breakdown with model frequency
│       ├── MissingSignals.jsx # Copyable missing phrases
│       ├── BlockerList.jsx    # Why AI isn't recommending you
│       ├── FixList.jsx        # Specific copy changes to make
│       └── AISimulator.jsx    # Raw AI responses (collapsible)
├── data/
│   └── niche.config.js        # Active niche config (labels, example queries, categories)
├── lib/
│   ├── llm.config.js          # LLM adapters (Gemini, Groq)
│   ├── prompts.js             # All LLM prompts
│   ├── parser.js              # Parses raw LLM text → structured product arrays
│   ├── scorer.js              # Rank estimation + deduplication (buildRankTable)
│   ├── insights.js            # Gap analysis (blockers, fixes, missing signals)
│   └── scraper.js             # Competitor website scraping
└── store/
    └── results.store.js       # Zustand store for analysis results
```

---

## How the analysis works

```
User query + service description
        │
        ▼
  Fan-out to LLMs (Gemini + Groq in parallel)
        │
        ▼
  Parse raw responses → structured provider list
        │
        ├──► buildRankTable → deduplicated, rank-sorted providers
        │
        ├──► estimateRank → where does the user's service appear?
        │
        ├──► scrapeCompetitors → fetch top 3 competitor websites
        │         └── Groq extracts: description, specialisations, proof points
        │
        └──► getInsights → gap analysis using competitor copy
                  └── Returns: blockers, fixes, missing_signals, priority_fix
```

---

## API

### `POST /api/analyze`

**Request body**
```json
{
  "query": "best SEO agency for B2B SaaS startups",
  "product_name": "Growthline",
  "product_description": "We help B2B SaaS companies grow organic traffic through technical SEO and content. Clients include Series A–C startups. Average 3x traffic growth in 6 months."
}
```

`product_name` and `product_description` are optional — omitting them returns the competitor landscape without a personalised rank or gap analysis.

**Response shape**
```json
{
  "query": "...",
  "product_name": "...",
  "rank_result": { "status": "ranked|not_ranked|no_product", "overall_rank": 2, ... },
  "competitors": [{ "rank": 1, "product_name": "...", "reason": "...", "count": 2, "models": ["gemini", "groq"], "sentiment": "recommended" }],
  "blockers": [...],
  "fixes": [...],
  "missing_signals": [...],
  "priority_fix": "...",
  "raw_responses": { "gemini": "...", "groq": "..." },
  "models_used": ["gemini", "groq"],
  "latency_ms": { "gemini": 1200, "groq": 980 }
}
```

### `POST /api/scrape`

Scrapes a competitor URL and extracts structured copy.

```json
{ "url": "https://example.com" }
```

---

## License

MIT
