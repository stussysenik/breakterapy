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

**A page is read, not scrolled** — D39. The first screen carries the whole proposition: mark, garment, price, window. Scroll is a consequence of there being more to read, never the mechanism a surface relies on to reveal itself — a page whose meaning only arrives through motion was designed as a reel. Typography does the work a hero image does elsewhere, so the type scale *is* the design, and the test is mechanical: a page that still reads with every image absent has passed.

**Space is conserved** — D40. A control's geometry comes from its slot, not from its content. A region reserves its box before the bytes land, so chrome never moves under the cursor as values arrive. Proven by a box dump, never by looking.

**Displayed means ready.** Anything on a surface is real, wired and working the moment it is seen: a visible control acts, a visible value is true, a visible region operates. No mock state, no dead control, no preview of chrome that does not exist yet. This is the no-roadmap-state rule extended from words to pixels, and it is gated — a control that renders and dispatches nothing fails.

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

**Standing approval — a change the board already implies is approved on sight.** `DOCS/BREAKTERAPY.mdx` and the wave table are the approval. Open it, spec it, implement it, gate it; the user vetoes after, reading a working thing. Asking which of two required changes to open is the failure mode, not the safeguard — one without the other is not whole, so both get built. Stop only at a genuine fork where proceeding either way wastes the work. A creative outcome is never covered by this: look and feel, garment, art and price still gate on the user's eyes before a spec hardens.

## Decision Model

- **Claude decides process, user vetoes** — tooling, sequencing, stack mechanics. Every decision one line, with a one-line why and a numeric confidence.
- **Creative outcomes always gate on user review** — look and feel, garment design, drop art, product shape. Shown visually and approved BEFORE specs harden. **No automated run may mark a visual gate passed.**
- **Veto is binding**: it flips status to `contested` and reverts dependent artifact text the same turn. "Locked" and "do not reopen" are forbidden unless the user typed the agreement.
- Recommendation ≠ decision. Only the user promotes to `agreed`.
- Restate the user's position in their own terms before any counter. One counter-argument maximum per decision, then defer and record both positions.
- **A ruling retires the work it kills, in the same turn.** Promoting a decision and archiving the changes it contradicts happen together. A gate strict-checks the active change only, so a superseded change rots in the queue with nothing going red — every later session re-reads it, re-counts it, and re-derives why it is not being worked. Retire the contradicted half and keep the surviving half; archiving by cluster throws away live work.
- **Decide once.** A verdict is written to disk with the date the shell produced, and the next session reads it instead of re-deriving it. Re-asking a settled question costs the user twice — once to answer, once to notice it was already answered.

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

### Measurement

A gate is an instrument. Six corrections so far have been about the instrument, not the surface it read — so the instrument carries law of its own.

- **Two sides, two routes.** A gate comparing two projections resolves each side by a different route, and is proven by weakening one of them — L8.
- **An input the tree does not author is declared in one registry, resolved from disk, and named by the gate when absent** — L9. A second registry for the same kind of thing is the defect, not the missing file.
- **A ceiling is read before the bytes are written.** An artifact landing on a budgeted surface is encoded against that surface's ceiling; a format the route accepts is not a format the budget affords — L10.
- **An installed artifact is proven against the decision that named it** — parsed axes, recorded byte count — never against its family name — L11.
- **A window ends on the thing it measures going quiet, never on a duration** — L13. Bytes a surface pulls speculatively for another surface are refused at the source or measured separately.
- **A scan over source asserts code shapes, never vocabulary** — L14. A file punished for documenting itself teaches deletion of the explanation.

## Naming

Names are law — as short as possible without losing meaning. Would another person type this from memory? If not, it is too long.

