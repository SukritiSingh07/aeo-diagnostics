import OpenAI from 'openai';
import { PARSE_PROMPT } from './prompts.js';

// Uses Groq (free, fast) for JSON extraction — saves Gemini quota for the main query only.
const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
});

// Strips markdown code fences that LLMs sometimes wrap JSON in, then parses.
// Returns parsed value or null on failure.
function safeParseJSON(text) {
  try {
    const cleaned = text.replace(/```(?:json)?\n?/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

// Sends raw LLM text to Groq with PARSE_PROMPT to extract structured product data.
async function parseOneResponse(rawText) {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: PARSE_PROMPT(rawText) }],
    temperature: 0,
  });
  const parsed = safeParseJSON(response.choices[0].message.content);
  return Array.isArray(parsed) ? parsed : [];
}

// Takes the array of { name, text, latency_ms } from queryAllLLMs.
// Calls Groq on each model's raw text in parallel to extract structured product arrays.
// Returns:
//   perModel    — { [modelName]: ProductObject[] }
//   allProducts — flat merged array with source_model field added
//   competitors — deduplicated, sorted by mention frequency across models
export async function parseResponses(llmResults) {
  const parseJobs = llmResults.map(async ({ name, text }) => {
    const products = await parseOneResponse(text);
    return { name, products };
  });

  const settled = await Promise.allSettled(parseJobs);

  const perModel = {};
  for (const result of settled) {
    if (result.status === 'fulfilled') {
      const { name, products } = result.value;
      perModel[name] = products;
    }
  }

  // Flatten all products and tag each with which model produced it.
  const allProducts = Object.entries(perModel).flatMap(([modelName, products]) =>
    products.map((p) => ({ ...p, source_model: modelName }))
  );

  // Deduplicate by lowercased product_name and count cross-model mentions.
  const frequencyMap = {};
  for (const product of allProducts) {
    const key = product.product_name.toLowerCase().trim();
    if (!frequencyMap[key]) {
      frequencyMap[key] = { ...product, count: 0, models: [] };
    }
    frequencyMap[key].count += 1;
    frequencyMap[key].models.push(product.source_model);
  }

  const competitors = Object.values(frequencyMap).sort((a, b) => b.count - a.count);

  return { perModel, allProducts, competitors };
}
