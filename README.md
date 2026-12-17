# BARTA

BARTA (বার্তা, “message”) turns one plain sentence about who you want to reach, and why, into a message you can edit and send yourself. It does not log in, it does not keep a database, and it never sends the message for you.

Free drafts use placeholders such as `[Receiver name]`. Pro, unlocked with a signed key, writes to a real person from a profile you paste. Your sender profile, messages, outreach tracker and saved contacts stay in this browser. Export a JSON backup if you want to move them.

The only model provider is the OpenAI API.

## Run locally

```bash
npm install
copy .env.example .env.local
```

Fill `AI_API_KEY` with your OpenAI key. Generate the two random secrets and paste them into `.env.local` without sharing them:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

Run that twice. Put the first value in `PRO_KEY_SECRET` and the second in `IP_HASH_SALT`.

```bash
npm run dev
```

Open http://localhost:3000.

`npm run lint`, `npm run test` and `npm run build` should all pass.

## Environment

| Name | Purpose |
| --- | --- |
| `AI_PROVIDER` | Keep this `openai`. Other providers are refused. |
| `AI_API_KEY` | OpenAI API key. Server only. |
| `AI_MODEL` | Writer model. Default `gpt-5.4`. |
| `AI_MODEL_FAST` | Clarify and CV model. Default `gpt-5.4-mini`. |
| `AI_BASE_URL` | OpenAI-compatible base URL. Default `https://api.openai.com/v1`. |
| `PRO_KEY_SECRET` | HMAC secret for Pro keys. Server only. |
| `REVOKED_KEY_IDS` | Comma-separated key ids to reject. |
| `IP_HASH_SALT` | Salt for the visitor hash. The raw IP is never stored. |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Optional. Also accepts `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Counters only. |
| `FREE_DAILY_LIMIT` | Default 5. Counts `/api/generate` and `/api/cv`. |
| `PRO_DAILY_LIMIT` | Default 100. |
| `GLOBAL_DAILY_CAP` | Default 500 across everyone. |
| `NEXT_PUBLIC_SITE_URL` | This site’s public URL. |
| `NEXT_PUBLIC_BUY_URL` | WhatsApp or Telegram link for “Get a key”. |
| `NEXT_PUBLIC_PRO_PRICE_LABEL` | Price text. Default `BDT 499 / month`. |

If Redis is not configured, limits fall back to memory and are best effort on a serverless host.

## Pro keys

There is no checkout. Create keys locally and send them yourself:

```bash
node scripts/keygen.mjs --days 30 --count 5 --label "batch-1"
```

The script reads `PRO_KEY_SECRET` from the environment and will not run without it. On PowerShell:

```powershell
$line = Get-Content .env.local | Where-Object { $_ -like 'PRO_KEY_SECRET=*' }
$env:PRO_KEY_SECRET = $line.Substring($line.IndexOf('=') + 1)
node scripts/keygen.mjs --days 30 --count 5 --label "batch-1"
```

A key looks like `BARTA-<payload>.<signature>`. Put an id in `REVOKED_KEY_IDS` to reject it. The visitor pastes the key in Unlock Pro. The server checks the signature, expiry and revocation list on every Pro request.

## Deploy

The app is a Next.js 15 project meant for Vercel, with Node.js 22 or newer. Set the same environment variables in the project. `NEXT_PUBLIC_*` values are baked in at build time, so change `NEXT_PUBLIC_SITE_URL` to the production URL and redeploy. Upstash Redis is optional; without it, rate limits are per instance.