- **Drop ids**: `season-name`, lowercase, one hyphen — `aw26-catharsis`.
- **Garment ids**: single short compound — `boxytee`, `crew`, `cargo`. Never `boxy-heavy-tee-v2`.
- **Fields**: single lowercase word — `price`, `make`, `art`, `window`. Not `productionDetails`.
- **Sizes and colourways**: closed enums, lowercase — `s m l xl`, `bone ink`.
- **Capitalization encodes category**: `PascalCase` types (`Drop`, `Garment`), `UPPER` constants, `lowercase` ids and values.
- **Scripts** sit on a fixed registry: `verify_*.sh` proves, `lint.sh` refuses, `serve.sh` runs, `dispatcher.sh` reports. A new name is a deliberate addition, and the registry is the review.

## On Hold

Shelved until conditions change: a device with the software, a paid account that revenue justifies, or the first real maker. Not archived — the work is specified and gated, and unblocking it is one input away. A held change is not reopened; it is picked up where it stopped.

**`next` holds only what an agent can work.** Anything only the user can close is filed by the one **sitting** that closes it, never by the change it came from. The registry is closed: `DEVICE` (software on the user's machine), `REVIEW` (the user's eyes on a served surface), `DECIDE` (a `DECISIONS.md` promotion), `MAKER` (a person or shop outside the tree), `DRAW` (a mark or plate only the user authors). One sitting closes many items — that is the whole reason for the grouping. A user item standing in `next` is a misfiled gate and the board prints it `MISFILED`.

**Nothing sits at 90%.** A change whose every remaining task needs the user's device, signature or hand is **implementation-complete**: archive it and route its proof into the owner's sitting. No agent could ever close it, so leaving it open misreports the build — four changes that read as broken to every session that glances at the board are four changes nobody starts. A label must not read as a blocker it is not: if a status blocks archiving and not implementing, the label says exactly that.

| Change | Why held | Unblocked by |
|---|---|---|
| `render` 3.x–5.x | needs Blender + CLO mesh. Blender is ARM-native but the user has not installed it; CLO3D is a paid trial and the user does not run it | `brew install blender` + one CLO export into `garments/*/model.glb` |
| `studio` 2.3 | same blocker — `drop.render` shells out to Blender | same |
| `commerce` 2.x | needs D5 promoted from `proposed` to `agreed` — the 2026-08-09 amendment names Stripe, and test mode needs no dev store | user promotion of D5 |
| `print` plates | a blank's plates are supplier photography or a bought blank and an afternoon; the licence question is unanswered (Q5) | Q5 resolved in READINGS, or photographing a bought blank |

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
- **`bin/` is cleared by deleting it**, never by signalling whatever matches a build tool's name. A process pattern is listed with `pgrep -fl` and read before anything is killed — L12.
- **Named carve-out — Blender Python.** Headless rendering runs through Blender's own scripting API. That script is a plugin boundary belonging to Blender, not a general-purpose tool of this repo. It may not read the drop schema directly: TypeScript resolves a drop into a flat render job, Blender Python consumes only that. Any growth beyond "consume a job, write frames" is a miscategorisation.

| Place | Holds |
|---|---|
| root | entry points — `verify.sh`, `status.sh` — and the files that must sit beside them |
| `drops/` | typed drop definitions — the only thing authored per release |
| `garments/` | CLO exports per garment — `model.glb`, `pattern.dxf`, `spec.json` |
| `art/` | artwork sources |
| `studio/` | the pipeline — schema, gates, render, catalog, tech pack, MCP server, records derivation (`track.ts`). `verify_studio.sh` beside it |
| `store/` | the storefront. `verify_store.sh` beside it |
| `bin/` | build output only — generated, gitignored, never authored, never a source of truth |
| `tasks/` | the ledger — board, wave, lessons, session log, and `dispatcher.sh` beside them |
| `openspec/` · `DOCS/` | specs · records |
| `.claude/` | harness wiring — the hooks that run the handoff protocol |

**One derivation, many renderings.** A number the tree already records is never re-typed. Price lives in the drop; the PDP, the catalog and the tech pack read it.

## Communication Format

