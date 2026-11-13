## Why

The storefront has no surface where a garment is *composed* — only surfaces where one is shown and sold. A breakterapy tee is the one artifact the customer authors, and the working agreement exempts exactly this — the garment the user builds — from the neutral-voice rule: it is the comic surface, the drawn surface, the one place chalk texture, hand-drawn SVG outline and deliberate motion carry the brand. The `print` change already proved the pattern a new imaging route follows in this tree: a composite that is deterministic in TypeScript, golden-file provable, no foreign runtime. The canvas is the same shape one order higher — a *generative* route — and it is also the studio's authoring surface, so one engine serves both.

## What Changes

- **A shared canvas engine** renders a blank garment and the artwork the customer draws on it, in a brutalist/chalk/comic register, and exports a deterministic print-ready artifact. One engine, two surfaces: private studio authoring and a public `/design` surface.
- **A blank garment library** — free CC0/public-domain silhouettes (front/back/side views of tee, hoodie, sweatshirt) — becomes the input the engine draws on. Sourced, not invented; licensed for commercial resale, which rules out the non-commercial "free vector" sites.
- **Design transactions** — the state of a composition, persisted and reloadable, with two output paths: studio → an art file that feeds a drop, customer → a cart line for a custom garment.
- **The storefront gains a fifth surface.** The `storefront` spec mandates exactly four (`index`, `drop`, `product`, `cart`) and names adding one as the case that requires a change to it — this is that change. `/design` is the fifth.
- **p5.js enters the tree** as the canvas runtime, the first drawing library and the first source of nondeterminism (its `random`/`noise`/time-based motion). The spec draws the determinism boundary explicitly: the *live* canvas may animate; the *saved* artifact is seeded and byte-identical for identical input, golden-file provable. A gate enforces the split.

## Capabilities

### New Capabilities
- `canvas-engine`: the p5.js runtime, seeded determinism, chalk/comic rendering, the export pipeline that turns a live composition into a deterministic print-ready artifact, and the two-surface dispatch (studio authoring vs. public `/design`).
- `blanks-library`: the blank garment asset spec — which silhouettes, which views (front/back/side), how a blank resolves into the canvas, and the licence gate that refuses a non-commercial source on a garment that is sold.
- `design-transactions`: design state, persistence (save/load), and the two output paths — studio → art file for a drop, customer → cart line for a custom garment.

### Modified Capabilities
- `storefront`: the "exactly four surfaces" requirement amends to five; `/design` is added to the named set and to the surface gate's allowed list. The refused-surfaces rule (no about, manifesto, blog, newsletter, cookie banner) is unchanged — a design tool is none of these.

## Impact

- New route `store/app/design/` (the fifth surface) and a studio-mode entry over the same engine.
- New dependency: `p5` — the first drawing library and the first nondeterministic source in the tree. A build cost, not a paid one; Money Law unaffected.
- New asset set under `store/public/blanks/` (or `garments/` if it reads cleaner against the `print` plates): CC0 silhouettes, front/back/side per cut.
- A persistence layer for design state (localStorage for the customer path; the studio path writes an art file to `art/`).
- The `storefront` spec amended; the surface gate's allowed list gains `/design`.
- The determinism gate gains a second clause: a saved canvas artifact is seeded and golden-checked; the live canvas is explicitly out of that gate's scope, and the boundary is asserted by code shape, not by banned vocabulary (L14).
