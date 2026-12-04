# Portfolio assistant (Cloudflare Worker + Workers AI)

A tiny proxy between the site and a free Workers AI model. The site sends what the visitor wrote,
the model answers with JSON, the Worker checks that JSON against `catalog.json` (the same catalog the page
uses) and returns only known business and service ids, a short reply, or a draft message to the owner.
No API key is stored on the site.

## Deploy (about five minutes, free plan)

1. Create a free Cloudflare account: https://dash.cloudflare.com/sign-up
2. In a terminal on your computer:
   ```bash
   npm install -g wrangler
   wrangler login
   cd worker
   wrangler deploy
   ```
3. Wrangler prints an address like `https://portfolio-assistant.<your-name>.workers.dev`.
4. Put that address into `v-fast/index.html`, in `<meta name="chat-api" content="...">`
   (or give it to Claude and it will do it).

Until the address is set, the site uses the built-in word matcher, so nothing breaks.

## Limits and safety

- Free Workers AI allowance is 10,000 "neurons" a day; when it is used up, requests fail and the site
  falls back to the word matcher. No charge happens without a card on the account.
- Only `https://m1hamuha.github.io` may call it (`ALLOW_ORIGIN` in `wrangler.toml`).
- Burst guard: 12 requests per minute per address inside the Worker. For a hard limit, add one
  Cloudflare rate limiting rule (the free plan allows one) for the Worker route.
- Messages are cut to 400 characters and the last 6 turns; the model cannot add anything outside the catalog.
- Models are tried in order from `MODELS` in `index.js` (or the `MODEL` variable first). Check the current
  list at https://developers.cloudflare.com/workers-ai/models/ and pick a multilingual one.
- To refresh the catalog after services change, run the page generator, which rewrites `catalog.json`.

## Test without Cloudflare

```bash
node worker/test.mjs
```

## Smarter model through OpenRouter (optional, paid by usage)

1. Create a key at https://openrouter.ai/keys and put a few dollars of credit on the account
   (set a credit limit on the key so it can never spend more).
2. In a terminal: `cd worker && wrangler secret put OPENROUTER_API_KEY` and paste the key when asked.
   It is stored encrypted in Cloudflare, never in this repository or on the site.
3. `wrangler deploy`.

The Worker then asks OpenRouter first (model `qwen/qwen3.6-flash`, change it with `OR_MODEL` in
`wrangler.toml`) and falls back to free Workers AI if OpenRouter fails or the credit runs out.

## Live voice through OpenAI Realtime (optional, paid by usage)

With this on, the character talks back in a natural, fast voice (speech to speech, about half a second)
instead of the browser's robotic one. Without it, everything keeps working with the browser voice.

1. Create a key at https://platform.openai.com/api-keys and put a monthly limit on the project.
2. From this folder: `npx wrangler secret put OPENAI_API_KEY` (paste the key when asked; never into the site or a chat).
3. `npx wrangler deploy`.

The page sends its WebRTC offer to `POST /voice/call`; the Worker opens the call with the real key (it never reaches
the page) and keeps the limits in a Durable Object (`VoiceGuard`, created by `wrangler deploy`, free plan is fine):

- one call lasts at most 7 minutes: the Worker hangs it up itself, even if the page is closed or tampered with;
  40 seconds before that the character says goodbye and points to the request button;
- one call at a time per visitor; after a call that ran to the limit, a 10-minute pause;
- at most 3 calls an hour and 15 talk minutes a day per visitor (per IPv4 address or IPv6 /64);
- all visitors together: 90 minutes a day, a hard cap on spending (gpt-realtime-2.1-mini costs roughly $0.02-0.05 a minute, so about $2-5 a day at most);
- a call also ends after 45 seconds of silence.

Change any of them with `CALL_MAX_SEC`, `CALLS_PER_HOUR`, `MINUTES_PER_DAY`, `COOLDOWN_SEC`, `DAILY_MINUTES` in
`wrangler.toml`; model and voice with `RT_MODEL` and `RT_VOICE`.
