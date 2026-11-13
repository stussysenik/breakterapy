## Context

The storefront renders authored drops. There is no surface where a garment is *composed* — and a breakterapy tee is the one artifact the customer authors. The working agreement exempts exactly this surface from the neutral-voice rule: the garment the user builds is the comic surface, the drawn surface, the one place chalk texture, hand-drawn SVG outline and deliberate motion carry the brand. Everywhere else stays dense, achromatic, neutral.

The `print` change proved the pattern a new imaging route follows in this tree: a composite that is deterministic in TypeScript, golden-file provable, no foreign runtime (`studio/mockup/`, `sharp`, committed run hashes). The canvas is the same shape one order higher — a *generative* route. It shares `print`'s constraint (the saved artifact must be deterministic) and adds one `print` did not have: the *live* surface is allowed to move.

Two surfaces share one engine:
- **Studio authoring** — private, the designer composes a drop's artwork on a blank and exports an art file into `art/`.
- **Public `/design`** — the fifth storefront surface, where a customer composes a tee and the output is a cart line for a custom garment.

The storefront spec (`openspec/specs/storefront/spec.md`) currently mandates *exactly four* surfaces and names adding a fifth as the case that requires a change to it. This is that change.

## Goals / Non-Goals

**Goals:**
- One canvas engine, two surfaces, shared scene model.
- A live canvas that is a real drawing tool: p5.js, chalk/comic rendering, hand-drawn SVG-outline decorations, tiny deliberate animations, readable type, deliberate spacing — the brutalist/chalk register the brief asks for.
- A saved artifact that is deterministic: identical composition bytes → byte-identical print-ready output, golden-file provable, no foreign runtime in the export path.
- A blank garment library of free CC0/public-domain silhouettes, licensed for commercial resale.
- Design state that persists and reloads, with two clean output paths (studio → art file, customer → cart line).

**Non-Goals:**
- A general-purpose vector editor. The canvas draws on a blank for breakterapy; it is not Figma.
- Photorealistic 3D rendering. That is the `render` route (Blender, act two, gated on a mesh). The canvas is a 2D print-composition surface.
- Determinism on the *live* canvas. Animation is the point; the law binds the *saved* artifact, and the boundary is architectural, not a waiver.
- Checkout, payments, or fulfillment logic for custom garments in this change. The customer path produces a cart line; the commerce adapter's custom-garment handling is a later task named here, not built here.

## Decisions

### D-CANVAS-1 — p5 sandboxed: live canvas seeded-free, export seeded-deterministic

The engine is p5.js, and p5 is the first nondeterministic source in the tree (`random`, `noise`, time-based `draw`). Rather than ban it (which loses the experiment) or waive the law (which breaks it), the two are separated by a boundary that is *architectural*, not a comment:

- The **live view** runs an unseeded p5 instance. It animates, it draws chalk, it is the comic tool. It is out of the determinism gate's scope by construction.
- The **export path** is a separate, pure function `renderComposition(scene, seed)` that re-renders the same scene description to a print-ready SVG/PNG with a seeded PRNG. No p5, no `Date`, no `Math.random`. Identical scene + seed → byte-identical bytes. Golden-checked.

Both consume the same **scene description** — a typed, serializable model of the composition (blank, layers, transforms, text, decorations, seed). The scene is the single source of truth; the live canvas mutates it, the export function reads it. The boundary is asserted by code shape: the export module imports no p5, reaches no clock, touches no network (L14 — asserted by shape, not by banned words).

Rationale: this is the only option that keeps the full experiment *and* keeps the law. The alternatives each lose one. B (seeded SVG, no p5) loses the canvas experiment — it is an imitation. C (p5 everywhere, waive the law) loses the law and forces a special case into the gate that rots.

### D-CANVAS-2 — The scene description is the unit of persistence and the unit of output