- **Five sentences, pre-thought.** A reply is five simple sentences, each one already reasoned to its conclusion before it is written. The thinking does not appear; only its result does.
- **Simple words, plain syntax.** A sentence a reader parses twice was written once too fast.
- **Intention is stated, never implied.** Each sentence says what is true or what will be done — not what is being considered, weighed or explored aloud.
- Bullets and short paragraphs, never walls of prose. Each bullet carries one load-bearing conclusion.
- Full picture per reply: what happened, why, what is open. Expand only on explicit request.
- **Answer first, act second** — every response opens with a text answer stating what will be done. Tool calls follow the answer, never precede it.

## Git Policy

- One-line commit message. Label only; the diff tells the story.
- Commit boundaries: gate passed, spec approved, drop shipped. Not every file saved.
- **Claude never commits or stages files in an attended session.** The user reviews and commits — this protects the commit boundary as a user decision.
- Versioning is semver by commit type: `fix:` patch, `feat:` minor, `!` major, `docs:`/`chore:` no bump.

## Handoff

Conversation history is assumed lost between sessions. **Disk is the only memory** — so the record is machinery, not discipline. A rule the tree does not enforce is a rule the next session will not follow.

- **Derived, never typed.** Task counts in `tasks/state.md` are a rendering of `openspec/changes/*/tasks.md`. `studio/track.ts` writes them, editing any `tasks.md` triggers the rewrite, and the `records` gate refuses a hand-typed number that disagrees with its source. Correcting a count by hand is treating the symptom.
- **One clock, and it is this machine's.** Every date a record carries is read from the
  shell — `$(date +%F)`, `$(date "+%Y-%m-%dT%H:%M%z")` — never typed from a model's idea of
  the time and never in another timezone. A log carrying two timezones is unorderable, which
  is the one job it has. Nobody guesses the date.
- **Session start.** `./status.sh` runs on its own and prints the whole horizon — board, ledger counters, the first unblocked task per eligible change, and what the user owes. Nothing needs reading to know what to pick up.
- **Session end.** The `Stop` hook refuses a silent exit: source newer than `tasks/session.log` blocks until one line is appended; a change standing at `n/n` blocks until it is archived.
- **Archiving.** `studio/track.ts --archive` archives every change whose tasks are all `[x]` — spec synced into `openspec/specs/`, change moved under `openspec/changes/archive/`. Archived changes stay on the board; completed work is still recorded work.
- **The hooks are the protocol.** They live in `.claude/settings.json` and are named by the `layout` gate, so deleting them fails the tree rather than silently reverting the project to discipline.

### Parallel agents

N agents, one tree. Each is a letter — `a`, `b`, `c` — given at session start and carried
by everything it writes. Adding an agent adds no overhead: the protocol scales by identity
on disk, not by coordination in conversation.

- **The change is the unit of claim.** An agent holds one change and edits only what that
  change owns. Two agents in one change is the defect; the other takes another change or
  waits. `openspec/changes/<change>/.agent` holds one letter, written before the first
  edit.
- **`tasks/dispatcher.sh <letter>` hands out the next task for the agent — either an
  unclaimed change or the next task of one the agent already holds.** With no letter it
  prints the full supervisor board: every active change, who holds it, blocked reasons.
- **`tasks/dispatcher.sh --agents` prints the claim table.** One line per change with its
  agent letter and task count. A change without a `.agent` file is free.
- **Inter-agent dependency resolves on disk, never in conversation.** If B holds a change A
  needs, A writes `Blocked: waits on B — <change>/<task>` in `tasks/state.md`. The board
  prints it; B picks it up next session. No messages, no handoff doc.
- **A sync point is a verify run.** Before either agent archives, both run `./verify.sh`.
  A gate the other broke is caught by the instrument, not flagged in a summary.
- **`tasks/session.log` takes one line per agent per session, prefixed with the letter.**
  The `Stop` hook fires per session; two sessions ended on one line record neither.
- **No agent commits.** Git policy is unchanged: one tree, one reviewer, the user.

### Supervisor

The supervisor reads `./status.sh` once and knows everything the tree records. The board
states every active change, who holds it, the blocked chain, the wave, and the next task
per agent. There is no separate dashboard — a second view of the same data is where facts
disagree with themselves.

