<p align="center">
  <img src="app/icon.svg" width="72" height="72" alt="BartaFlow logo: a paper sheet with a mint signal dot" />
</p>

<h1 align="center">BartaFlow</h1>

<p align="center">
  One sentence in. A message you can send yourself out.<br />
  বার্তা means “message”.
</p>

BartaFlow is a public web app for the moment before you hit send. You know who you want to reach and why, and the blank page is the hard part. You write one plain sentence. If that sentence is thin, BartaFlow asks one specific question at a time. Each answer is a fact the draft is allowed to use. It then shows you a brief and writes a short outreach message. You edit every word. You send it from your own mail or WhatsApp. The app never sends it for you.

There is no login and no database. Drafts, notes and saved contacts stay in this browser. The only model provider is the OpenAI API.

## What it solves

Outreach fails in a few ordinary ways:

- The first line sounds like a template, or like a chatbot.
- The draft invents a compliment, a mutual friend, or a number you never claimed.
- You needed one missing fact (the months, the ask, the channel) and instead got a full conversation.
- You cannot tell, a week later, whether you sent it or whether anyone replied.

BartaFlow is built for those gaps. It is not an inbox, a CRM, or a mail sender. It writes the message, then gets out of the way, and keeps a private log of what you say happened.

## Demo

The home page is the whole product: one sentence, a question only when the sentence is thin, then a brief you can correct.

<p align="center">
  <img src="docs/demo-home.jpg" alt="BartaFlow home. The headline is One sentence. The message to send." width="960" />
</p>

A sentence that already names the company and the skill can skip the questions. This one was exercised against the live writer, on Free, with email as the channel:

> I want to ask a Dhaka fintech for a summer internship, I know React and Supabase

Clarify returned no extra questions. The brief came back as a job internship, aimed at a company. Generate returned one variant: a 62-word email, a 3-word subject, and a `[Receiver name]` placeholder. It did not guess the company.

A thinner sentence gets the question step. This one was typed on the same home page:

> I want to email someone about a summer role

BartaFlow asked one question, then the next. Skip is always there. Nothing is sent.

<p align="center">
  <img src="docs/demo-question.jpg" alt="Question 1 of 2: What kind of summer role are you targeting?" width="960" />
</p>

| Question | Answer typed |
| --- | --- |
| What kind of summer role are you targeting? | A product internship on the web team |
| What relevant experience or strength should I mention? | I have shipped two React apps with Supabase |

The brief then lists those pairs under **Details you added**. They travel with the draft. The model may not invent a strength you did not type.

<p align="center">
  <img src="docs/demo-brief.jpg" alt="The brief, with both answers listed under Details you added" width="960" />
</p>

The same path is drawn on the home page, under the composer. Click a step and it stays there.

<p align="center">
  <img src="docs/demo-flow.jpg" alt="Four steps. Step 2 is one question at a time, with a sample answer on the paper." width="960" />
</p>

Try it locally after `npm run dev`:

1. Open http://localhost:3000.
2. Click a chip, or paste any sentence from the table below.
3. Press **Continue**. If a question appears, answer it or skip it, then press **Review the brief**.
4. Read the brief. Correct it if the goal, tone, or channel is wrong.
5. Press **Write my message**. Edit the draft, copy it, or open it in your own mail or WhatsApp.
6. Press **I sent it** only after you actually send it. Outreach and Impact update from that.

The other chips behave the same way. “I’m offering” is for help you are giving. “I’m asking” is for something you want.

| Path | Sentence | What you are doing |
| --- | --- | --- |
| Asking | I want to ask a Dhaka fintech for a summer internship, I know React and Supabase | Internship, with skills you already have |
| Offering | I'm offering free website fixes to local clinics to get my first client | A service, in exchange for a first client |
| Asking | I want a mentor in climate research to review my first paper | A review from someone further along |
| Offering | I can design a one-page sponsor deck for a university hackathon | A concrete offer to an event |
| Asking | I want to invite a local founder to speak at our campus event next month | An invitation with a date |
| Asking | I need to thank a hiring manager who interviewed me last week | A thank-you, not a new ask |

