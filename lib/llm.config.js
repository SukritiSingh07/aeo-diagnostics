import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';
import { SYSTEM_PROMPT } from './prompts.js';

// Models to query — comment a line out to disable that model.
export const ACTIVE_MODELS = [
  'gemini',
  'groq',
  'openai',
  // 'grok',
];

// --- Adapter: Gemini (Google Generative AI, gemini-2.0-flash) ---
async function queryGemini(prompt) {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    systemInstruction: SYSTEM_PROMPT,
  });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

// --- Adapter: Groq (OpenAI-compatible, llama3-70b-8192) ---
async function queryGroq(prompt) {
  const client = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
  });
  const response = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
  });
  return response.choices[0].message.content;
}

// --- Adapter: OpenAI (gpt-4.1-mini) ---
async function queryOpenAI(prompt) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.chat.completions.create({
    model: 'gpt-4.1-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
  });
  return response.choices[0].message.content;
}

// --- Adapter: Grok (xAI, OpenAI-compatible) — disabled ---
// async function queryGrok(prompt) {
//   const client = new OpenAI({
//     apiKey: process.env.GROK_API_KEY,
//     baseURL: 'https://api.x.ai/v1',
//   });
//   const response = await client.chat.completions.create({
//     model: 'grok-beta',
//     messages: [
//       { role: 'system', content: SYSTEM_PROMPT },
//       { role: 'user', content: prompt },
//     ],
//   });
//   return response.choices[0].message.content;
// }

const ADAPTERS = {
  gemini: queryGemini,
  groq: queryGroq,
  openai: queryOpenAI,
  // grok: queryGrok,
};

// Sends prompt to all active models in parallel via Promise.allSettled.
// Failed models are silently skipped so one bad API key never blocks the rest.
// Returns array of { name, text, latency_ms }.
export async function queryAllLLMs(prompt) {
  const tasks = ACTIVE_MODELS.map((name) => {
    const adapter = ADAPTERS[name];
    const start = Date.now();
    return adapter(prompt).then((text) => ({
      name,
      text,
      latency_ms: Date.now() - start,
    }));
  });

  const settled = await Promise.allSettled(tasks);

  settled
    .filter((r) => r.status === 'rejected')
    .forEach((r, i) => console.error(`[llm] ✖ ${ACTIVE_MODELS[i]} failed:`, r.reason));

  return settled
    .filter((r) => r.status === 'fulfilled')
    .map((r) => r.value);
}
