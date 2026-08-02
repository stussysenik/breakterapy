# The Factory

How Breakterapy is built. Read this to operate the system, audit it, or pick it up cold.

`CLAUDE.md` is the law — what must be true. This file is the mechanism — how the law
is executed and how to verify it was. Where the two disagree, `CLAUDE.md` wins and this
file is the bug.

## The one-paragraph version

Breakterapy is built by a loop of three roles working from disk, not from memory. A
**teacher** turns evidence into one spec. A **student** implements exactly one approved
spec. The **user** holds every creative and one-way-door decision and is the only one
who promotes a decision to `agreed`. Each pass writes its result to disk before it ends,
so the next pass — human or agent, hours or weeks later — resumes from files alone.
Nothing important lives in a conversation.

## The records

Six files carry the whole story. Each answers a different question, and they interlock —
that interlock is the provenance system.

| Record | Answers | Written by |
|---|---|---|
| `DOCS/BREAKTERAPY.mdx` | What this is, and what is settled | user direction |
| `DOCS/DECISIONS.md` | What was decided, what is still open | Claude proposes, user promotes |
| `DOCS/READINGS.md` | What a source proved | Scholar |
| `openspec/changes/*/` | What exactly gets built | Teacher |
| `tasks/state.json` | Where the build stands right now | `studio/track.ts --write` |
| `tasks/session.log` | What changed in each session | every pass |

Plus git: one commit per completed change, and the diff is the proof.

### The trace

Any line of code answers "why do you exist?" by walking backwards:

```
line of code
  → the task in openspec/changes/<change>/tasks.md that required it
  → the requirement in that change's spec/
  → the proposal that framed it
  → the DECISIONS.md entry the proposal cites
  → the READINGS.md entry that decision rests on
  → the source itself
```

And forwards, from any commit:

```
git show <sha> -- tasks/session.log     → the one-line narrative of that commit
git log -S"<phrase>" -- tasks/session.log → the commit that phrase describes
```

Every commit boundary (change completed, gate passed) corresponds to a `session.log`
line. That is what makes the mapping bidirectional and total: narrative → diff and
diff → narrative, with no index to maintain and nothing that can drift out of sync.

**A claim with no reachable source is a defect**, not a style problem. `READINGS.md`
entries carry an explicit caveat line when the source was not actually consumed. An
honest gap is a record; a confident gap is a lie.

## The roles

Never mixed in one session. Mixing them is how specs acquire implementation bias and
implementations acquire scope.

**Scholar** — reads reference tools and sources, writes `READINGS.md` entries: source,
mechanism-level takeaway, spec-impact line. No opinions without a source. No spec text.
Dispatched whenever a spec would otherwise rest on confident vibes.

**Teacher** — brainstorm → converge → write ONE spec. Zero implementation code. Every
non-obvious claim cites a `READINGS.md` entry. Output is a change under
`openspec/changes/`: proposal, spec deltas, tasks.

**Student** — implements exactly one approved spec. If the spec is ambiguous, stop and
flag it. Never improvise around a spec — ambiguity is a bug in the spec, fixed there.

**User** — holds product shape, garment look and feel, drop art, pricing, brand, legal,
and every one-way door. Promotes decisions to `agreed`. Runs the live visual review.

## The loop

### Attended session

```
./status.sh              → the full horizon
tasks/dispatcher.sh a    → what's next for agent a
```

`CLAUDE.md` applies in full, including *Claude never commits or stages files*. Each
session picks the first unblocked task from `tasks/state.json.next`, implements it, runs
the relevant gate, and records the result. Session end writes one line to `session.log`.

### Parallel sessions

An agent is a letter. It writes that letter to `openspec/changes/<change>/.agent` before
its first edit, and the dispatcher hands work to the holder alone — everything else prints
under `HELD`. With no letter the board prints whole, which is the single-agent case.

```sh
printf 'a\n' > openspec/changes/render/.agent   # claim
tasks/dispatcher.sh a                           # what's next for a
tasks/dispatcher.sh b                           # render now reads HELD
```

### Reading the result

```sh
tasks/dispatcher.sh <letter>   # what's next
status.sh                      # the full horizon
```

## Derivation

`studio/track.ts` is the derivation engine. It reads every `openspec/changes/*/tasks.md`,
computes task counts, detects drift, and writes:

- `tasks/state.md` — human-readable board (derived cells: task counts, totals)
- `tasks/state.json` — machine-readable state (wave, change, task, gates, blocked, next)

`status.sh` renders both into the board. The `records` gate in `verify.sh` asserts the
derivation is current and the `Blocked` cell parses.