## How a message is made

```mermaid
flowchart LR
  sentence["One sentence"] --> clarify["One question at a time"]
  clarify --> brief["Brief you can edit"]
  brief --> draft["Message"]
  draft --> you["You send it"]
```

The home page plays this as a four-step panel under the composer. It advances every few seconds and stops on the step you click. A caret blinks on the sentence. The paper on the right fades into the next stage: question 1 of 2 with one answer, the brief, then the email with `[Receiver name]`. If the system asks for reduced motion, the panel stays still and you move it yourself.

Nothing in that panel is sent. It is a picture of the product, using the internship sentence above.

## Logo and look

The mark is a flat sheet of paper with a folded corner and three lines of writing. A mint dot (`#1fff93`) sits on the corner. That green is only a signal: the logo dot, the plan pill, the active step, and the button on the dark Pro card. Readable green text is darker (`#0a7a4a` in light mode, `#3ee8a0` in dark mode).

The wordmark is **Barta** in ink and **Flow** in that readable green. The same mark is the browser icon (`app/icon.svg`).

The rest of the interface is paper and ink: a warm off-white canvas, 1px hairline borders, and no drop shadows. The header is a frosted strip. The home hero sits on a faint graph-paper grid. Dark mode uses the same structure with a near-black canvas. The theme toggle stores the choice on this device.

Motion elsewhere is small and about 150ms: an arrow nudges forward, a row indents on hover, the mint dot on a loading line pulses. Those animations turn off under `prefers-reduced-motion`.

## Features

**Composer.** One sentence, six examples, a live line that says who the message is for, and a channel (email, LinkedIn, WhatsApp, Telegram). Free locks the receiver fields. Pro opens them.

**Clarify.** One question on screen at a time, at most two on Free and three on Pro. You answer, go back, or skip. A skipped question leaves a placeholder instead of a guessed fact. It does not greet you, and it does not ask for a name it will only replace with a placeholder. Clarifying does not spend a generation.

**Brief.** Goal, receiver, intention, tone, channel, and what you bring, before any draft exists. You can edit it or start over.

**Message.** One Free draft with `[placeholders]` and a fill list. Pro adds Short, Standard, and Bold, five email subjects, a day-3 and a day-7 follow-up, and a short “Why this works” note. You can rewrite one paragraph or switch tone. Changing the channel tab does not spend a generation until you ask for a rewrite.

**Send, by you.** Copy, open a mailto link, or open WhatsApp. **I sent it** is a status you set. The app has no send button that leaves the site.

**Outreach.** Drafted, sent, replied, follow-up due, and closed, with a timeline for each item. Only you change those statuses.

**Impact.** Messages sent, replies, and reply rate, counted on this device from items you marked.

**Library.** Search past drafts and reuse one as the next sentence.

**About you.** Optional name, role, and a short bio. A CV can be pasted or uploaded as a PDF (up to 4.5 MB) to draft that bio. The file is discarded. CV text is never stored.

**Checkout.** `/checkout` opens Stripe when `STRIPE_SECRET_KEY` and `STRIPE_PRICE_ID` are set. Card numbers stay on Stripe. A paid session becomes a Pro key on this device. The same session always yields the same key. Without those variables the screen still renders and the pay button stays disabled. You can also paste a key you already have.

**Settings.** Export or import a JSON backup, remove the key, or clear this browser. The backup can include the Pro key, so keep the file private.

**Limits.** Free is 5 generations a day. Pro is 100 a day per key. A global cap pauses everyone with “BartaFlow is resting for today.” Clarify does not spend a generation. A failed model call is refunded.

## Free and Pro

| | Free | Pro |
| --- | --- | --- |
| Receiver | Placeholders only | Name, role, company, bio, a public page, a recent post |
| Questions | 1–2, never about the receiver | 1–3, and they may ask about the receiver |
| Draft | 1 message and a fill list | 3 variants, 5 subjects, 2 follow-ups, why it works |
| Generations | 5 / day | 100 / day per key |
| Outreach list | Last 10 shown | Full list on this device |
| Saved contacts | No | Yes, off until you tick “Save this contact” |

