# Mohammed Ihsan — Portfolio

Editorial dark portfolio for Mohammed Ihsan, Flutter developer.
Built from research across 2,074 personal portfolio sites and 110 documented US portfolios.

- **Live:** https://mohammed-ihsan-cv.pages.dev/
- **Case studies:** `/work/mostar.html`, `/work/newslingo.html`, `/work/splitease.html`, `/work/meney.html`
- **Resume:** https://mohammed-ihsan-cv.pages.dev/resume.html
- **Inbox (admin):** https://mohammed-ihsan-cv.pages.dev/admin.html
- **API:** https://ihsan-api.mohammedihsanflayyih.workers.dev

## Design system (v5)

- Editorial dark by default, with a warm light theme.
- Fixed index rail on desktop; full-screen index menu on mobile.
- Instrument Serif + Alexandria + JetBrains Mono.
- Project list with cursor-following image previews.
- Services accordion, numbered process, compact credential rows.
- Giant contact and footer marquees.

## Features

- Light/dark theme with persistence + command palette (`⌘K` / `Ctrl+K`).
- Four case studies with problem, build, architecture, and outcome.
- Web resume with print-to-PDF and DOCX download.
- FAQ, `Now` line with Baghdad local time, custom 404.
- Open Graph, Twitter cards, Person/CreativeWork schema, sitemap, robots, manifest.
- Scroll progress, reduced-motion support, skip link, keyboard navigation.

## Research

I analyzed 2,074 personal portfolio sites and documented **110 US-based personal portfolios** with links and a short design analysis:

- [`research/us-portfolios.md`](research/us-portfolios.md)
- [`research/us-portfolios.json`](research/us-portfolios.json)

## Stack

- Static frontend: HTML, CSS, vanilla JS (Arabic/English, RTL/LTR).
- Go backend: [`backend/`](backend/) — Go → WebAssembly on Cloudflare Workers.
  - Workers KV for contact messages.
  - Workers AI with a cached, rules-based fallback.
  - Real GitHub profile/repository endpoints.

## Certificate dates

Verified on Coursera:
- Meta · Mobile App Development Capstone — June 9, 2025.
- Google · Flutter & Dart — May 31, 2025.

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
