/* ═══════════════════════════════════════════════════════════════════
   Telugu AI Video Script Generator — Main Application Logic
   ═══════════════════════════════════════════════════════════════════ */

"use strict";

// ─── Constants ────────────────────────────────────────────────────────────────

const EXAMPLE_ARTICLE = `హైదరాబాద్‌లో మెట్రో రైలు విస్తరణ పనులు వేగంగా జరుగుతున్నాయి. ఎల్బీనగర్ నుండి హయత్‌నగర్ వరకు కొత్త కారిడార్ 2025 చివరికి పూర్తవుతుందని అధికారులు తెలిపారు. ఈ కొత్త మార్గం 12 కిలోమీటర్ల పొడవు ఉంటుంది. సుమారు 3 లక్షల మంది ప్రయాణికులు రోజూ ప్రయోజనం పొందుతారు. నిర్మాణ వ్యయం రూ. 2,800 కోట్లు. 8 కొత్త స్టేషన్లు నిర్మించబడతాయి.`;

const FORMAT_LABELS = {
  reel:      "Instagram Reel (30s)",
  short:     "YouTube Short (60s)",
  explainer: "Explainer (90s)",
  breaking:  "Breaking News",
};

const DIALECT_LABELS = {
  standard:    "Standard Telugu",
  hyderabad:   "Hyderabad Telugu",
  coastal:     "Coastal Andhra",
  rayalaseema: "Rayalaseema",
};

const BLOCK_COLORS = {
  hook:    "#7F77DD",
  context: "#1D9E75",
  main:    "#1D9E75",
  cta:     "#D4537E",
};

// ─── DOM Refs ─────────────────────────────────────────────────────────────────

const $ = (id) => document.getElementById(id);

const articleInput  = $("article-input");
const apiKeyInput   = $("api-key");
const formatSelect  = $("format");
const toneSelect    = $("tone");
const dialectSelect = $("dialect");
const generateBtn   = $("generate-btn");
const loadExampleBtn= $("load-example-btn");
const loadingEl     = $("loading");
const errorMsgEl    = $("error-msg");
const outputPanel   = $("output-panel");
const metaRow       = $("meta-row");
const metricsGrid   = $("metrics-grid");
const tabScript     = $("tab-script");
const tabVisuals    = $("tab-visuals");
const tabAnalysis   = $("tab-analysis");

// ─── Event Listeners ──────────────────────────────────────────────────────────

loadExampleBtn.addEventListener("click", () => {
  articleInput.value = EXAMPLE_ARTICLE;
});

generateBtn.addEventListener("click", handleGenerate);

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const name = tab.dataset.tab;
    switchTab(name);
  });
});

// ─── Core: Generate ───────────────────────────────────────────────────────────

async function handleGenerate() {
  const article = articleInput.value.trim();
  const apiKey  = apiKeyInput.value.trim();
  const format  = formatSelect.value;
  const tone    = toneSelect.value;
  const dialect = dialectSelect.value;

  // Validate
  hideError();
  if (!article) return showError("దయచేసి వార్తా వ్యాసం నమోదు చేయండి. (Please enter a news article.)");
  if (!apiKey)  return showError("దయచేసి Anthropic API key నమోదు చేయండి. (Please enter your Anthropic API key.)");

  setLoading(true);
  outputPanel.classList.add("hidden");

  try {
    const result = await callClaudeAPI(article, format, tone, dialect, apiKey);
    renderOutput(result);
  } catch (err) {
    showError(`Script generation failed: ${err.message}`);
  } finally {
    setLoading(false);
  }
}

// ─── API Call ─────────────────────────────────────────────────────────────────

