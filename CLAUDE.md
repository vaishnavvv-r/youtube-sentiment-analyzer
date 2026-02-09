# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

YouTube Sentiment Analyzer — a full-stack app that takes a YouTube video URL, detects products discussed in the video, and performs per-product sentiment analysis on the comments using LLM-powered batch processing.

## Development Commands

### Backend (FastAPI + Python 3.11)
```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend (React + Vite + TypeScript)
```bash
cd frontend
npm install
npm run dev          # dev server on port 5173
npm run build        # tsc -b && vite build
npm run lint         # eslint
```

### Environment Variables
Backend requires a `.env` file in `backend/` with:
- `YOUTUBE_API_KEY` (required) — Google YouTube Data API v3
- `GROQ_API_KEY` (required) — Groq LLM API (uses llama-3.3-70b-versatile by default)
- `SERPAPI_KEY` (optional) — enables web review augmentation when comment count is low

## Architecture

### Two-Step Analysis Flow
The app uses a two-phase approach exposed via two API endpoints:

1. **`POST /api/extract-video`** — Quick call that fetches video metadata, transcript, and sample comments, then uses the LLM to detect specific products mentioned. Returns product list for user confirmation.

2. **`POST /api/analyze`** — Full analysis streamed via **Server-Sent Events (SSE)**. The frontend reads the SSE stream with a manual `ReadableStream` reader (not EventSource). The pipeline:
   - Fetch metadata → Collect & filter comments → Assign comments to products (LLM) → Batch sentiment analysis per product (LLM) → Generate per-product summary (LLM) → Optionally augment with web reviews

### Backend (`backend/app/`)
- **`routers/analyzer.py`** — Single router with `/api/extract-video`, `/api/analyze`, and `/api/health`. The analyze endpoint builds an async generator that yields SSE events (`progress`, `metadata`, `result`, `error`).
- **`services/llm_service.py`** — All LLM interactions via LangChain + Groq. Uses `tenacity` retry with exponential backoff for rate limits. Processes comments in batches (`BATCH_SIZE=8`) with deliberate sleep delays between batches. All LLM calls expect JSON array/object responses parsed by the json_parser utility.
- **`services/youtube.py`** — YouTube Data API (via `google-api-python-client`) for metadata and comments. `youtube-transcript-api` for transcripts. Includes basic spam filtering.
- **`services/sentiment.py`** — Pure functions for aggregating sentiment results, extracting top comments, and computing aspect distributions. No LLM calls.
- **`services/augmentation.py`** — Optional SerpAPI integration to supplement analysis when videos have fewer than `MIN_COMMENTS_FOR_ANALYSIS` (50) comments.
- **`utils/json_parser.py`** — Robust LLM output parser that strips markdown code fences, fixes trailing commas/single quotes, and unwraps common wrapper keys (`results`, `data`, `items`). Critical for reliability since all LLM responses are expected as JSON.
- **`models/schemas.py`** — All Pydantic models. Shared schema shapes between backend responses and frontend types.
- **`config.py`** — `pydantic-settings` based config loaded from `.env`. Key tuning params: `MAX_COMMENTS`, `MIN_COMMENTS_FOR_ANALYSIS`, `BATCH_SIZE`, `LLM_MODEL`, `LLM_TEMPERATURE`.

### Frontend (`frontend/src/`)
- **`hooks/useAnalyzer.ts`** — Central state machine driving the UI through steps: `idle → extracting → products → analyzing → complete | error`. Manages SSE consumption for the analyze endpoint using `fetch` + `ReadableStream` (not `EventSource`).
- **`services/api.ts`** — Axios client for the extract-video endpoint. API base URL configurable via `VITE_API_BASE_URL` env var (defaults to `http://localhost:8000`).
- **`types/index.ts`** — TypeScript interfaces mirroring the backend Pydantic schemas.
- **Components**: `URLInput` → `ProductSelector` → `AnalysisProgress` → `SentimentDashboard` (with `SentimentChart` via Recharts, `CommentList`/`CommentCard`, `ComparisonView`).
- **Styling**: Tailwind CSS v4 (via `@tailwindcss/vite` plugin), plus inline styles. Dark theme with `#050505` background.
- **Animations**: Framer Motion for page transitions (`AnimatePresence`).

### Vite Dev Proxy
The Vite dev server proxies `/api` requests to `http://localhost:8000`, so the frontend can call the backend without CORS issues in development.
