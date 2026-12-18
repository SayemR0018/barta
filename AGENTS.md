# BartaFlow

BartaFlow turns one plain sentence into an outreach message the person sends themselves. There is no login and no database. The app never sends the message.

## Commands

Node.js 22 or newer. From the repo root:

- `npm install`
- `npm run dev` — http://localhost:3000
- `npm run lint`
- `npm test`
- `npm run build`
- `npm start`
- `node scripts/keygen.mjs --days 30 --count 5 --label "batch-1"` (needs `PRO_KEY_SECRET`)
- `node scripts/ui-audit.mjs before` or `after` — Playwright shots in `/tmp/ui-audit`. Needs Chromium (`npx playwright install chromium`) and a running app. Set `AUDIT_URL` if it is not `http://127.0.0.1:3000`.

## Map

- `app/` — routes, `globals.css`, API routes under `app/api/`, `opengraph-image.tsx`, `robots.ts`, `sitemap.ts`
- `components/` — Header, Footer, Composer, ClarifyCard, BriefCard, ResultCard, ReceiverPanel, UnlockProDialog, Dialog, FlowDemo, OutreachList, ImpactMetrics, LibraryView, PricingView, CheckoutView, SettingsPanel, AboutYouCard
- `lib/storage.ts` — `barta:v1:` keys. `lib/types.ts` — shared types. `lib/schemas.ts` — request and model JSON. `lib/prompts.ts` — model instructions. `lib/llm.ts` — OpenAI calls. `lib/proKey.ts` — `BARTA-` keys. `lib/limits.ts` and `lib/guard.ts` — caps. `lib/stripe.ts` — Checkout. `lib/format.ts` — hint, word cap, placeholders. `lib/liveLine.ts` — keyword hint.
- `tests/` — Vitest. `scripts/ui-audit.mjs` — screenshot audit. `docs/` — README images.

## Hard rules

No accounts or database. Browser data uses the prefix `barta:v1:` only. Never store or log receiver text, CV text, prompts, or model output. The model never sends anything. Plan and limit checks happen on the server. OpenAI is the only provider (`AI_PROVIDER=openai`). The Pro key prefix stays `BARTA-`. Every API route checks `Origin`. Do not raise the input caps in `lib/schemas.ts`.

## Design

Tokens live in `app/globals.css`. Light: `--bg #fbfbfa`, `--surface #ffffff`, `--sunk #f3f4f2`, `--ink #0f1412`, `--muted #5b6461`, `--faint #8a928f`, `--line #e4e7e4`, `--brand #1fff93`, `--on-brand #0b0f0d`, `--brand-text #0a7a4a`, `--brand-soft #e3f8ec`. Dark: `--bg #0b0d0c`, `--surface #111413`, `--sunk #151917`, `--ink #eef1ef`, `--muted #9aa39f`, `--faint #6f7874`, `--line #232927`, `--brand-text #3ee8a0`, `--brand-soft #12261c`. No new colors, fonts, shadows, or radii. No drop shadows, glass cards, or heavy gradients. The hero grid and the frosted header are the only exceptions. `#1fff93` is only a signal dot, active marker, watermark, or button on a dark surface. Green text uses `--brand-text`.

## Common changes

- Edit a prompt: change `lib/prompts.ts` only, keep the JSON shape in `lib/schemas.ts`, run `npm test`.
- Add a Pro-only field: extend the Pro branch in the composer and the generate request, keep Free on placeholders, do not store the raw profile on the result.
- Add an env var: `.env.example`, the README environment table, and the Vercel project.
- Add an API route: `runtime = "nodejs"`, call the origin guard, return the existing error shape.
- Add a page: `app/<route>/page.tsx`, a title in the metadata template, a link in the header, and the path in `app/sitemap.ts`.
- Change `NEXT_PUBLIC_*`: redeploy. Those values are baked in at build time.

## Definition of done

`npm run lint`, `npm test`, and `npm run build` pass. For UI work, run the Playwright audit and look at 360, 768, and 1280 in light and dark. Update `README.md` and `DECISIONS.md` when behavior changes. Refresh `docs/demo-*.jpg` when the UI they show changes.

## Git

Small commits with `feat:`, `fix:`, `style:`, `docs:`, or `test:`. Never commit `.env*.local`, secrets, or keys. Never force-push `main`.

## Gotchas

Vercel rejects function bodies over 4.5 MB, so PDF upload is capped there. Without Upstash, rate limits are in memory and per instance. `NEXT_PUBLIC_*` is fixed at build time. API routes use the Node.js runtime, not Edge.
