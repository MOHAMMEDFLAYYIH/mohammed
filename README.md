# Mohammed Ihsan — Portfolio

Personal portfolio for Mohammed Ihsan, Flutter developer.
Built with a GitHub Primer-inspired light design system.

- **Live:** https://mohammed-ihsan-cv.pages.dev/
- **Inbox (admin):** https://mohammed-ihsan-cv.pages.dev/admin.html
- **API:** https://ihsan-api.mohammedihsanflayyih.workers.dev

## Stack

- Static frontend: HTML, CSS, vanilla JS (Arabic/English, RTL/LTR).
- Go backend: [`backend/`](backend/) — Go → WebAssembly on Cloudflare Workers.
  - Workers KV for contact messages.
  - Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast`) for the assistant.
  - Real GitHub profile, repositories and contribution data.

## Local preview

```bash
python3 -m http.server 8765
# open http://localhost:8765
```

## Backend

See [`backend/README.md`](backend/README.md) for endpoints, bindings, secrets and deployment.

```bash
cd backend
npm install
npm run dev
npm run deploy
```
