# State

Disk is the only memory. Every session reads this first and writes it last.

| | |
|---|---|
| Wave | 2 of 4 — `drop` complete, `commerce` and `render` seams gated, `face` scale gated |
| Change | `face` 7/20 — the scale refuses raw values; no surface exists to measure |
| Task | none |
| Blocked | `face` 1.2 3.x 4.x 5.x on the parked wordmark and a served surface · `renderr` 3.x 4.x 5.x on Blender and a CLO mesh · `commerce` 2.x on D5 and a dev store · 4.1 4.2 4.4 5.2 on `store` |
| Window | 2026-09-15 opens · 2026-09-29 closes — see DOCS/RELEASE.md |
| Ship-by | refused — Q3 open, no maker, no lead time |
| Recorded | 2026-07-29 |

## Waves

One change per subsystem, each with exactly one spec. `[x]` means verified-and-wired, never merely written.

| Wave | Change | What it is | Tasks | Depends on |
|---|---|---|---|---|
| 1 | `drop` | the closed type every projection reads | 22/22 | — |
| 1 | `face` | typed scale, lattice, regions, rank, refusals | 7/20 | Parked wordmark |
| 2 | `render` | job resolution, Blender boundary, deterministic frames | 6/16 | drop |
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

| `render` | fails by design 2026-07-29 — job flat and free of drop vocabulary, boundary held, then exit 1 naming `blender absent`; dirty fixtures (job field renamed onto drop vocabulary · script reading `drops/` · scan with the project rule dropped) each rejected. Unregistered: a gate that cannot pass for the right reason is not a gate |

| `face` | passed 2026-07-29 — 3 dirty refused, rule set matches the source, 0 surfaces to scan; dirty fixtures (drifted rule set · lattice pattern neutered · off-lattice fixture moved on-lattice · hierarchy inverted) each rejected. Appearance unproven, and unprovable here |

Wave 3–4 gates are unwritten, because nothing they would measure exists yet.

## Spec ambiguity — commerce-adapter

"Pre-order obligations are drop data" requires the withdrawal right and capture timing
to *derive from the drop*, but neither is a field on the closed `Drop` type and both are
identical across drops. Implemented as house terms under D19. Resolving it means either
adding a `terms` field to `Drop` or amending the requirement to name house terms.

## Held open — render-pipeline

- **Task 5.1 not done as written.** It says register the render gate in `studio/verify_studio.sh`. Doing that would collapse two gates into one summary line and turn the drop gate red for a Blender absence that has nothing to do with the schema. The gate lives at `studio/verify_render.sh` and is named in the `verify.sh` tail instead. Registering it is the last render task, not the first.
- **The UV assumption is unverified.** `resolveJob` converts the artwork placement from millimetres to UV by dividing by the garment's printable area, which assumes the CLO export maps that area onto the whole UV square. No real mesh exists to check it against; a mismatch shifts the decal and only golden frames would catch it.
- **D20 is a creative surface with nothing to review.** Two cameras and one material per colourway are declared numbers that compose every product image. They cannot be judged until a frame exists.

## Held open — face-system

- **Task 1.2 deferred to §5, not skipped.** Declaring the wordmark and the type family
  as entries resolved from disk is only load-bearing where a gate consumes the absence,
  which is 5.1. Written now it would be a declaration nothing reads.
- **The gate scans zero surfaces.** It is proven entirely by its dirty fixtures. It
  refuses raw values; it does not yet witness a surface obeying the scale.
- **D21 is a creative surface with nothing to review.** The editorial ranks and the tone
  ramp compose every editorial page, and no type family exists to set them against.

## Next

1. **User** — promote or veto D3–D21. Nineteen decisions stand `proposed`; specs were written against them. Due 2026-08-03.
2. **User** — Parked: the drawn wordmark and the type family. They block the rest of `face`, `face` blocks `store`, `store` blocks the window. Due 2026-08-17; one day late is one day of release.
3. **User** — Q3, the named maker. The ship date is uncomputable until it closes.
4. **User** — install Blender and export one CLO mesh into `garments/boxytee/`. Ten render tasks wait on it, and nothing else in the tree can produce a frame.
