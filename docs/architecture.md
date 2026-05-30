# Architecture & Extension Guide

## System Overview

```
User Input (Article + Format + Dialect)
          │
          ▼
  ┌─────────────────┐
  │   prompts.js    │  ← Format hints, dialect instructions, tone
  │   buildFullPrompt│    RAG context injection (optional)
  └────────┬────────┘
           │
           ▼
  ┌─────────────────┐
  │    api.js       │  ← Anthropic API call, retry logic, JSON parse
  │   callClaude()  │
  └────────┬────────┘
           │
           ▼
  ┌─────────────────────────────────────┐
  │   Claude Sonnet (claude-sonnet-4)   │
  │   Structured JSON output            │
  └────────┬────────────────────────────┘
           │
           ▼
  ┌─────────────────┐
  │    app.js       │  ← Render: script blocks, visual directions, analysis
  │  renderOutput() │
  └─────────────────┘
```

---

## Output JSON Schema

```json
{
  "title": "string",
  "duration": "string",
  "word_count": "number",
  "readability": "Easy | Medium | Advanced",
  "tags": ["string"],
  "script": [
    {
      "type": "hook | context | main | cta",
      "label": "string",
      "telugu": "string",
      "transliteration": "string",
      "notes": "string"
    }
  ],
  "visuals": [
    {
      "timestamp": "string",
      "direction": "string",
      "broll": "string"
    }
  ],
  "analysis": {
    "sentiment": "Positive | Neutral | Negative",
    "category": "string",
    "key_entities": ["string"],
    "summary_english": "string",
    "seo_keywords": ["string"]
  }
}
```

---

## Adding a New Format

1. Add to `FORMAT_PROMPTS` in `src/prompts.js`
2. Add an `<option>` in the `#format` select in `index.html`
3. Add to `FORMAT_LABELS` in `src/app.js`

## Adding a New Dialect

1. Add to `DIALECT_INSTRUCTIONS` in `src/prompts.js`
2. Add an `<option>` in `#dialect` select in `index.html`
3. Add to `DIALECT_LABELS` in `src/app.js`

## Adding RAG

1. Set up a vector database (Pinecone, Chroma, Weaviate, Qdrant)
2. Index your news archive by article chunks
3. On query, retrieve top-K chunks relevant to the input article
4. Pass as `ragChunks` to `buildFullPrompt()` in `src/prompts.js`
5. Retrieved context will be prepended before the article in the LLM prompt

## Grammar / Proofreading Pass

Add a second Claude API call after script generation:
- System: "You are a Telugu grammar expert. Fix any grammatical errors."
- User: the generated Telugu script JSON
- Return corrected script blocks

---

## Semantic Search / Classification Pipeline (Future)

```
Article → Embed (text-embedding-3-small or Cohere)
        → Store in Vector DB
        → Query: "similar past articles on metro expansion"
        → Retrieve → Inject as RAG context
        → Generate script with grounded context
```
