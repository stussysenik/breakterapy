# Breakterapy — Working Agreement

## Session Start (mandatory)

- **Read `DOCS/BREAKTERAPY.mdx` first** — thesis, the drop model, open gates. Every point already settled lives there; never make the user re-say direction.
- Then `DOCS/DECISIONS.md` statuses and `tasks/lessons.md` before proposing anything.
- Run `./status.sh` for the board.

## What this is

A breaking-first streetwear house on one premise: **the activity is the therapy**. Breaking first, house-ready — `activity` is a field from the first commit, so surf, climb and skate join without a rewrite.

The shape of the business: the designer authors, customers fund, a maker produces. **A drop is data.** Renders, catalog, storefront, tech pack and social are projections of it. Nothing is authored twice.

## The Two Faces (design law)

Chrome and editorial are judged by different standards. Confusing them is the defect.

**Chrome** — nav, cart, size selector, filters, studio CLI, admin. Target class: Linear, Figma, Xcode. Density 11/12/14px, 24px rows and controls, 8px gutters, 1px hairlines, 2/4/6 radii, achromatic surfaces. Neutral voice: a chrome string is a **noun** (what a thing is), a **value** (what is true now), or a **command** (imperative, ≤2 words). No second person, no instruction, no roadmap state, no apology.

**Editorial** — drop pages, garment photography, story. Target class: Aimé Leon Dore, Our Legacy, Arc'teryx Veilance, SSENSE, Nike SNKRS. Here the copy *is* the product: brand voice is deliberate and the type scale is editorial. This is the sole exemption from neutral voice, and it covers authored story text only — never a control, a state, or an error.

Held beside the target class, a screenshot that reads as a Shopify theme has failed, regardless of green gates.

**No raw values, anywhere.** Every size, space, colour and radius resolves through the typed scale (`size: xl`, never `font-size: 48px`). UnoCSS rules are generated from the token source; raw hex and off-lattice px are refused by `lint.sh` and proven by a dirty fixture.

**Responsive is not a breakpoint pass.** Surfaces are authored fluid — the typed scale carries its own clamp ranges, so there is no separate mobile version to forget.

## Lattice & Hierarchy (design law)

**Everything is seen, and every space is accounted for.** There is no incidental whitespace: a space is a declared value on the lattice, or it is a defect.

- **One lattice.** An 8px base. Every margin, padding, gap and control dimension is a multiple of it, resolved through the typed scale. Off-lattice values are refused by `lint.sh`.
- **Regions are named.** A surface is a composition of named regions, each appearing **exactly once**. The layout gate measures the served page and asserts every region present, non-overlapping, and bounded by its parent. No element lives outside a region.
- **Hierarchy is declared, not implied.** Every text and control carries a rank from the typed scale; rank determines size, weight and spacing. The gate asserts **monotonicity** — a lower rank never renders larger than a higher rank on the same surface.
- **Both axes are gated.** Vertical: a baseline step every element lands on. Horizontal: a declared column count with declared gutters, fluid across the whole range, never a breakpoint jump.
- **Information architecture comes from the data.** Page structure derives from the drop schema — a region exists because a field exists. A section with no field behind it is refused.

## Spec-Driven Workflow

One project, many specs. Each subsystem gets exactly one spec. Specs are the source of truth; the codebase is a projection of them.

Three roles, never mixed in one session:

- **Scholar** — study sources and reference brands → write `DOCS/READINGS.md` entries (source, mechanism-level takeaway, spec-impact line). No opinions without a source; no spec text.
- **Teacher** — brainstorm → converge → write ONE spec. Zero implementation code. Every non-obvious claim cites a READINGS entry.
- **Student** — implement exactly one `approved` spec. If the spec is ambiguous, stop and flag it; never improvise around it.

A spec must be implementable by a model that never saw the originating conversation. Ambiguity in a spec is a bug in the spec — fix it there, never patch around it in code.

Specs are managed by **OpenSpec**: changes in `openspec/changes/`, living specs in `openspec/specs/`. Only user-approved changes may be implemented.

## Decision Model

- **Claude decides process, user vetoes** — tooling, sequencing, stack mechanics. Every decision one line, with a one-line why and a numeric confidence.
- **Creative outcomes always gate on user review** — look and feel, garment design, drop art, product shape. Shown visually and approved BEFORE specs harden. **No automated run may mark a visual gate passed.**
- **Veto is binding**: it flips status to `contested` and reverts dependent artifact text the same turn. "Locked" and "do not reopen" are forbidden unless the user typed the agreement.
- Recommendation ≠ decision. Only the user promotes to `agreed`.
- Restate the user's position in their own terms before any counter. One counter-argument maximum per decision, then defer and record both positions.

## Browser Review Is the User's Instrument

- **Claude never drives chrome-devtools MCP interactively** — no navigate, click, key press or screenshot loop.
- When a page needs looking at: build it, serve it, hand over the URL, and **stop**. The live review is the user's.
- One headless shot inside a gate script (measure, dump, exit) is allowed. An interactive driving session is not.

## Money Law

