/**
 * prompts.js — Centralised prompt templates for Telugu Script Generator
 *
 * Designed for easy extension:
 *   - Add new FORMAT_PROMPTS entries for new output formats
 *   - Add new DIALECT_INSTRUCTIONS for new regional variants
 *   - Plug into a RAG pipeline by prepending retrieved context chunks
 */

"use strict";

// ─── Format-specific prompt hints ────────────────────────────────────────────

export const FORMAT_PROMPTS = {
  reel: `
- Max 30 seconds of speech (approx. 60-70 Telugu words)
- Hook must land in first 2 seconds
- Punchy, visual-first language
- End with a strong CTA for follows/shares`,

  short: `
- 60 seconds of speech (approx. 120-140 Telugu words)
- Include a data point or surprising fact mid-script
- Conversational but credible tone
- End with a question to drive comments`,

  explainer: `
- 90 seconds (approx. 180-200 Telugu words)
- Three-act structure: What happened → Why it matters → What's next
- Slower, clearer delivery for comprehension
- Include a simple analogy if complex topic`,

  breaking: `
- Fast, urgent delivery
- Lead with the most critical fact immediately
- Keep to present/future tense for immediacy
- No filler phrases — every word must carry information`,
};

// ─── Dialect-specific instructions ───────────────────────────────────────────

export const DIALECT_INSTRUCTIONS = {
  standard: `
Use standard literary Telugu (శాసన తెలుగు) suitable for formal news broadcasts.
Avoid slang. Use full verb forms. Formal honorifics where appropriate.`,

  hyderabad: `
Use Hyderabad colloquial Telugu mixed with Urdu/Hindi loanwords common in the city.
Examples: "మళ్ళీ" for "again", Urdu terms like "జనాలు", "రాస్తా" are acceptable.
Keep it relatable for urban Hyderabad audiences aged 18-35.`,

  coastal: `
Use Coastal Andhra dialect (Krishna, Guntur, East/West Godavari regions).
Include characteristic coastal vocabulary and pronunciation hints.
Avoid Hyderabad-specific slang.`,

  rayalaseema: `
Use Rayalaseema dialect characteristics (Kurnool, Kadapa, Chittoor, Anantapur regions).
Include regional expressions where natural.
Avoid coastal and Hyderabad-specific vocabulary.`,
};

// ─── Tone instructions ────────────────────────────────────────────────────────

export const TONE_INSTRUCTIONS = {
  informative:    "Balanced, factual, educational. Like a trusted news anchor.",
  urgent:         "Fast-paced, high-energy, conveys importance and immediacy.",
  conversational: "Friendly, casual, like explaining to a friend. Use 'మీకు తెలుసా' style hooks.",
  formal:         "Polished, serious, suitable for prime-time or political news.",
};

// ─── RAG context injector ─────────────────────────────────────────────────────
// In a production RAG pipeline, pass retrieved chunks here before the article.

export function injectRagContext(basePrompt, retrievedChunks = []) {
  if (!retrievedChunks.length) return basePrompt;

  const contextBlock = retrievedChunks
    .map((chunk, i) => `[Context ${i + 1}]: ${chunk}`)
    .join("\n");

  return `BACKGROUND CONTEXT (from knowledge base):
${contextBlock}

---

${basePrompt}`;
}

// ─── Full prompt assembler ────────────────────────────────────────────────────

export function buildFullPrompt({ article, format, tone, dialect, ragChunks = [] }) {
  const formatHint  = FORMAT_PROMPTS[format]        || "";
  const dialectHint = DIALECT_INSTRUCTIONS[dialect] || "";
  const toneHint    = TONE_INSTRUCTIONS[tone]        || "";

  const base = `Convert this news article into a Telugu video script.

FORMAT: ${format.toUpperCase()}
${formatHint}

TONE: ${tone}
${toneHint}

DIALECT: ${dialect}
${dialectHint}

ARTICLE:
${article}

Return ONLY valid JSON matching the schema defined by the system prompt. No markdown fences.`;

  return injectRagContext(base, ragChunks);
}