A composition is fully described by a `Scene` (blank id, ordered layers, each layer's artwork/transform/text/seed). `Scene` is JSON-serializable, so:
- **Save/load** is `Scene` → JSON → persistence (localStorage for the customer; the studio path writes the rendered artifact, not the JSON).
- **Export** is `Scene` + seed → deterministic SVG/PNG.
- **The live canvas** is a `Scene` editor, not a pixel buffer. There is no "flatten then recover" — the vector scene is always the source.

This is the same shape as the drop schema: a typed data model is the truth, and every rendering (live view, export, persistence) is a projection of it. An agentic surface that carried its own source of truth is refused; the `Scene` is that one source.

### D-CANVAS-3 — Chalk/comic look is a rendering concern, not a library

The chalk texture and hand-drawn outline are produced inside the export path by a seeded filter stack: an SVG `feTurbulence`/`feDisplacementMap` pair for the paper/chalk grain, and a seeded per-point jitter on every stroke for the hand-drawn wobble. The live canvas uses the same filters plus p5's real-time motion. The filter parameters are declared values on the typed scale (D12) — `roughness`, `grain`, `jitter` — not raw numbers. This keeps the look in the lintable, golden-checkable path.

### D-CANVAS-4 — Blanks are CC0/public-domain silhouettes, licence-gated

A garment that is sold is commercial use. "Free vector" sites (Vecteezy, FreeVector, Freepik) are non-commercial-only and are refused at the spec level. Blanks come from CC0/public-domain sources (Wikimedia Commons, freesvg.org public-domain set) and the `blanks-library` spec carries a licence gate: a blank enters the tree only with a recorded source and licence, and a non-commercial source is refused by name. Each blank ships front/back/side views as clean SVG outlines plus a printable-area rectangle, mirroring the `print` plate model (`garment.printable`, `plate.area`).

### D-CANVAS-5 — `/design` is the fifth surface; the storefront spec amends to match

The `storefront` spec's "exactly four surfaces" requirement amends to five; `/design` is added to the named set and the surface gate's allowed list. The refused-surfaces rule is unchanged — a design tool is none of the refused set. The canvas's own chrome is dense/neutral (it is a tool); the *comic* register lives in the composition the user builds, not in the panels around it. This honors D11 (chrome neutral, editorial carries voice) and D16 (no explanatory prose) — the canvas explains nothing in words; the surface *is* the tool.

## Risks / Trade-offs

- **[p5 load cost] →** p5 is the first drawing library and a non-trivial JS payload for the fifth surface. Mitigation: `/design` lazy-loads the canvas chunk; the index/drop/product surfaces carry no p5. Code-split at the route.
- **[Live/saved fidelity gap] →** the live canvas animates; the export is a still. If the export does not match what the user saw, the tool lies. Mitigation: the export re-renders the *same scene* with the *same* chalk filter stack; only motion is dropped. A "preview" mode shows the still before save, so the user approves the actual artifact (D37 — displayed means ready).
- **[Blank licence drift] →** a source's terms can change after a blank is committed. Mitigation: the licence is recorded per blank at commit time and the gate re-checks the recorded grant, not the live page. A blank with no recorded grant is refused.
- **[Custom-garment commerce] →** the customer path produces a cart line whose fulfillment (print file → maker → ship) is not built here. Mitigation: the cart line is typed against the commerce adapter's line-item shape so the adapter compiles; the fulfillment tasks are named in `design-transactions` as later work, and the adapter refuses a custom line it cannot route rather than silently dropping it.

## Migration Plan

1. Specs first (`canvas-engine`, `blanks-library`, `design-transactions`, plus the `storefront` amendment) — this change, spec phase.
2. Implement `canvas-engine` against the fixture blank set; gate proves determinism on export and p5-absence in the export module.
3. Source and commit the blank library; gate proves the licence record.
4. Implement `/design` as the fifth surface; surface gate proves it is in the allowed list and the other four are unchanged.
5. Implement the two output paths; the studio path lands an `art/*.svg`, the customer path lands a cart line.
6. `./verify.sh` green; record gates in `tasks/state.md`.

Rollback: `/design` is a route addition and a spec amendment. Reverting the route reverts the surface count; reverting the spec amendment restores "exactly four." The engine is additive — no existing surface is modified — so rollback is a deletion, not a migration.

## Open

- **The exact p5 version and whether to use instance-mode or global-mode.** Instance-mode keeps one p5 bound to one canvas and is the clean default; the spec assumes it. Confirm at implementation.
- **Export format: SVG, PNG, or both.** SVG is the print master (vector, scales to the placement, matches the `print` master/screen split under D32's logic). PNG is the cart/preview raster. The spec assumes SVG-primary, PNG derived — confirm.
- **Where design state persists for the customer.** localStorage is the no-backend default and needs no paid clock (Money Law). Account-bound saves are later. Confirm localStorage is enough for this change.