To pick up an agent's work mid-change: read the change's `tasks.md` for what is done and
what remains, check the `.agent` file for who holds it, and begin. The spec is the source
of truth; the delta spec and the codebase together tell you what was implemented and what
was not. No handoff summary is needed because disk is the only memory.

To intervene: write `Blocked`, `Gates`, or a task state to disk directly. The next agent
reads it cold. The tree enforces correctness; your role is direction, not translation
between sessions.

### Session Budget

**200k tokens is the implementation ceiling for one session.** Past it, a session is paying
compaction tax to re-derive what it already knew, and the next one starts from a summary
instead of from disk.

- **The ceiling is a handoff trigger, not a warning.** On approach: stop implementing, tick
  what is verified, write `Blocked` and `Gates`, append the session line, and end. The
  remaining work is already in `openspec/changes/*/tasks.md` — that is what it is for.
- **Never carry a half-finished change across the ceiling in context.** Carry it on disk.
  A task that cannot be picked up cold by `./status.sh` is a task that was recorded wrong.
- **One change per session where the change is large.** `face` and `store` together were two
  changes and thirty tasks in one context; they belonged in two sessions.
- **Cheap work is not exempt.** Reading a file to re-learn something `tasks/state.md`
  already says is the expensive kind of cheap.
- **Land the change before the ceiling, not at it.** By 150k, stop opening new work and
  spend the remainder landing what is open: a change in `openspec/changes/` with its
  `tasks.md`, the wave row in `tasks/state.md`, `node studio/track.ts`, `./verify.sh`, the
  session line. A session that hits 200k mid-edit hands over a summary; a session that
  lands at 170k hands over a ledger.
- **Scope arriving mid-session goes to disk, not into context.** A new ask during
  implementation becomes a change or a task, and is picked up cold. Absorbing it into the
  running session is how one change became two and thirty tasks — see L7.
- **Capture before building, and never shed an ask.** The moment an ask arrives it enters
  the queue — a change, or a task appended to the active one — in the same session, before
  any implementation. A one-line stub is a valid capture; an unwritten intention is not.
  Sequencing several asks is the agent's call; dropping one is not. Running out of budget is
  normal, losing the ask is the defect.
- **Report against the ask, not against the work.** A session closes by listing each thing
  the user asked for as done or not done, in their words. A summary that narrates only what
  was finished hides the gap it exists to surface.

### Records

Each file answers exactly one question and has exactly one writer. A fact recorded twice is a fact that will disagree with itself.

| File | Question | Written by |
|---|---|---|
| `DOCS/BREAKTERAPY.mdx` | what this is, and what is settled | user direction |
| `DOCS/FACTORY.md` | how the law is executed, and how to check it was | whoever changes the mechanism |
| `DOCS/DECISIONS.md` | what was decided, what is still open | Claude proposes, user promotes |
| `DOCS/READINGS.md` | what a source proved | Scholar |
| `DOCS/RELEASE.md` | what is due, and when | the calendar |
| `openspec/` | what is required, and what is left | Teacher writes, Student ticks |
| `tasks/state.md` | where the work stands | `studio/track.ts`, except its judgment cells |
| `tasks/state.json` | the same board, for a program to read | `studio/track.ts --write` |
| `tasks/todo.md` | the current wave, in order | Student |
| `tasks/session.log` | what each session changed | one appended line per agent per session |
| `tasks/lessons.md` | what a correction taught | after any correction |

`tasks/state.json` is one writer's second rendering, never a second source: `dispatcher.sh` reads only the JSON, and a fact that reaches neither file was not recorded.

`tasks/state.md` holds two cells no derivation can write: `Blocked` names what waits and on what, `Gates` names what each gate proved and what it did not. Both are authored judgment — the `records` gate only refuses a `Blocked` cell it cannot parse.

"If it's not said, it's assumed" — every assumption lives in a spec or in this file, or it does not exist.
