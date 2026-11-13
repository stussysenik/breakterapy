# OpenSpec

The spec-driven workflow. Read this whenever the work mentions a proposal, a
change, a spec, or a plan — and before any of these is created or applied.

`CLAUDE.md` is the law. `DOCS/FACTORY.md` is the mechanism that executes it. This
file is the **workflow** — how a change is proposed, specified, implemented, gated
and archived, and the exact format each artifact takes. Where either of the other
two disagree with this file, they win and this file is the disk to bring in line.

Disk is the only memory. Every pass — human or agent, hours or weeks apart —
resumes from these files alone. Nothing important lives in a conversation.

## Roles (never mixed in one session)

- **Scholar** — reads sources, writes `DOCS/READINGS.md`. No spec text, no opinion
  without a source.
- **Teacher** — brainstorms, converges, writes **one** change: proposal, spec
  deltas, tasks. Zero implementation code. Every non-obvious claim cites a
  `READINGS.md` entry.
- **Student** — implements exactly **one** approved change, task by task. If the
  spec is ambiguous, stop and flag it; never improvise around it.
- **User** — holds product shape, garment look-and-feel, drop art, pricing, brand,
  legal, every one-way door. The only one who promotes a decision to `agreed`.
  Runs the live visual review. No automated run marks a visual gate passed.

## The trace

A claim with no reachable source is a defect. Any line of code answers "why do you
exist?" by walking backwards:

```
line of code
  → the task in openspec/changes/<change>/tasks.md that required it
  → the requirement in that change's specs/<capability>/spec.md
  → the proposal.md that framed it
  → the DECISIONS.md entry the proposal cites
  → the READINGS.md entry that decision rests on
  → the source itself
```

## The loop

1. **Propose** a change under `openspec/changes/<change>/` (format below).
2. **Decide** — the change rests on `DOCS/DECISIONS.md` entries; the user promotes
   each to `agreed` before or as implementation begins. A *standing approval* is a
   change the board (`DOCS/BREAKTERAPY.md`, the wave table) already implies — open,
   spec, implement, gate; the user vetoes after, reading a working thing. A
   creative outcome (look-and-feel, garment, art, price) is never a standing
   approval — it gates on the user's eyes first.
3. **Implement** the change's tasks in order, each task naming the file it edits,
   the symbol it exports, and the literal values it uses.
4. **Gate** — every task group that needs proof has a gate. A gate is a script
   that exits non-zero, not a sentence that says "done". Gates ship a dirty
   fixture they must refuse. A gate that has never failed has never been tested.
5. **Sync** — `node studio/track.ts` derives task counts into `tasks/state.md` /
   `tasks/state.json`. Never hand-type a count.
6. **Archive** — when every task is `[x]`, `studio/track.ts --archive` (or
   `openspec archive <change> -y`) moves the change under
   `openspec/changes/archive/<date>-<change>/` and folds its spec deltas into the
   living specs under `openspec/specs/<capability>/spec.md`.

## Change structure

```
openspec/changes/<change>/
  .openspec.yaml        # schema: spec-driven · created: YYYY-MM-DD
  proposal.md           # Why / What Changes / Capabilities / Impact / Open
  specs/                # spec deltas, one dir per capability
    <capability>/
      spec.md           # ADDED or MODIFIED Requirements + Scenarios
  tasks.md              # implementable-cold task list, grouped
  .agent                # (optional) the letter of the agent that holds this change
```

`.openspec.yaml` is two fields: `schema: spec-driven` and `created: YYYY-MM-DD`.

### proposal.md

A proposal has these sections, in this order. Each is a heading.

- **`## Why`** — the problem and the cost of the status quo. Cite `DECISIONS.md`
  and `READINGS.md` entries by id for every non-obvious claim. No implementation.
- **`## What Changes`** — the bullet list of what is added, modified, or removed.
  Each bullet names the subsystem and the concrete difference, not a feeling.
- **`## Capabilities`** — `### New Capabilities` and `### Modified Capabilities`.
  Each capability is a short slug (`print-mockup`, `canvas-engine`) followed by a
  one-line description. A change that adds nothing and modifies nothing is
  mis-scoped.
- **`## Impact`** — files created, dependencies added, specs amended, assets
  added, Money Law implications. The list a future reader uses to learn what
  moved.
- **`## Open`** — genuine forks the proposal does not resolve, each named. A
  proposal that hides its open questions in the implementation is shipping
  ambiguity to the student.

Some changes also carry `## Decisions`, `## Risks / Trade-offs`, and
`## Migration Plan` — use them when the change has decision points, named
risks with mitigations, or a multi-step rollout. The `canvas` proposal is the
reference for the full shape.

### specs/\<capability\>/spec.md

A spec delta is **added** or **modified** capabilities, never prose about the
system. Format (the `drop-schema` and `canvas` specs are the references):

```
# <capability> Specification   ← only in the living spec under openspec/specs/
## ADDED Requirements         ← or ## MODIFIED Requirements

### Requirement: <name>

The system SHALL <behaviour>. The system SHALL NOT <refusal>.

#### Scenario: <name>
- **WHEN** <condition>
- **THEN** <observable outcome>
```

