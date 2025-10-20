// llmService.js - stubbed LLM calls (replace with real Gemini/OpenAI calls)
const fetch = require('node-fetch');
require('dotenv').config();

const LLM_API_URL = process.env.LLM_API_URL;
const LLM_API_KEY = process.env.LLM_API_KEY;

const ALLOWED = ['Interested','Meeting Booked','Not Interested','Spam','Out of Office'];

async function classifyEmail(text) {
  // This is a robust wrapper for a JSON-mode LLM. Replace with your provider's SDK.
  if (!LLM_API_URL || !LLM_API_KEY) {
    // fallback heuristic: basic rules for demo
    if (/meeting|schedule|call|book/i.test(text)) return 'Meeting Booked';
    if (/unsubscribe|stop receiving|spam|promot/i.test(text)) return 'Spam';
    if (/thank you|not interested|no thanks|pass/i.test(text)) return 'Not Interested';
    return 'Interested';
  }

  const payload = {
    prompt: `Classify into one label only: ${ALLOWED.join(', ')}.\n\nEmail:\n${text}\n\nRespond JSON: {"category":"<label>"}`,
    max_tokens: 10
  };

  const res = await fetch(LLM_API_URL, {
    method: 'POST',
    headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${LLM_API_KEY}` },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    console.error('LLM classify failed', await res.text());
    return 'Uncategorized';
  }
  const j = await res.json();
  // adapt: many providers return text in j.choices[0].text
  const textOut = j.category || (j.choices && j.choices[0] && j.choices[0].text) || JSON.stringify(j);
  for (const label of ALLOWED) {
    if (String(textOut).includes(label)) return label;
  }
  return 'Uncategorized';
}

async function createEmbedding(text) {
  // Replace with real embedding API call. For demo return empty vector.
  return []; // qdrant expects floats
}

module.exports = { classifyEmail, createEmbedding };
 