- **Nothing is paid for before it earns.** Build on free tiers; start a paid clock only when the thing it unlocks is needed to take money.
- Every recurring cost is a ledger decision naming the revenue that justifies it.
- A gate may not require a paid service to run.

## Agentic Law

- Every agentic surface is a **projection of data the business already needed**. An agentic feature carrying its own source of truth is refused.
- JSON-LD, product feeds and the studio MCP server all derive from the drop schema. Machine-readability is a rendering, never a build.

## Determinism

- A drop is typed data. An **invalid drop is unrepresentable** — refused at the schema, not warned about downstream.
- **Renders are deterministic**: same drop bytes, same render hash. Golden files, never eyeballs.
- Every gate ships a **dirty fixture** it must reject. A gate that has never failed has never been tested.
- **A gate that passes only because a sentence exists is itself the defect.** Fix the gate, then the surface.

## Naming

Names are law — as short as possible without losing meaning. Would another person type this from memory? If not, it is too long.

- **Drop ids**: `season-name`, lowercase, one hyphen — `aw26-catharsis`.
- **Garment ids**: single short compound — `boxytee`, `crew`, `cargo`. Never `boxy-heavy-tee-v2`.
- **Fields**: single lowercase word — `price`, `make`, `art`, `window`. Not `productionDetails`.
- **Sizes and colourways**: closed enums, lowercase — `s m l xl`, `bone ink`.
- **Capitalization encodes category**: `PascalCase` types (`Drop`, `Garment`), `UPPER` constants, `lowercase` ids and values.
- **Scripts** sit on a fixed registry: `verify_*.sh` proves, `lint.sh` refuses, `serve.sh` runs. A new name is a deliberate addition, and the registry is the review.

## Surgical Minimalism

- **Everything counts.** Every line, name and token is justified or absent — no scaffolding, no placeholders, no "temporary" code, no step beyond the minimum the outcome requires.
- **Chargeable from day one, no rewrites.** The revenue seams — drop schema, commerce adapter, order path — are designed into the first commit, never retrofitted.
- Minimal ≠ small scope. It means the fewest correct steps that fully solve the exact problem.
- Code grows in small, verified increments: write a step, run it, inspect it, then take the next.

## Tooling & Layout

**D1 binds the tooling as well as the product.** A third language reaching for a familiar library is how a stack silently becomes four.

- **`sh` orchestrates** — run a thing, check its exit code, sequence gates. No data structures. Anything that must run when the build is broken stays here.
- **TypeScript computes** — anything reading the project's own data: drops, tokens, specs, records. Same language as the product, so a tool is typechecked rather than trusted.
- **No third language.** Not Rust, not Ruby, not Python, not Elixir. Reaching for one means the job was miscategorised. Adding one requires a written falsifier and a ledger decision.
- **Named carve-out — Blender Python.** Headless rendering runs through Blender's own scripting API. That script is a plugin boundary belonging to Blender, not a general-purpose tool of this repo. It may not read the drop schema directly: TypeScript resolves a drop into a flat render job, Blender Python consumes only that. Any growth beyond "consume a job, write frames" is a miscategorisation.

| Place | Holds |
|---|---|
| root | entry points — `verify.sh`, `status.sh` — and the files that must sit beside them |
| `drops/` | typed drop definitions — the only thing authored per release |
| `garments/` | CLO exports per garment — `model.glb`, `pattern.dxf`, `spec.json` |
| `art/` | artwork sources |
| `studio/` | the pipeline — schema, gates, render, catalog, tech pack, MCP server. `verify_studio.sh` beside it |
| `store/` | the storefront. `verify_store.sh` beside it |
| `bin/` | build output only — generated, gitignored, never authored, never a source of truth |
| `openspec/` · `DOCS/` | specs · records |

**One derivation, many renderings.** A number the tree already records is never re-typed. Price lives in the drop; the PDP, the catalog and the tech pack read it.

## Communication Format

- **Default reply ~5 sentences**, each one reasoned deeply and surfaced as a distilled conclusion.
- Bullets and short paragraphs, never walls of prose. Each bullet carries one load-bearing conclusion.
- Full picture per reply: what happened, why, what is open. Expand only on explicit request.
- **Answer first, act second** — every response opens with a text answer stating what will be done. Tool calls follow the answer, never precede it.

## Git Policy

- One-line commit message. Label only; the diff tells the story.
- Commit boundaries: gate passed, spec approved, drop shipped. Not every file saved.
- **Claude never commits or stages files in an attended session.** The user reviews and commits — this protects the commit boundary as a user decision.
- Versioning is semver by commit type: `fix:` patch, `feat:` minor, `!` major, `docs:`/`chore:` no bump.

## Continue Protocol

1. Read `tasks/state.md` — current wave, change, task, blockers.
2. Run `./status.sh` — the full horizon.
3. Dispatch the next eligible task; record the result in `tasks/state.md` and append one line to `tasks/session.log`.
4. Run `./verify.sh` where applicable and record gate results.

Conversation history is assumed lost between sessions. **Disk is the only memory.**

"If it's not said, it's assumed" — every assumption lives in a spec or in this file, or it does not exist.