**A tick lands in the same commit as the work it claims** — D41. Derivation refuses a
count that disagrees with its source; nothing refuses a tick that disagrees with the
code, and a correctly derived count over a false tick is the worse failure because the
board reads green. Ticking is not a separate act performed afterwards.

## Gates

A gate is a script that exits non-zero, not a sentence that says "done". `verify.sh`
runs the cumulative suite; each subsystem carries its own. Results are recorded in
`tasks/state.json.gates` with the number that proved them.

Two rules that keep gates honest:

- **A gate that only passes because a sentence exists is a defective gate.** Fix the
  gate before the surface.
- **Gates print what they did *not* prove.** A green gate with an unproven claim beside
  it is worth more than a green gate that implies more than it tested.

### The queue and the sittings

`state.json` carries two lists and they are not the same kind of thing — D32.

- **`next`** is the work queue: only units an agent can actually close. A session reads
  it, takes one, and ends. It is never a place to leave a question.
- **Parked** is what is open to the user, filed by **sitting** — the one occasion that
  can close it: `DEVICE`, `REVIEW`, `DECIDE`, `MAKER`, `DRAW`. `status.sh` groups them
  so the user sits down once and clears a column rather than context-switching per
  change. The registry is closed; a sixth sitting is added by decision, like a script
  name. A user item found in `next` prints `MISFILED` — the defect is named on the board
  rather than left to be read as work.

A verdict is written once, with the date the shell produced, and re-read by the next
session. Re-deriving a settled verdict is how a queue turns into a stream of questions.

**What was NOT proven is the deliverable.** A gate report is not a summary of what
passed; it is the list of what was not tested, not measured, not reviewed. A green gate
with an honest unproven list is worth more than a green gate that implies completeness.

**No visual gate is ever self-certified.** The face, the storefront and the garment are
judged by the user looking at them. An agent may build the surface, serve it, and stop —
never assert that it looks right.

## Where the other roles attach

The factory is engineering-complete and deliberately empty elsewhere. Each role below
has a home and a trigger; none has speculative content.

| Role | Home | Unlocked when |
|---|---|---|
| Designer / art direction | `garments/`, `drops/`, `art/` | now |
| Maker / production | `garments/`, `drops/`, `openspec/changes/techpack/` | first maker named (Q3) |
| Growth / GTM | `DOCS/` | first pre-order |

The engineering roles are not listed separately because the three factory roles already
cover them: scholar is research, teacher is design and architecture, student is
implementation, and the gates are the review.

## Standing bars

- **Breaking first, house-ready.** The activity is the therapy, and it is a field from
  the first commit. Nothing is built for breaking alone; surf, climb and skate join
  without a rewrite.
- **"It's early" is not a defense.** The bar applies to what exists today. A surface
  that would embarrass the house beside its target class is not excused by the date.
- **A page is read, not scrolled.** The type carries the proposition; the image
  confirms it. A page that stops reading when the images fail has already failed.
- **Two faces — chrome is dense editorial is lettering.** Held beside Aimé Leon Dore,
  Our Legacy, or SSENSE, a screenshot that reads as a Shopify theme has failed.
- **One lattice, every space accounted for.** There is no incidental whitespace — a
  space is a declared value on the typed scale or it is a defect.
- **Surgical minimalism.** Every line justified or absent. No placeholders, no
  "temporary" code, no steps beyond what the outcome strictly requires.
- **Determinism.** Same drop bytes, same render hash. Golden files, never eyeballs.

## Failure modes this system is built against

| Failure | The mechanism that prevents it |
|---|---|
| Work lost when a session ends or compacts | Every session resumes from disk alone |
| A decision quietly reversed | `DECISIONS.md` status + binding veto, user-only promotion |
| A confident claim with no source | `READINGS.md` citation requirement + explicit caveat lines |
| A spec that only its author can implement | Specs must be self-contained; ambiguity is a spec bug |
| A green board that doesn't match reality | `track.ts --check` reads the same state every session; `status.sh` renders it |
| An agent asserting the face looks right | No visual gate is self-certifiable |
| Task counts drifting between specs and board | `track.ts --write` derives counts, the `records` gate refuses drift |
| A correctly derived count sitting over a false tick | A tick lands in the commit that lands the work (D41) |
| A queue that grows into a stream of questions | `next` holds only agent-workable units; `MISFILED` names the leak |
| The same verdict re-derived every session | Verdicts written to disk with a date and re-read, never recomputed |
| Chrome that moves under the cursor as values arrive | Space is conserved (D40) — geometry from the slot, gated by box dump |
| A storefront that only reads once the imagery lands | A page is read, not scrolled (D39) — type carries the proposition |
