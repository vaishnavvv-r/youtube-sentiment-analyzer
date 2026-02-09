# YouTube Sentiment Analyzer

Real-time sentiment analysis for YouTube product review videos. Paste a YouTube URL, and the app detects products discussed in the video, analyzes comment sentiment per product using AI, and generates detailed summaries with pros, concerns, and key takeaways.

## Features

- **Automatic Product Detection** — Extracts specific product names (brand + model) from video title, description, transcript, and comments using LLM
- **Per-Product Sentiment Analysis** — Classifies each comment as positive, negative, neutral, or mixed with confidence scores and aspect tagging
- **AI-Powered Summaries** — Generates human-readable summaries with pros, concerns, and key takeaways based on actual comment content
- **Multi-Product Comparison** — Side-by-side sentiment comparison with stacked bar charts and a winner indicator
- **Real-Time Progress** — Server-Sent Events (SSE) stream analysis progress to the frontend in real time
- **Interactive Charts** — Donut charts, bar charts, and detailed comment cards powered by Recharts
- **Web Review Augmentation** — Optionally supplements analysis with web search results when a video has few comments (via SerpAPI)

## Tech Stack

### Backend
- **FastAPI** — async Python API with SSE streaming
- **LangChain + Groq** — LLM integration (Llama 3.3 70B by default)
- **Google YouTube Data API v3** — video metadata and comments
- **youtube-transcript-api** — video transcript extraction
- **Pydantic v2** — request/response validation
- **Tenacity** — retry with exponential backoff for LLM rate limits

### Frontend
- **React 19** + **TypeScript**
- **Vite 7** — dev server with API proxy
- **Tailwind CSS v4** — styling via `@tailwindcss/vite` plugin
- **Recharts** — pie charts, bar charts
- **Framer Motion** — page transitions and animations
- **TanStack React Query** — data fetching
- **Axios** — HTTP client

## Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **YouTube Data API key** — [Get one here](https://console.cloud.google.com/apis/credentials)
- **Groq API key** — [Get one here](https://console.groq.com/keys)
- **SerpAPI key** (optional) — [Get one here](https://serpapi.com/)

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/youtube-sentiment-analyzer.git
cd youtube-sentiment-analyzer
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory:

```env
YOUTUBE_API_KEY=your_youtube_api_key
GROQ_API_KEY=your_groq_api_key
SERPAPI_KEY=your_serpapi_key  # optional
```

Start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API requests to the backend at `http://localhost:8000`.

## Usage

1. Open `http://localhost:5173` in your browser
2. Paste a YouTube video URL (product review or comparison video)
3. The app detects products — confirm or edit the product list
4. Watch real-time analysis progress as comments are processed
5. View sentiment dashboard with charts, AI summaries, and top comments per product

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/extract-video` | Extract video metadata and detect products |
| `POST` | `/api/analyze` | Run full sentiment analysis (SSE stream) |

## Configuration

Environment variables can be set in `backend/.env`:

| Variable | Default | Description |
|----------|---------|-------------|
| `YOUTUBE_API_KEY` | — | Google YouTube Data API key (required) |
| `GROQ_API_KEY` | — | Groq API key for LLM (required) |
| `SERPAPI_KEY` | `""` | SerpAPI key for web augmentation (optional) |
| `LLM_MODEL` | `llama-3.3-70b-versatile` | Groq model to use |
| `LLM_TEMPERATURE` | `0.3` | LLM temperature |
| `MAX_COMMENTS` | `500` | Maximum comments to fetch per video |
| `MIN_COMMENTS_FOR_ANALYSIS` | `50` | Threshold below which web augmentation kicks in |
| `BATCH_SIZE` | `8` | Comments per LLM batch call |
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:3000` | Allowed CORS origins |

## Project Structure

```
youtube-sentiment-analyzer/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── config.py            # Settings from .env
│   │   ├── routers/
│   │   │   └── analyzer.py      # API endpoints + SSE streaming
│   │   ├── services/
│   │   │   ├── youtube.py       # YouTube API integration
│   │   │   ├── llm_service.py   # LLM calls (product detection, sentiment, summaries)
│   │   │   ├── sentiment.py     # Aggregation & ranking logic
│   │   │   └── augmentation.py  # Web search augmentation
│   │   ├── models/
│   │   │   └── schemas.py       # Pydantic models
│   │   └── utils/
│   │       ├── json_parser.py   # Robust LLM JSON output parser
│   │       └── helpers.py       # URL parsing, text utils
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # Main app with step-based UI flow
│   │   ├── hooks/
│   │   │   └── useAnalyzer.ts   # State machine + SSE consumer
│   │   ├── services/
│   │   │   └── api.ts           # API client
│   │   ├── types/
│   │   │   └── index.ts         # TypeScript interfaces
│   │   └── components/          # UI components
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## License

MIT