async function callClaudeAPI(article, format, tone, dialect, apiKey) {
  const systemPrompt = buildSystemPrompt();
  const userPrompt   = buildUserPrompt(article, format, tone, dialect);

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type":         "application/json",
      "x-api-key":            apiKey,
      "anthropic-version":    "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model:      "claude-sonnet-4-20250514",
      max_tokens: 1800,
      system:     systemPrompt,
      messages:   [{ role: "user", content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${response.status}`);
  }

  const data    = await response.json();
  const rawText = data.content.map((b) => b.text || "").join("");
  const clean   = rawText.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(clean);
  } catch {
    throw new Error("Could not parse AI response. Please try again.");
  }
}

// ─── Prompt Builders ─────────────────────────────────────────────────────────

function buildSystemPrompt() {
  return `You are an expert Telugu news video script writer for social media reels and shorts. 
You convert news articles into compelling short-form video scripts. 
You are fluent in Telugu and understand regional dialects including Hyderabad Telugu, Coastal Andhra, and Rayalaseema.
You understand NLP concepts like named entity recognition, sentiment analysis, and keyword extraction.
CRITICAL: Respond ONLY with valid JSON. No markdown fences, no preamble, no explanation.`;
}

function buildUserPrompt(article, format, tone, dialect) {
  return `Convert this news article into a Telugu video script.

Article:
${article}

Format: ${FORMAT_LABELS[format] || format}
Tone: ${tone}
Dialect: ${DIALECT_LABELS[dialect] || dialect}

Return ONLY this exact JSON structure (no markdown, no extra text):
{
  "title": "Short catchy title in Telugu (5-8 words)",
  "duration": "estimated duration e.g. 30s",
  "word_count": 120,
  "readability": "Easy or Medium or Advanced",
  "tags": ["tag1", "tag2", "tag3", "tag4"],
  "script": [
    {
      "type": "hook",
      "label": "Opening Hook",
      "telugu": "Compelling opening line in Telugu",
      "transliteration": "Roman script transliteration",
      "notes": "Delivery note e.g. speak fast with urgency"
    },
    {
      "type": "context",
      "label": "Context Setup",
      "telugu": "Background context in Telugu",
      "transliteration": "Roman script transliteration",
      "notes": "Delivery note"
    },
    {
      "type": "main",
      "label": "Key Facts",
      "telugu": "Main news facts in Telugu",
      "transliteration": "Roman script transliteration",
      "notes": "Delivery note"
    },
    {
      "type": "main",
      "label": "Impact / Significance",
      "telugu": "Why this matters in Telugu",
      "transliteration": "Roman script transliteration",
      "notes": "Delivery note"
    },
    {
      "type": "cta",
      "label": "Call to Action",
      "telugu": "Engagement CTA in Telugu",
      "transliteration": "Roman script transliteration",
      "notes": "Delivery note"
    }
  ],
  "visuals": [
    { "timestamp": "0-3s",  "direction": "Opening visual direction", "broll": "B-roll footage suggestion" },
    { "timestamp": "3-10s", "direction": "Mid-section visual",       "broll": "B-roll footage suggestion" },
    { "timestamp": "10-25s","direction": "Main content visuals",      "broll": "B-roll footage suggestion" },
    { "timestamp": "25-30s","direction": "Closing visual",            "broll": "B-roll footage suggestion" }
  ],
  "analysis": {
    "sentiment": "Positive or Neutral or Negative",
    "category": "Politics or Tech or Crime or Business or Sports or Health or Education or Other",
    "key_entities": ["entity1", "entity2", "entity3"],
    "summary_english": "2-3 sentence summary in English for editors",
    "seo_keywords": ["kw1", "kw2", "kw3", "kw4", "kw5"]
  }
}`;
}

// ─── Render Output ────────────────────────────────────────────────────────────

function renderOutput(data) {
  renderMeta(data);
  renderMetrics(data);
  renderScript(data.script);
  renderVisuals(data.visuals);
  renderAnalysis(data.analysis);
  outputPanel.classList.remove("hidden");
  switchTab("script");
  outputPanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderMeta(data) {
  const sentimentColor = { Positive: "teal", Neutral: "gray", Negative: "coral" };
  metaRow.innerHTML =
    badge("purple", data.title || "Script") +
    badge("teal",   data.duration || "30s") +
    badge("amber",  data.analysis?.category || "News") +
    badge(sentimentColor[data.analysis?.sentiment] || "gray", data.analysis?.sentiment || "") +
    (data.tags || []).slice(0, 3).map((t) => badge("gray", t)).join("");
}

function renderMetrics(data) {
  metricsGrid.innerHTML =
    metricCard(data.word_count || "—", "Words") +
    metricCard(data.duration   || "—", "Duration") +
    metricCard(data.readability|| "—", "Readability") +
    metricCard((data.script || []).length, "Segments");
}

function renderScript(blocks = []) {
  const allText = blocks.map((b) => b.telugu).join("\n\n");
  tabScript.innerHTML = `
    <div class="clearfix" style="margin-bottom:10px;">
      <button class="btn-copy" onclick="copyToClipboard(decodeURIComponent('${encodeURIComponent(allText)}'))">📋 Copy All</button>
    </div>`;
  blocks.forEach((block) => {
    const color = BLOCK_COLORS[block.type] || "#1D9E75";
    tabScript.innerHTML += `
      <div class="script-block" style="border-left-color:${color};">
        <div class="block-type" style="color:${color};">
          <span class="block-dot" style="background:${color};"></span>
          ${block.label || block.type}
        </div>
        <div class="telugu-line">${escHtml(block.telugu || "")}</div>
        <div class="transliteration-line">${escHtml(block.transliteration || "")}</div>
        ${block.notes ? `<div class="delivery-note" style="background:${color}18;color:${color};">🎙 ${escHtml(block.notes)}</div>` : ""}
      </div>`;
  });
}

function renderVisuals(visuals = []) {
  tabVisuals.innerHTML = "";
  visuals.forEach((v) => {
    tabVisuals.innerHTML += `
      <div class="visual-block">
        <div class="visual-timestamp">⏱ ${escHtml(v.timestamp || "")}</div>
        <div class="visual-direction">${escHtml(v.direction || "")}</div>
        <div class="broll-tag">🎬 B-roll: ${escHtml(v.broll || "")}</div>
      </div>`;
  });
}

function renderAnalysis(analysis = {}) {
  const entities  = (analysis.key_entities || []).map((e) => badge("purple", e)).join("");
  const keywords  = (analysis.seo_keywords || []).map((k) => badge("teal",   k)).join("");

  tabAnalysis.innerHTML = `
    <div class="analysis-card">
      <h3>📝 English Summary (for Editors)</h3>
      <p>${escHtml(analysis.summary_english || "")}</p>
    </div>
    <div class="analysis-card">
      <h3>🏷 Key Entities (NER)</h3>
      <div class="tag-cloud">${entities || "<span style='color:var(--clr-text-hint)'>No entities detected</span>"}</div>
    </div>
    <div class="analysis-card">
      <h3>🔍 SEO Keywords</h3>
      <div class="tag-cloud">${keywords || "<span style='color:var(--clr-text-hint)'>No keywords detected</span>"}</div>
    </div>`;
}

// ─── Tab Switching ────────────────────────────────────────────────────────────

function switchTab(name) {
  const tabMap = { script: tabScript, visuals: tabVisuals, analysis: tabAnalysis };
  document.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.tab === name)
  );
  Object.entries(tabMap).forEach(([key, el]) =>
    el.classList.toggle("active", key === name)
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function badge(color, text) {
  return `<span class="badge ${color}">${escHtml(text)}</span>`;
}

function metricCard(value, label) {
  return `
    <div class="metric-card">
      <div class="metric-val">${escHtml(String(value))}</div>
      <div class="metric-label">${label}</div>
    </div>`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).catch(() => {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  });
}

function showError(msg) {
  errorMsgEl.textContent = msg;
  errorMsgEl.classList.add("visible");
}

function hideError() {
  errorMsgEl.classList.remove("visible");
}

function setLoading(on) {
  generateBtn.disabled = on;
  loadingEl.classList.toggle("visible", on);
}

// ─── Expose for inline onclick handlers ──────────────────────────────────────
window.copyToClipboard = copyToClipboard;