A public URL must be `https`. Private and local addresses are blocked. LinkedIn, Facebook, Instagram, and X tell you to paste the text instead of fetching the page.

## Run locally

Node.js 22 or newer.

```bash
npm install
copy .env.example .env.local
```

On macOS or Linux, use `cp .env.example .env.local`.

Put your OpenAI key in `AI_API_KEY`. Generate two secrets and do not commit `.env.local`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

Run that twice. The first value is `PRO_KEY_SECRET`. The second is `IP_HASH_SALT`.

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
| `NEXT_PUBLIC_SITE_URL` | Public origin of this deployment. Used for the Origin check and Stripe return URLs. |
| `NEXT_PUBLIC_BUY_URL` | Unused by the checkout button. Kept so an older deploy can still point elsewhere. |
| `NEXT_PUBLIC_PRO_PRICE_LABEL` | Price text shown on Pricing and Checkout. Default `BDT 499 / month`. |
| `STRIPE_SECRET_KEY` | Stripe secret key. Server only. Checkout stays visible but disabled until this and the price id are set. |
| `STRIPE_PRICE_ID` | Stripe Price id for Pro (`price_...`). |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for `/api/stripe/webhook`. |
| `STRIPE_CHECKOUT_MODE` | `subscription` (default) or `payment` for a one-time Price. |
| `STRIPE_KEY_DAYS` | How long a paid key lasts when Stripe does not return a period end. Default 32. |

Without Redis, counters stay in memory. On Vercel that means each function instance has its own count, so set Upstash if the daily cap must hold across instances.

## Keys you issue yourself

The key prefix stays `BARTA-` so keys you already shared keep working. Create them locally:

```bash
node scripts/keygen.mjs --days 30 --count 5 --label "batch-1"
```

The script reads `PRO_KEY_SECRET` from the environment and refuses to run without it. On PowerShell:

```powershell
$line = Get-Content .env.local | Where-Object { $_ -like 'PRO_KEY_SECRET=*' }
$env:PRO_KEY_SECRET = $line.Substring($line.IndexOf('=') + 1)
node scripts/keygen.mjs --days 30 --count 5 --label "batch-1"
```

A key looks like `BARTA-<payload>.<signature>`. Put an id in `REVOKED_KEY_IDS` to reject it. The visitor pastes the key on Pricing, Checkout, or Settings. The server checks the signature, expiry, and revocation list on every Pro request.

## Working with coding agents

Read [AGENTS.md](AGENTS.md) before changing this repo. It lists the commands, the hard rules, and what “done” means.

## Deploy on Vercel

The app is a Next.js 15 App Router project. Vercel detects it with no extra config. API routes use the Node.js runtime, not Edge. Clarify, generate, and CV routes allow 60 seconds, which covers the 30 second model timeout. Checkout and the Stripe webhook allow 30 seconds.

1. Push the repo. Do not commit `.env.local`.
2. Import the project in Vercel. Framework preset: Next.js. Build command: `npm run build`. Install command: `npm install`. Node.js 22 or newer (the platform default is 24).
3. Add every variable from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the production origin, including `https://`, with no trailing path. Stripe redirects use that origin.
4. Deploy again after changing any `NEXT_PUBLIC_*` value. Those are read at build time.
5. In Stripe, point a webhook at `https://<your-domain>/api/stripe/webhook` for `checkout.session.completed`, and put the signing secret in `STRIPE_WEBHOOK_SECRET`. The key itself is issued when the visitor returns to `/checkout`, so the webhook only confirms Stripe called this deployment.
6. Optional: connect Upstash Redis from the Vercel Marketplace and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

PDF uploads are capped at 4.5 MB because Vercel rejects larger function request bodies. No database, blob store, or Edge Config is required.
