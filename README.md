# Filesure — A Company's Story

A financial storytelling website for Tarangini Packaging Private Limited, built with React, TypeScript, Vite, Tailwind CSS and Recharts.

## Run locally

```bash
npm install
npm run dev
```

## AI Analyst setup

The chat interface calls the server endpoint at `/api/chat`. The endpoint calls the OpenAI Responses API from the server, so the API key is never placed in browser code.

Set this environment variable in the deployment platform:

```text
OPENAI_API_KEY=your_secret_api_key
```

For Vercel: Project → Settings → Environment Variables → add `OPENAI_API_KEY` for Production (and Preview/Development if needed), then redeploy.

Do not commit the key to GitHub and do not prefix it with `VITE_`.

The `/api/chat` function is a Vercel serverless function. For local development, use Vercel CLI (`vercel dev`) so `/api/chat` is available; plain `vite` serves the frontend only.

## Data handling

The AI Analyst is instructed to answer only from the supplied filings, cite filing IDs, preserve missing values as unknown, and distinguish filed facts from assumptions. AI answers can still be wrong; verify important claims against the source records.
