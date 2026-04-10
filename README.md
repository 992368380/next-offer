# Interview Roundtable

A bilingual interview comparison workspace built with Next.js, TypeScript, and Tailwind CSS.

## What it does

- Compare ChatGPT, Doubao, and DeepSeek side by side for the same interview prompt.
- Keep follow-up prompts in memory for the current browser session.
- Export the current round as a print-friendly answer card and Markdown.
- Route all model traffic through a unified backend proxy so API keys stay server-side.

## Routes

- `/` landing page
- `/workspace` comparison workspace
- `/export` answer card export page
- `POST /api/chat` unified model proxy

## Local setup

1. Install dependencies

```bash
npm install
```

2. Copy the environment file

```powershell
Copy-Item .env.example .env.local
```

3. Fill in provider credentials in `.env.local`

4. Start the dev server

```bash
npm run dev
```

## Environment variables

```env
ENABLE_DEV_PROVIDER_MOCKS=false

OPENAI_API_KEY=
OPENAI_MODEL=gpt-5
OPENAI_BASE_URL=https://api.openai.com/v1

DEEPSEEK_API_KEY=
DEEPSEEK_MODEL=deepseek-chat
DEEPSEEK_BASE_URL=https://api.deepseek.com

ARK_API_KEY=
ARK_MODEL=
ARK_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
```

Set `ENABLE_DEV_PROVIDER_MOCKS=true` for local demo responses when you do not have real provider keys yet.

## Scripts

- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run test`
