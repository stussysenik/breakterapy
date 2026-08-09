# Stripe — how this tree takes money

The processor is a rental; the seam is the law. D5 AGREED 2026-08-09 names
Stripe behind `store/lib/commerce/`. This file is the operating manual.

## API discipline

- One `StripeClient` instance, created inside `store/lib/commerce/stripe.ts`.
  The deprecated global key pattern is refused — no module-level `api_key` anywhere.
- Restricted keys (`rk_`) beat secret keys (`sk_`). Keys arrive by env; `.env`
  is gitignored and the repo holds no key.
- No `payment_method_types` in any call. Dynamic payment methods are the
  default; the Dashboard configures which methods show.
- Checkout is a handoff (already law). The storefront never collects card data.
- Webhooks are the source of truth for payment state —
  `checkout.session.completed` confirms an order. Signatures verify against
  `STRIPE_WEBHOOK_SECRET`.
- `integration_identifier` tags every Checkout Session (suffix of 8 random
  letters) so the Dashboard separates flows at a glance.
- The server cart maps to one Checkout Session via `price_data` — the drop's
  price and the server's quantity travel in the session, never a client echo.
  `STRIPE_PRICE_ID` is not needed for the seam; the drop is the price source.

## Env

| var | holds |
|---|---|
| `STRIPE_SECRET_KEY` | test-mode secret or RAK |
| `STRIPE_PUBLISHABLE_KEY` | test-mode publishable |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` from `stripe listen` |
| `APP_URL` | the origin the handoff URLs resolve against |

Test keys are dropped in `.env` (gitignored); `STRIPE_WEBHOOK_SECRET` comes
from `stripe listen` on a fresh machine. Test mode is free and is the only mode
a gate may run against (money law). Live capture stays unproven until the live
account lands (requested 2026-08-09).

## Local loop

- `stripe listen --forward-to localhost:3000/api/stripe/webhook`
- `stripe trigger checkout.session.completed` — the dirty fixture for the gate.
- `stripe sandbox create` generates keys with no account when one is absent.

## Phases

1. **Store checkout** — the `commerce` change 2.x: Checkout Session per cart,
   redirect handoff, webhook confirmation, no card fields.
2. **Demo, credits, subscriptions** — a demo charge, a credit ledger, and
   member tiers on Billing. Stripe holds the money movement; the credit
   accounting is ours.
3. **Marketplace payouts** — Connect. Platform owns the customer relationship;
   destination charges; express dashboard; platform fee via
   `application_fee_amount` sized to cover Stripe's fees. The margin report in
   the Dashboard watches the bleed.

## Connect shape (phase 3)

- Accounts v2 only (`/v2/core/accounts`). Never v1 `type:` fields.
- Marketplace recipient accounts: `configuration.recipient` +
  `stripe_transfers` on `stripe_balance`; no merchant `card_payments` capability.
- `dashboard: "express"`, `fees_collector: "application"`,
  `losses_collector: "application"`, destination charges — the allowed tuple.
- Embedded onboarding (`account_onboarding`), plus `notification_banner` and
  `account_management`.
- A connected account's customer lives on the v2 account — no v1 Customer
  objects when billing connected accounts.

## Agent tooling

- Stripe MCP server (`https://mcp.stripe.com`) in `.opencode/opencode.json`;
  OAuth — `opencode mcp auth stripe` after a restart. Vercel MCP
  (`https://mcp.vercel.com`) and GitHub MCP
  (`https://api.githubcopilot.com/mcp/`, PAT via `GITHUB_PERSONAL_ACCESS_TOKEN`)
  sit beside it for the deploy and the repo.
- Stripe skills via `npx skills add https://docs.stripe.com` —
  `stripe-best-practices` and `connect-recommend` govern this file.
- `stripe-docs` beats WebFetch for any docs.stripe.com lookup.