Rules:
- **One capability per directory**, one `spec.md` per capability. The directory
  name is the capability slug.
- Each requirement has a **name** (`Requirement: …`) and at least one
  **Scenario**. A scenario is the `WHEN` / `THEN` pair that makes the requirement
  testable. A requirement with no scenario is a wish, not a spec.
- Language is `SHALL` / `SHALL NOT` for the behaviour, **`WHEN` / `THEN`** for
  the scenario, bolded and capitalized exactly as shown. No "should", no "may",
  no "the user clicks a button and feels delighted".
- A scenario names the **observable outcome**, not the mechanism. "The gate fails,
  naming the file and the literal" — not "the function throws an Error".
- **Dirty fixtures**: a refusal requirement names the fixture that triggers it
  (see `drop-schema` Requirement: Every refusal ships a dirty fixture). A gate
  that asserts a refusal without a fixture is unproven.

Living specs sit under `openspec/specs/<capability>/spec.md` and carry a
`## Purpose` line plus the full requirement set. A change's `specs/` holds only
the **delta**; `openspec archive` merges it into the living spec. A freshly
archived capability's `Purpose` reads `TBD - created by archiving change <change>.
Update Purpose after archive.` — update it on the next pass that touches that
capability.

### tasks.md

A task list that is **implementable cold** — a model that never saw the
originating conversation implements it from the spec and this file alone.

```
# <change> — tasks

<one-line scope statement. The load-bearing boundary, if there is one.>

## 0. Read before starting
- <the files and decision ids the implementer must read first, with why>

## <group>. <name>
- [ ] <n>.<n> <verb> <target> — <one line of constraint / citation>
```

Rules:
- **One change, one `tasks.md`**, grouped. Groups are numbered (0 = read first,
  then 1, 2, …). The last group is Gates.
- Every task names the **file it edits**, the **symbol it exports**, and the
  **literal values** it uses. Where a value is a decision, the decision id is
  given — do not choose a different one.
- A task is a checkbox (`- [ ]`) and is ticked to `[x]` when its gate passes.
  A task with no verifiable end is a task written wrong.
- **Group 0 is "Read before starting"** — the files, decision ids, and prior
  specs the implementer must read before the first edit. This is the orientation
  budget; it is the cheapest waste to spend.
- **The Gates group** creates the `verify_*.sh` (or amends the subsystem's
  verify), proves each shot, proves each shot **by weakening** (drop the check,
  confirm the fault is caught, restore), and records the result in
  `tasks/state.md` `Gates` — stating what it proved and what it did not. The
  final task is `node studio/track.ts` — never hand-type a count.
- The `canvas` and `print` tasks are the references for format and density.

## Decisions and gates

- A change rests on `DECISIONS.md` entries. A decision is `proposed` until the
  user promotes it to `agreed`; `contested` reverts dependent text the same
  turn. Only the user promotes.
- A gate is a script that exits non-zero. `verify.sh` runs the cumulative suite;
  each subsystem carries its own (`verify_studio.sh`, `verify_store.sh`, …).
  A new gate is registered under its own name in the subsystem verify — a new
  name is a deliberate addition, and the registry is the review.
- **A gate that only passes because a sentence exists is a defective gate.** Fix
  the gate before the surface.
- **Gates print what they did *not* prove.** A green gate with an unproven claim
  beside it is worth more than a green gate that implies more than it tested.
- **No visual gate is self-certified.** Build the surface, serve it, hand over
  the URL, stop. The user judges look-and-feel.

## Standing bars (reminders the workflow enforces)

- **Displayed means ready.** A visible control acts, a visible value is true, a
  visible region operates. No mock state, no dead control.
- **No raw values.** Every size, space, colour and radius resolves through the
  typed scale. Off-lattice and off-scale values are refused by `lint.sh`.
- **Determinism.** Same input bytes, same output hash. Golden files, never
  eyeballs. Every gate ships a dirty fixture it must refuse.
- **One derivation, many renderings.** A number the tree already records is never
  re-typed. Price lives in the drop; the PDP, catalog and tech pack read it.
- **Surgical minimalism.** No placeholders, no "temporary" code, no step beyond
  what the outcome strictly requires.

## Command reference

```
openspec list                                   # list changes
openspec list --specs                           # list living specs
openspec validate <change>                      # validate a change
openspec show <change>                          # show a change
openspec status <change>                        # artifact completion status
openspec archive <change> -y                    # archive a completed change
node studio/track.ts                            # derive task counts
node studio/track.ts --archive                  # archive every complete change
./verify.sh                                     # run the cumulative gate suite
./status.sh                                     # the full horizon
tasks/dispatcher.sh <letter>                    # next task for an agent
```

A change is archived only when every task is `[x]` and `./verify.sh` is green.
Archiving folds the spec deltas into `openspec/specs/` and moves the change under
`openspec/changes/archive/<date>-<change>/`. Archived changes stay on the board;
completed work is still recorded work.
