# WasteVision AI 🌿

**Snap. Sort. Report.** — an AI-powered waste reporting tool for university campuses.

Students snap a photo of an overflowing or mixed-waste bin; Claude classifies the
waste type, severity, and risk, then drafts a ready-to-send alert for the cleaning
authority. Built for the University of Ibadan — SDG 13 (Climate Action).

## Tech stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** — mobile-first phone-shell UI
- **Anthropic SDK** — Claude vision model for waste classification
- **localStorage** — client-side report persistence

## Getting started

```bash
npm install
```

Create a `.env.local` file with your Anthropic API key:

```
ANTHROPIC_API_KEY=your_key_here
```

Then run the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
app/
  page.tsx              Home dashboard (stats + recent reports)
  report/page.tsx       Snap & report flow with AI bottom sheet
  history/page.tsx      Past reports with severity filters
  about/page.tsx        Mission + how it works
  api/analyze/route.ts  Claude vision classification endpoint
components/             BottomNav, ReportCard, SeverityBadge, WasteTypeBadge
lib/storage.ts          localStorage helpers + types
```

## How it works

1. **Snap** — take a photo of a waste bin or area.
2. **AI Analyzes** — Claude returns waste type, severity, mixed-waste & overflow flags, a recommended action, and a drafted alert.
3. **Alert Sent** — review/edit the message and save the report.
