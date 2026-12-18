# Decisions

The build follows the BARTA prompt. These are the places where the prompt left a choice, or where a later instruction changed it.

## OpenAI only

The prompt’s default provider is Anthropic, with an OpenAI-compatible mode. This build uses the OpenAI API only. `AI_PROVIDER` defaults to `openai`, and any other value is refused before a request is sent. The Anthropic SDK is not installed. The writer model is `gpt-5.4` and the fast model for clarify and CV is `gpt-5.4-mini`, called through `POST /v1/chat/completions` with JSON mode. `reasoning_effort` is `low`, and it is dropped once if a model rejects that field. `AI_BASE_URL` remains so the key can point at the official API or another server that speaks the same chat-completions format.

## No accounts and no database

Unchanged from the prompt. Browser data lives in `localStorage` under `barta:v1:`. Redis, when configured, stores only rate-limit counters. If the Redis variables are missing, counters stay in memory and a one-time warning is logged. A configured Redis that errors fails closed so a free outage does not open unlimited generations.

## GitHub and Vercel

The repository to use is https://github.com/SayemR0018/barta. The prompt’s `gh repo create` step is not used, because that repository already exists. Node.js 22 or newer is declared. Vercel’s current default is Node 24. PDF uploads are capped at 4.5 MB because Vercel Functions reject request bodies above that, even though the prompt asked for 5 MB.

## What is stored after a draft

Generating a message creates an Outreach item with status `drafted`, so the Drafted tab is real. “I sent it” moves that item to `sent`. Pro sets the follow-up date to three days ahead unless the visitor changes it. Free items have no follow-up date.

The raw receiver paste is not written onto the result or the outreach item. A short `receiverLabel` (name or company) is stored because the outreach type includes it. The full profile is stored only when “Save this contact” is ticked, and only in the receivers list. Regenerating from the result page uses the saved brief and its hooks. The paste is already gone, and the screen says so.

Free shows the latest 10 outreach items. The browser still keeps up to 500, so unlocking Pro does not throw away older ones. Results cap at 200.

A backup file can include the Pro key. The settings screen says to keep that file private.

`no_reply` can move to `replied` or `closed`. The prompt listed the other transitions and did not mention a dead end, and a later reply should still be recordable.

## Limits and requests

`/api/clarify` does not spend a daily generation and is burst-limited to 10 requests a minute. `/api/generate` and `/api/cv` spend one generation each, including a Pro regenerate. `/api/usage` uses a 60-per-minute burst so opening pages does not trip the clarify limit. A rejected over-limit request decrements the counter it just incremented, so the stored count stays at the cap. A failed or refused model call refunds the personal counter and the global counter.

The visitor hash is SHA-256 of the first `x-forwarded-for` address plus `IP_HASH_SALT`. The raw address is not logged. Logs are route, status, duration and error class.

An `Origin` header must match `NEXT_PUBLIC_SITE_URL` or the request host. Missing `Origin` is allowed so same-origin server calls and tools still work.

## CV prompt and public pages

The prompt specified the clarify and generate system text exactly. Those strings are copied as given. It did not include a CV system prompt, so `CV_SYSTEM` asks for a 60 to 90 word first-person bio and 5 to 8 skills, using only facts from the source. Body length of outreach messages is enforced by the prompt, not by rejecting a slightly long draft. Email subjects are rejected above 8 words so the retry can shorten them.

A public URL must be `https`. Local, private and link-local addresses are blocked, including after each of at most two redirects. LinkedIn, Facebook, Instagram, X and their short domains return “Paste the text of that page instead”. Other fetch failures do not fail the draft; the screen can show a calm warning and the writer continues without that page. Page text is capped and scripts and styles are removed.

## Channel switch and theme

Switching the channel tab does not spend a generation until the visitor asks to rewrite for that channel. The theme toggle sets `data-theme` and stores `barta:v1:theme`. When no choice is stored, the palette follows `prefers-color-scheme`. Clearing data also clears the stored theme.

## Frontend pass, December 2026

Baseline before any UI edit, on Node 24.16.0: `npm run lint` passed, `npm test` passed (32 tests), `npm run build` passed. An existing `.env.local` was left in place so the OpenAI key was not overwritten. `.env.example` was not copied over it.

Playwright screenshots on Windows are written to `C:\tmp\ui-audit` (Node resolves `/tmp` on this machine to that path). Findings stayed out of the repo, in `findings.md` beside those shots.

The audit confirmed the crowded composer, the six disabled Pro fields, the wrapping header at 360px, the repeated home sections, the static helper line, and the Ctrl+Enter hint. The product name in the UI was already BartaFlow, so it was not renamed. The repository, the Vercel host and the `BARTA-` key prefix stay as they are.

Continue sits directly under the sentence so it is on the first screen. Examples, channel and the receiver card follow it. Free shows one dark card instead of disabled fields. The “What stays with you” block was removed because it repeated the trust strip and the four-step panel. The first-run “About you” card sits under the composer so it does not push Continue down.

Lighthouse mobile on the production build of `/`, after the contrast and heading fixes: Performance 99, Accessibility 100, Best Practices 100, CLS 0.0003. A pass taken before those two fixes scored 98, 95 and 100. There is no Lighthouse number from the UI that was live before this pass.

## Design tokens

Dark `--dev` and `--study` use the readable green and ink already described for dark mode, because the prompt left those two unspecified. The halo on a status pill is an outline, not a box shadow. `#1fff93` is used for the signal dot, the brand button and the low-opacity watermark. Readable green text uses `--brand-text`. Geist is loaded with `next/font/local` from the `geist` package so the files are self-hosted.
