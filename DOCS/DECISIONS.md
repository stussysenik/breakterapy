# Decision Ledger

Status is one of `proposed` · `contested` · `agreed`. **Only the user promotes to `agreed`.**
Confidence is Claude's, on the decision as stated. A veto flips status to `contested` and reverts dependent artifact text the same turn.

| ID | Decision | Status | Conf |
|---|---|---|---|
| D1 | TypeScript for everything. No second language without a written falsifier and a ledger entry | agreed | — |
| D2 | Breaking first, house-ready — `activity` is a field from the first commit | agreed | — |
| D3 | Web + PWA. No React Native, no Expo, no Tauri | proposed | 0.9 |
| D4 | React + Next.js App Router, deployed on Vercel | proposed | 0.9 |
| D5 | Shopify Basic behind a `lib/commerce` adapter; Medusa remains a later swap | proposed | 0.8 |
| D6 | A drop is typed data. Renders, catalog, storefront, tech pack and social are projections | proposed | 0.9 |
| D7 | CLO3D authors garments. The browser is a viewer, never CAD | proposed | 0.9 |
| D8 | The studio MCP server is the authoring surface; a browser composer is a later skin over the same calls | proposed | 0.75 |
| D9 | Drop one prints on a heavyweight blank. Cut-and-sew is act two, funded by pre-orders | proposed | 0.8 |
| D10 | Gates refuse invalid drops. Refusal, never warning; every gate ships a dirty fixture | proposed | 0.85 |
| D11 | Two faces — chrome is dense and neutral; editorial carries brand voice as **lettering and image, never prose** | proposed | 0.75 |
| D12 | UnoCSS with a typed scale. Raw hex and off-lattice px refused by lint. Radix unstyled primitives for accessibility; no Tailwind, no shadcn | proposed | 0.8 |
| D13 | Money law — nothing is paid for before it earns. No gate may require a paid service | proposed | 0.9 |
| D14 | Identity is type-led: a drawn wordmark owned outright, in the box-logo lineage. No licensed display font is reproduced on a garment | proposed | 0.7 |
| D15 | Blender Python is a named carve-out from D1 — it consumes a flat render job and writes frames, and never reads the drop schema | proposed | 0.75 |
| D16 | The storefront carries no explanatory prose. The medium is the message: meaning rides on garment, mark, image and sequence. No About page, no manifesto, no caption stating the premise | proposed | 0.8 |
| D17 | Register is underground and raw — early Stüssy, drawn not typeset. The wordmark is hand-drawn lettering owned outright, which is also what removes every font-licensing risk on a printed garment | proposed | 0.75 |
| D19 | Pre-order terms are house-level, not drop fields — one withdrawal period and one capture timing, declared once in `store/lib/commerce/obligations.ts`. Implemented as 14 days and capture on dispatch, both awaiting a cited source per L1 | proposed | 0.6 |
| D18 | The mental-health premise is carried by a `give` field — named recipient and fixed percentage, rendered as a number on the drop and the receipt. Never a caption, never a campaign. An audit trail is the only form of the story that survives D16 | proposed | 0.7 |

## Refused

Recorded so they are not relitigated without new evidence.

| Candidate | Why refused |
|---|---|
| ReScript | Soundness already reachable in TypeScript; no commerce codegen, bindings needed for every UI and 3D library |
| Rust · Nim | Nothing in this business is compute-bound. GPU need is a browser garment viewer, which is WebGL |
| Ruby on Rails | Rails' value is owning the domain model. Shopify owns products, cart, orders and tax |
| Elixir | Best-in-class realtime; the realtime surface here is one drop counter |
| Inertia.js | Removes the API layer between server and client. Shopify already is the API |
| RedwoodSDK | Scale is not the risk. Ecosystem churn on a young framework is, and churn is the standing cost |
| Effect.ts | A paradigm, not a library — a second language in TypeScript clothing. Revisit only if the production pipeline needs real retry and concurrency |
| Angular | No gravity in 3D or commerce; React holds R3F, Motion and every commerce SDK |
| Tauri | A desktop shell for a store customers reach by link |
| Browser garment CAD | No customer wants to draft a pattern. Offering it destroys editorial authority |

## Open questions

| # | Question | Blocks |
|---|---|---|
| Q1 | Are Czech merchants eligible for Shopify Agentic Storefronts and Catalog, and does inclusion require US/CA shipping? | D5 sizing, launch geography |
| Q2 | Is Shopify Payments available to Czech merchants, or does a third-party gateway add ~2%? | Unit economics |
| Q3 | Named maker for the printed drop one, and the cut-and-sew shop for act two | D9 lead times, `make.shipBy` gate |
| Q4 | The withdrawal period and capture timing a Czech merchant owes on a pre-order, from a source rather than memory | D19, the point-of-sale surface |

## Parked — the user's call, never the factory's

Visual judgment and one-way doors. **No automated run may mark any of these passed.**

- The wordmark and all lettering. Type-led identity, box-logo lineage.
- Garment silhouette, fit and fabric selection.
- Drop artwork, placement and colourway approval.
- Storefront look and feel — every editorial surface.
- Pricing and the margin floor.
