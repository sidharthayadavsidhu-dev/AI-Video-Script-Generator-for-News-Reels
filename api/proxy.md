# Backend API Proxy Setup Guide

For production use, never expose your Anthropic API key client-side.
Set up a lightweight proxy that forwards requests from your frontend.

---

## Option A — Node.js / Express

```bash
npm init -y
npm install express cors node-fetch dotenv
```

**`server.js`**
```javascript
import express from "express";
import cors    from "cors";
import fetch   from "node-fetch";
import dotenv  from "dotenv";
dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:8080" })); // restrict to your domain
app.use(express.json());

app.post("/api/generate", async (req, res) => {
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type":      "application/json",
        "x-api-key":         process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(req.body),
    });
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => console.log("Proxy running on :3001"));
```

**.env**
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Then update `api.js` to point to `http://localhost:3001/api/generate` and remove the `x-api-key` header from the frontend.

---

## Option B — FastAPI (Python)

```bash
pip install fastapi uvicorn httpx python-dotenv
```

**`main.py`**
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import httpx, os
from dotenv import load_dotenv

load_dotenv()
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.post("/api/generate")
async def generate(body: dict):
    async with httpx.AsyncClient() as client:
        r = await client.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": os.getenv("ANTHROPIC_API_KEY"),
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json=body,
            timeout=60,
        )
    return r.json()
```

```bash
uvicorn main:app --reload --port 3001
```

---

## Option C — Cloudflare Worker (serverless, free tier)

Deploy a Cloudflare Worker as an edge proxy. Suitable for production with low latency.
See: https://developers.cloudflare.com/workers/
