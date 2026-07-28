# State

Disk is the only memory. Every session reads this first and writes it last.

| | |
|---|---|
| Wave | 2 of 4 — `drop` complete, `commerce` seam gated, `face` blocked |
| Change | `commerce` 10/17 — the seven open tasks need a surface or a store |
| Task | none |
| Blocked | `commerce` 2.x on D5 and a dev store · 4.1 4.2 4.4 5.2 on `store` |
| Window | 2026-09-15 opens · 2026-09-29 closes — see DOCS/RELEASE.md |
| Ship-by | refused — Q3 open, no maker, no lead time |
| Recorded | 2026-07-29 |

## Waves

One change per subsystem, each with exactly one spec. `[x]` means verified-and-wired, never merely written.

| Wave | Change | What it is | Tasks | Depends on |
|---|---|---|---|---|
| 1 | `drop` | the closed type every projection reads | 22/22 | — |
| 1 | `face` | typed scale, lattice, regions, rank, refusals | 0/20 | Parked wordmark |
| 2 | `render` | job resolution, Blender boundary, deterministic frames | 0/16 | drop |
| 2 | `commerce` | vendor boundary, one-way catalog, checkout handoff | 10/17 | drop |
| 3 | `store` | four surfaces, garment viewer, PWA, deploy | 0/17 | face, drop, commerce, render |
| 3 | `studio` | command registry, MCP and CLI, publication refusal | 0/16 | drop, render, commerce |
| 4 | `techpack` | order-derived quantities, minimum refusal, determinism | 0/12 | drop, commerce |
| 4 | `agentic` | structured data and feed, parity with the surface | 0/9 | drop, store |

129 tasks total.

## Gates

| Gate | Result |
|---|---|
| `layout` | passed 2026-07-29 — 9 named files present; dirty fixture (removed `status.sh`) rejected |
| `ledger` | passed 2026-07-29 — 17 decisions, every status legal; dirty fixture (status `locked`) rejected |
| `registry` | passed 2026-07-29 — root scripts on registry; dirty fixture (`serve.sh` at root) rejected |
| `openspec` | passed 2026-07-29 — 8 changes valid `--strict` |
| `drop` | passed 2026-07-29 — 1 clean parses, 13 dirty refused at their named path, types closed; dirty fixture (lead-time check removed) rejected |

| `commerce` | passed 2026-07-29 — 3 dirty refused, one-way projection, seam swapped; dirty fixtures (adopted vendor price · weakened card pattern · obeyed client quantity) each rejected. Live payment capture unproven |

Wave 3–4 gates are unwritten, because nothing they would measure exists yet.

## Spec ambiguity — commerce-adapter

"Pre-order obligations are drop data" requires the withdrawal right and capture timing
to *derive from the drop*, but neither is a field on the closed `Drop` type and both are
identical across drops. Implemented as house terms under D19. Resolving it means either
adding a `terms` field to `Drop` or amending the requirement to name house terms.

## Next

1. **User** — promote or veto D3–D19. Seventeen decisions stand `proposed`; specs were written against them. Due 2026-08-03.
2. **User** — Parked: the drawn wordmark. It blocks `face`, `face` blocks `store`, `store` blocks the window. Due 2026-08-17; one day late is one day of release.
3. **User** — Q3, the named maker. The ship date is uncomputable until it closes.
4. **Student** — `render`. The last change that depends only on `drop`; it needs Blender and a CLO mesh, neither on disk.
