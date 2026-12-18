# BartaFlow

BartaFlow (বার্তা, “message”) turns one plain sentence about who you want to reach, and why, into a message you edit and send yourself.

There is no login and no database. The app never sends the message. Free drafts use placeholders such as `[Receiver name]`. Pro, unlocked with a signed key, can write to a real person from a profile you paste for that one request. Your sender profile, messages, outreach notes and saved contacts stay in this browser under `localStorage` keys prefixed with `barta:v1:`.

The only model provider is the OpenAI API.

## Examples

Paste one of these into the composer, or open the matching chip on the home page.

| Path | Sentence |
| --- | --- |
| Asking | I want to ask a Dhaka fintech for a summer internship, I know React and Supabase |
| Offering | I'm offering free website fixes to local clinics to get my first client |
| Asking | I want a mentor in climate research to review my first paper |
| Offering | I can design a one-page sponsor deck for a university hackathon |
| Asking | I want to invite a local founder to speak at our campus event next month |
| Asking | I need to thank a hiring manager who interviewed me last week |

A free draft from the first sentence asks at most two short questions, then writes one email-length message with `[placeholders]` and a fill list. It does not guess the company name.

## Run locally

Requires Node.js 22 or newer.

```bash
npm install
copy .env.example .env.local
```

On macOS or Linux, use `cp .env.example .env.local`.

Fill `AI_API_KEY` with your OpenAI key. Generate the two random secrets and paste them into `.env.local`. Do not commit that file.

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

Run that twice. Put the first value in `PRO_KEY_SECRET` and the second in `IP_HASH_SALT`.

```bash
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run lint` | ESLint |
| `npm test` | Vitest |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

## Environment

| Name | Purpose |
| --- | --- |
| `AI_PROVIDER` | Keep this `openai`. Any other value is refused. |
| `AI_API_KEY` | OpenAI API key. Server only. |
| `AI_MODEL` | Writer model. Default `gpt-5.4`. |
| `AI_MODEL_FAST` | Clarify and CV model. Default `gpt-5.4-mini`. |
| `AI_BASE_URL` | OpenAI-compatible base URL. Default `https://api.openai.com/v1`. |
| `PRO_KEY_SECRET` | HMAC secret for Pro keys. Server only. |
| `REVOKED_KEY_IDS` | Comma-separated key ids to reject. |
| `IP_HASH_SALT` | Salt for the visitor hash. The raw IP is never stored. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional rate-limit store. `KV_REST_API_URL` and `KV_REST_API_TOKEN` are accepted too. |
| `FREE_DAILY_LIMIT` | Default 5. Counts `/api/generate` and `/api/cv`. |
| `PRO_DAILY_LIMIT` | Default 100. |
| `GLOBAL_DAILY_CAP` | Default 500 across everyone. |
| `NEXT_PUBLIC_SITE_URL` | Public origin of this deployment. Used for the Origin check. |
| `NEXT_PUBLIC_BUY_URL` | Unused by the checkout button. Kept so an older deploy can still point elsewhere. |
| `NEXT_PUBLIC_PRO_PRICE_LABEL` | Price text shown on Pricing and Checkout. Default `BDT 499 / month`. |
| `STRIPE_SECRET_KEY` | Stripe secret key. Server only. Checkout stays visible but disabled until this and the price id are set. |
| `STRIPE_PRICE_ID` | Stripe Price id for Pro (`price_...`). |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for `/api/stripe/webhook`. |
| `STRIPE_CHECKOUT_MODE` | `subscription` (default) or `payment` for a one-time Price. |
| `STRIPE_KEY_DAYS` | How long a paid key lasts when Stripe does not return a period end. Default 32. |

Without Redis, counters stay in memory. On Vercel that means each function instance has its own count, so set Upstash if the daily cap must hold across instances.

## Checkout

Pricing links to `/checkout`. The pay button creates a Stripe Checkout Session and sends the visitor to Stripe. Card numbers are never posted to BartaFlow.

When Stripe redirects back with `session_id`, the server reads that session, checks that it is paid and that its metadata is `bartaflow-pro`, then signs a Pro key. The same session always produces the same key. The browser saves it. Without `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID`, the checkout screen still renders and the pay button stays disabled.

You can still create keys by hand and send them yourself. The key prefix stays `BARTA-`.

```bash
node scripts/keygen.mjs --days 30 --count 5 --label "batch-1"
```

The script reads `PRO_KEY_SECRET` from the environment and refuses to run without it. On PowerShell:

```powershell
$line = Get-Content .env.local | Where-Object { $_ -like 'PRO_KEY_SECRET=*' }
$env:PRO_KEY_SECRET = $line.Substring($line.IndexOf('=') + 1)
node scripts/keygen.mjs --days 30 --count 5 --label "batch-1"
```

A key looks like `BARTA-<payload>.<signature>`. Put an id in `REVOKED_KEY_IDS` to reject it. The visitor pastes the key on Pricing or Settings. The server checks the signature, expiry and revocation list on every Pro request.

## Deploy on Vercel

The app is a Next.js 15 App Router project. Vercel detects it with no extra config. API routes use the Node.js runtime, not Edge. Clarify, generate and CV routes allow 60 seconds, which covers the 30 second model timeout.

1. Push the repo. Do not commit `.env.local`.
2. Import the project in Vercel. Framework preset: Next.js. Build command: `npm run build`. Install command: `npm install`. Node.js 22 or newer (the platform default is 24).
3. Add every variable from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the production origin, including `https://`, with no trailing path. Stripe redirects use that origin.
4. Deploy again after changing any `NEXT_PUBLIC_*` value. Those are read at build time.
5. In Stripe, point a webhook at `https://<your-domain>/api/stripe/webhook` for `checkout.session.completed`, and put the signing secret in `STRIPE_WEBHOOK_SECRET`. The key itself is issued when the visitor returns to `/checkout`, so the webhook only confirms Stripe called this deployment.
6. Optional: connect Upstash Redis from the Vercel Marketplace and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

PDF uploads are capped at 4.5 MB because Vercel rejects larger function request bodies. No database, blob store or Edge Config is required.
