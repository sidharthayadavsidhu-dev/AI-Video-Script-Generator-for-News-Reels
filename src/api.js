/**
 * api.js — Anthropic API client wrapper
 *
 * Handles:
 *   - Direct browser calls to Anthropic API
 *   - Retry logic with exponential backoff
 *   - JSON response parsing & validation
 *   - Optional: swap ANTHROPIC_API_URL to a proxy backend for production
 */

"use strict";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const MODEL             = "claude-sonnet-4-20250514";
const MAX_TOKENS        = 1800;
const MAX_RETRIES       = 2;

/**
 * Call the Anthropic API and return parsed JSON from the model.
 *
 * @param {object}  opts
 * @param {string}  opts.apiKey       - Anthropic API key
 * @param {string}  opts.systemPrompt - System instructions
 * @param {string}  opts.userPrompt   - User message
 * @param {number}  [opts.maxTokens]  - Override token limit
 * @returns {Promise<object>}         - Parsed JSON object from model
 */
export async function callClaude({ apiKey, systemPrompt, userPrompt, maxTokens = MAX_TOKENS }) {
  let lastError;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(ANTHROPIC_API_URL, {
        method: "POST",
        headers: {
          "Content-Type":         "application/json",
          "x-api-key":            apiKey,
          "anthropic-version":    "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model:   MODEL,
          max_tokens: maxTokens,
          system:  systemPrompt,
          messages: [{ role: "user", content: userPrompt }],
        }),
      });

      if (response.status === 429) {
        // Rate limited — wait and retry
        const waitMs = (attempt + 1) * 2000;
        await delay(waitMs);
        continue;
      }

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new APIError(
          errBody?.error?.message || `HTTP ${response.status}`,
          response.status
        );
      }

      const data    = await response.json();
      const rawText = data.content.map((b) => b.text || "").join("");
      return parseJSON(rawText);

    } catch (err) {
      if (err instanceof APIError) throw err;   // don't retry API errors
      lastError = err;
      if (attempt < MAX_RETRIES) await delay((attempt + 1) * 1000);
    }
  }

  throw lastError || new Error("Unknown error calling Anthropic API");
}

// ─── JSON Parser ──────────────────────────────────────────────────────────────

function parseJSON(raw) {
  const clean = raw.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(clean);
  } catch {
    // Try extracting JSON object from response if extra text leaked through
    const match = clean.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch { /* fall through */ }
    }
    throw new Error("Could not parse model response as JSON. Please try again.");
  }
}

// ─── Custom Error ─────────────────────────────────────────────────────────────

class APIError extends Error {
  constructor(message, status) {
    super(message);
    this.name   = "APIError";
    this.status = status;
  }
}

// ─── Util ─────────────────────────────────────────────────────────────────────

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
