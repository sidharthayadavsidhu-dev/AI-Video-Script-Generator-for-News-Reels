# 📡 AI Video Script Generator for News Reels

> Converts news articles into short-form Telugu video scripts for Instagram Reels, YouTube Shorts, and News Explainers — powered by Claude AI.

![Telugu NLP](https://img.shields.io/badge/Telugu%20NLP-Enabled-1D9E75?style=flat-square)
![LLM](https://img.shields.io/badge/LLM-Claude%20Sonnet-7F77DD?style=flat-square)
![RAG Ready](https://img.shields.io/badge/RAG-Ready-EF9F27?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

---

## ✨ Features

| Feature | Details |
|---|---|
| 📱 Multi-format scripts | Instagram Reel (30s), YouTube Short (60s), Explainer (90s), Breaking News |
| 🗣 Regional dialects | Standard Telugu, Hyderabad, Coastal Andhra, Rayalaseema |
| 🎙 Delivery notes | Per-segment anchor delivery guidance |
| 🎬 Visual directions | B-roll suggestions with timestamps |
| 🏷 NER & tagging | Auto-extracted named entities, categories, sentiment |
| 🔍 SEO keywords | Telugu and transliterated keyword suggestions |
| 📋 One-click copy | Copy full Telugu script to clipboard |
| 🔌 RAG-ready | Prompt module supports injecting retrieved context |

---

## 🚀 Quick Start

### Option 1 — Open directly in browser

```bash
git clone https://github.com/sidharthayadavsidhu-dev/AI-Video-Script-Generator-for-News-Reels.git
cd AI-Video-Script-Generator-for-News-Reels
open index.html   # macOS
# or just double-click index.html in Windows/Linux
```

> You'll need an [Anthropic API key](https://console.anthropic.com/) — enter it in the app.  
> Your key is never stored; it lives only in the browser session.

### Option 2 — Serve locally (recommended)

```bash
# Python 3
python -m http.server 8080

# Node
npx serve .

# Then open: http://localhost:8080
```

---

## 🗂 Project Structure

```
AI-Video-Script-Generator-for-News-Reels/
├── index.html          # Main app UI (single-page)
├── src/
│   ├── style.css       # Dark-mode UI styles
│   ├── app.js          # Main application logic & DOM rendering
│   ├── api.js          # Anthropic API client with retry logic
│   └── prompts.js      # Prompt templates (format / dialect / tone / RAG)
├── api/
│   └── proxy.md        # Guide for setting up a backend API proxy
├── docs/
│   └── architecture.md # System design and extension guide
└── README.md
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| LLM | Claude Sonnet (Anthropic) |
| Prompt Engineering | Structured JSON prompting, format/dialect/tone instructions |
| Telugu NLP | Native script output, transliteration, dialect adaptation |
| Translation & Summarisation | AI-driven Telugu script generation from English/Telugu input |
| Text Classification | Category, sentiment, named entity extraction |
| SEO / Tagging | Auto-generated keyword tags per article |
| RAG Integration | `prompts.js → injectRagContext()` — plug in any vector retrieval |
| Frontend | Vanilla HTML/CSS/JS (zero dependencies) |

---

## 🔌 RAG Integration

The `prompts.js` module exposes `injectRagContext(basePrompt, chunks)` to prepend retrieved knowledge before the article:

```javascript
import { buildFullPrompt, injectRagContext } from "./src/prompts.js";

// Retrieved from your vector DB (Pinecone, Weaviate, Chroma, etc.)
const ragChunks = await vectorSearch(articleText, topK=3);

const prompt = buildFullPrompt({
  article, format, tone, dialect,
  ragChunks,   // ← injected here
});
```

This enables contextual grounding — great for adding background on recurring topics (elections, infrastructure projects, etc.).

---

## 🌐 Dialects Supported

| Dialect | Coverage |
|---|---|
| Standard Telugu | Formal broadcasts, DD, ETV |
| Hyderabad Telugu | Urban audiences, Instagram, YouTube |
| Coastal Andhra | Krishna, Guntur, East/West Godavari |
| Rayalaseema | Kurnool, Kadapa, Chittoor, Anantapur |

---

## 🔐 API Key Security

This prototype calls the Anthropic API directly from the browser for simplicity.  
For production deployment, **set up a backend proxy** so your API key is never exposed client-side.

See [`api/proxy.md`](api/proxy.md) for a Node.js / FastAPI proxy setup guide.

---

## 📦 Roadmap

- [ ] Backend proxy (Node.js / FastAPI)
- [ ] Vector DB integration for RAG (Chroma / Pinecone)
- [ ] Multi-article batch processing
- [ ] Grammar/proofreading pass (Telugu spell-check)
- [ ] Audio preview via TTS (Telugu voice)
- [ ] Export to PDF / DOCX for anchor teleprompter
- [ ] CMS integration (WordPress, Ghost)

---

## 🤝 Contributing

Pull requests welcome! For major changes, open an issue first.

```bash
git checkout -b feature/your-feature
git commit -m "add: your feature description"
git push origin feature/your-feature
```

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

*Built with ❤️ for Telugu journalism and digital newsrooms.*
