# Nizzy Starter — Zephplays134 fork

Roblox Tableboard Studios' fork of [NizarAbiZaher's nizzy-starter](https://github.com/NizarAbiZaher/nizzy-starter), the free & open source SaaS starter kit (Next.js 14 + Prisma + TailwindCSS). This fork also ships **Poke Coder**, a local AI coder chatbot that runs on your own computer through Ollama.

## This fork

- **Fully free:** every feature runs with $0 and no subscription anywhere. Stripe payments are optional: without a STRIPE_API_KEY checkout answers that payments are disabled instead of crashing.
- **Keyless:** the only keys the app truly needs are a database URL and an auth secret. Without a Resend key, new accounts are verified on the spot (no email needed) and password-reset links print to the server console. Without OAuth client IDs, email + password sign-in still works.
- **Unlimited:** the fork adds zero usage limits. Whole-tree searches for rate-limit, quota, credit, trial and cap code confirm nothing was added and nothing restricts you here, and Poke Coder sends your full conversation history every time (no message cap; your model's own context window in Ollama is the only bound). This is a template you self-host, so there is no hosted service capping anyone.
- **Upstream guide:** kept as `NIZZY-README.md`, with the full walkthrough (Google/GitHub OAuth setup, Resend, Stripe, database).

## What changed (the keyless addon)

- `lib/mail.ts` — Resend is optional. No key: nothing is sent, the link is logged to the server console.
- `actions/register.ts` — in keyless mode (no RESEND_API_KEY), accounts are created already verified, so sign-up works with no email provider at all.
- `actions/reset.ts` — password resets work without a key; the reset link prints to the server console.
- `lib/stripe.ts`, `app/api/checkout/route.ts`, `app/api/webhook/route.ts` — Stripe is optional. No key: checkout returns a clear "payments are disabled" answer and the webhook answers politely instead of erroring.
- `components/pricing-card.tsx`, `components/purchase-button.tsx` — surface the real reason on failure instead of a generic error toast.
- `.env.example` — annotated: which keys are required, which are optional.

- `lib/ollama.ts`, `app/api/chat/route.ts`, `components/ai-chat.tsx`, `app/(root)/(routes)/chat/page.tsx` — **Poke Coder**, the fork's own AI coder chatbot. It runs on your own computer through Ollama: no API key, no cloud, no usage limits, coding help (Roblox Luau included) at `/chat`, linked in the navbar. Defaults to `qwen2.5-coder` at `http://localhost:11434`, both changeable with `OLLAMA_MODEL` / `OLLAMA_HOST`.

## What still needs your own (free) setup

Honest list. Nothing here costs money, but some pieces need your own free accounts:

- A Postgres database URL (Neon's free tier works; upstream suggests Neon).
- `AUTH_SECRET` (free, one generated string).
- Google and/or GitHub OAuth client IDs if you want those sign-in buttons (free to create, no card).
- Resend only if you want real verification/reset emails.
- Stripe only if you want to charge for your own product.

## Whose limits apply

The fork adds none. Third-party services' own terms govern whatever you connect: your database host's free tier, Google/GitHub OAuth quotas, Resend's free tier if you add a key, Stripe's pricing if you take payments. The starter kit itself is open source with no license fee.

## Install

```bash
npm install
cp .env.example .env   # fill DATABASE_URL, DATABASE_URL_UNPOOLED, AUTH_SECRET (the rest optional)
npm run database
npm run dev
```

## Poke Coder (the local AI coder chatbot)

1. Install [Ollama](https://ollama.com) on your computer.
2. Pull a coding model: `ollama pull qwen2.5-coder` (or set `OLLAMA_MODEL` to any model you have).
3. Keep Ollama running (`ollama serve` or the desktop app).
4. Open `/chat` in the app. Everything runs on your machine: no key, no cloud, no limits.
See `NIZZY-README.md` for the full upstream setup walkthrough, and `FORK-CHANGELOG.md` for the fork's change log.
