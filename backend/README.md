# Ihsan API (Go + Cloudflare Workers)

The real backend for the portfolio. It is written in Go, compiled to WebAssembly, and runs on
Cloudflare Workers with KV storage and Workers AI.

**Base URL:** https://ihsan-api.mohammedihsanflayyih.workers.dev

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service status |
| `GET` | `/api/github` | Real GitHub profile, repo count, stars, top repos (cached 30 min) |
| `GET` | `/api/contributions` | Real GitHub contribution calendar (cached 6 h) |
| `POST` | `/api/contact` | Validate and store a contact message in Workers KV |
| `GET` | `/api/messages` | Admin inbox — `Authorization: Bearer <ADMIN_TOKEN>` |
| `POST` | `/api/chat` | Workers AI assistant grounded on Mohammed's profile |

### Contact

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "subject": "New app",
  "message": "I'd like to build a Flutter app...",
  "website": ""
}
```

`website` is a honeypot and must stay empty. The response returns a real submission `id`.

### Chat

```json
{ "message": "What projects did he build?", "lang": "en" }
```

Uses `@cf/meta/llama-3.3-70b-instruct-fp8-fast` via the Workers AI binding and falls back to
`@cf/google/gemma-4-26b-a4b-it`, then to a local knowledge-base answer.

## Bindings

- `MESSAGES` — Workers KV namespace for contact messages and short-lived caches.
- `AI` — Workers AI binding.

## Secrets

- `ADMIN_TOKEN` — required for `/api/messages`.
- `GITHUB_TOKEN` — optional; raises the GitHub REST rate limit.

Set them with:

```bash
npx wrangler secret put ADMIN_TOKEN
npx wrangler secret put GITHUB_TOKEN
```

## Local development

```bash
npm install
npm run dev
```

## Deploy

```bash
CLOUDFLARE_ACCOUNT_ID=f64fb2c6cdc1e5a94a8c1790e74492f0 npm run deploy
```
