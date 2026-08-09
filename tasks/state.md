# State

Disk is the only memory. Every session reads this first and writes it last.

| | |
|---|---|
| Wave | 5 of 5 — `drop` `face` `store` `agentic` `techpack` `blank` `season` complete, `studio` `commerce` and `render` seams gated on inputs nothing here can author |
| Change | `pages` 31/31 closed 2026-08-02 — the vetoed one-pager retired in the same turn, six surfaces served and gated; `print` 39/48 is the only other change an agent can advance without an input from outside the tree; `studio` 15/16 and `render` 11/20 wait on a garment mesh, `commerce` 17/17 closed 2026-08-09 — the Stripe implementation (2.1-2.3) landed behind the seam |
| Task | `pages` 1.1–6.7 closed 2026-08-02: the veto is recorded in the proposal and delta spec, `SURFACES` is six and the landing holds loading, mark and the held card, `NAV` is declared once and the rail reads the pathname against it, the gate serves six surfaces with the cart seeded as a point of sale, the budgets were re-measured with a named delta per surface, and the nav check ships four weakenings; next is `print` 7.1 the blank spec |
| Blocked | `render` 3.x 4.x 5.x and `studio` 2.3 on a CLO mesh alone — **Blender is installed** at `/Applications/Blender.app` and has rendered, so the Blender half of this blocker is closed as of 2026-07-31; what no code here can author is `garments/*/model.glb` · `commerce` 2.x CLOSED 2026-08-09 (D5 agreed, Stripe implementation landed, live capture unproven) · `face` and `store` block on nothing as of 2026-07-31 — both pass on a provisional `art/wordmark.svg`, and the drawn mark is a DRAW sitting the user owns, never a gate · the placement state of the garment region is unreachable on a page until `model.glb` is an artifact a garment may lack, which is a `drop-schema` amendment — it is measured as a weakened shot meanwhile |
| Window | 2026-09-15 opens · 2026-09-29 closes — see DOCS/RELEASE.md |
| Ship-by | refused — Q3 open, no maker, no lead time |
| Recorded | 2026-08-02 |

## Waves

One change per subsystem, each with exactly one spec. `[x]` means verified-and-wired, never merely written.

| Wave | Change | What it is | Tasks | Depends on |
|---|---|---|---|---|
| 1 | `drop` | the closed type every projection reads | 22/22 | — |
| 1 | `face` | typed scale, lattice, regions, rank, refusals | 20/20 | Parked wordmark |
| 2 | `render` | job resolution, Blender boundary, deterministic frames | 9/16 | drop |
| 2 | `commerce` | vendor boundary, one-way catalog, checkout handoff | 17/17 | drop |
| 3 | `store` | four surfaces, garment viewer, PWA, deploy | 17/17 | face, drop, commerce, render |
| 3 | `studio` | command registry, MCP and CLI, publication refusal | 15/16 | drop, render, commerce |
| 4 | `techpack` | order-derived quantities, minimum refusal, determinism | 12/12 | drop, commerce |
| 4 | `agentic` | structured data and feed, parity with the surface | 9/9 | drop, store |
| 5 | `season` | season index, declared fold, interpolated scroll, two garment states | 20/20 | store, face |
| 5 | `blank` | garment make discriminant, per-silhouette fit, hoodie tee and pant representable | 21/21 | drop, techpack, store |
| 6 | `print` | blank garment imaging, composite route, print resolution | 39/48 | drop, blank |
| 6 | `pages` | sections become pages: six surfaces, rail navigation, native motion | 31/31 | store, face |

249 tasks total.

## Gates

| Gate | Result |
|---|---|
| `layout` | passed 2026-07-29 — 16 named files present; dirty fixture (removed `status.sh`) rejected |
| `ledger` | passed 2026-07-29 — 25 decisions, every status legal; dirty fixture (status `locked`) rejected |
| `registry` | passed 2026-07-29 — root scripts on registry; dirty fixture (`serve.sh` at root) rejected |
| `openspec` | passed 2026-07-29 — 3 changes valid `--strict`, 5 archived |
| `records` | passed 2026-07-29 — 115/129 tasks derived from the specs, `Blocked` parses; dirty fixtures (drifted count · unparseable `Blocked` cell · change missing from the wave table) each rejected |
| `drop` | passed 2026-07-30 — 3 clean parse, 16 dirty refused at their named path, types closed. A garment now declares how it is made, because D9 prints act one on a blank and the schema had required `pattern.dxf` of every garment — act two was the only act that parsed. `pattern` owes the export; `blank` owes a supplier and a SKU and owes no export; `fit` is discriminated by silhouette, so `cargo` carries waist, inseam and rise and a pant with a sleeve stops being expressible. The compile-time half is three `@ts-expect-error` lines: `garment.pattern`, `garment.blank` and a bare fit row each fail to typecheck unnarrowed, so a projection is corrected by the build rather than by review. Three weakenings each named their fault — the `conflict` check removed returned `fixtures do not hold`, its dirty fixture deleted returned `rules with no dirty fixture: conflict`, and the earlier lead-time removal still fires. A drop id now carries its season, because the index had to group by one and the id and the window already stated it twice: the id format is `season.ts`'s single pattern, built from the code set, and a new `season` refusal fires when the two disagree — `aw26-catharsis names season 2026, opening in 2026 or 2027; window opens 2028-09-15`. The century comes from the window, so two digits never have to mean a century, and an autumn season may open in the following year because it carries into one. Two fixtures were added for it: an id with no stamp is refused `format`, a stamp the window contradicts is refused `season`. No garment is authored: `garments/` is empty, so every measurement here is fixture geometry. Re-passed 2026-07-31 after `print` 1.7 — the weakening that restores the unconditional `model.glb` check took six shots red but left *a blank resolves with no pattern export* green, because `hoodie` declared `make: 'blank'` and still carried an 84-byte stub mesh 1.5 had missed, as did `strayblank`. Both deleted; the weakening then takes the blank shot too, seven red, and reverted the gate reads `3 clean parse, 16 dirty refused, types closed` with `strayblank` still refused by `conflict` for its `pattern.dxf`. A red count is not a proof — see L19 |

| `studio` | passed 2026-07-29 — 6 commands on both surfaces, 3 dirty refused, publication gated. Parity is measured by calling `drop.gate` through the CLI and through `tools/call` and comparing the lines, so two surfaces cannot agree on a schema while differing in effect. Publication is proven both ways: a tree with every frame present publishes and writes `bin/publish/`, then one colourway's frames are removed and the same tree refuses, naming `unrendered: ink-…` and writing nothing. Three weakenings each named their fault — a `force` argument on `drop.publish` returned `breach: bypass`, a command dropped from the MCP surface returned `the MCP surface publishes a different command set` at 5, and a frames gate that reported `passed` on faults returned `publication proceeded with a colourway unrendered`. No frame has ever been produced, so `drop.render` is unproven past job resolution |

| `techpack` | passed 2026-07-29 — `41 units across 4 sizes, 10 fields traced, bundle 2bc669b67515, 3 dirty refused, resend byte-identical`. Provenance is measured against hand-authored bundles rather than composed ones, because a bundle agrees with the composer that produced it by construction. Quantities are checked by their summands: every order a size names is read back out of the record and its state asserted, so a run that counted an unpaid reservation is caught at the selection rather than by recomputing the sum, and a cleared order left out is caught too. Three weakenings each named their fault — dropping the `cleared` filter returned `quantities count cleared orders and nothing else` and `a composed bundle traces every field to its source`, dropping the minimum returned `a run below the minimum refuses, reporting the shortfall per size`, and a provenance check comparing nothing returned `a hand-authored value names a source that holds something else`. A blank garment states the supplier and SKU sourced from `garment.blank` and states no pattern path at all, and it traces clean — proven by the single changed input, the same drop and orders and quote against a `blank` garment. A fourth weakening named its fault: the blank naming `garment.pattern` as its source returned `expected 'garment.blank'` at the source-path assertion. No order has ever cleared and no maker is named, so this is fixture terms against a fixture record |

| `commerce` | passed 2026-07-29 — 4 dirty refused, one-way projection, obligations stated, seam swapped; dirty fixtures (adopted vendor price · weakened card pattern · obeyed client quantity · a surface naming an implementation) each rejected, and three weakened shots (ship-by stripped · ship-by drifted off the drop · withdrawal right absent) each refused by surface and duty. Live payment capture unproven |

| `render` | fails by design 2026-07-29 — job flat and free of drop vocabulary, boundary held, then exit 1 naming `blender absent`; dirty fixtures (job field renamed onto drop vocabulary · script reading `drops/` · scan with the project rule dropped) each rejected. Unregistered: a gate that cannot pass for the right reason is not a gate |

| `face` | fails by design 2026-07-29 — refusals hold and 4 surfaces measure clean at 5 widths across the fluid range, then exit 1 naming `wordmark absent at art/wordmark.svg` — one absence, where there were three. Archivo Variable and IBM Plex Mono are on disk under D27, served by `/api/face/[cut]`, and weight and width now travel with a rank rather than beside it; both files match the byte counts D27 records, 90096B and 10060B, which is how a wrong cut was caught — the first Plex fetched was weight 400 at 10052B. `art/loading.avif` is delivered under D26 and D28 at 37096B, close to the 35420B the budget had reserved for it. Three checks were added and each is measured on the served page. `fold`: a section is a top-level block declaring the boundary it opens and closes on, and the check reads the attribute the surface authored against the padding the browser computed — two sources, so a `fold` class that never applied is a fault rather than a flush section — plus the space between sections, which must be zero because the only vertical space at a boundary is the fold each side declares. `scroll`: interpolation is on the editorial surfaces and on no other, derived from whether a surface holds an editorial region rather than from a second list, and `html` or `body` hiding its overflow is refused because a replaced scrollbar takes the keyboard with it. `state`: the garment region declares a mesh state and a placement state, renders exactly one, and the one it renders agrees with what is on disk — forcing `placement` over a real mesh returned `viewer renders the placement state over mesh 3b65b0a0bdf4` at all five widths. Sixteen weakenings (drifted rule set · lattice pattern neutered · off-lattice fixture moved on-lattice · missing region · overlapping regions · region past its parent · text outside every region · zero rows with a sentence · inverted rank · stepped clamp · illegal chrome string · editorial prose · wrong mesh · fold that never applied · interpolation missing from an editorial surface · state forced against disk) each rejected, and neutering the fold lint rule returned `no dirty fixture fires fold` and `section--fold.tsx is refused by nothing`. Appearance unproven, and unprovable here. Passes 2026-07-31 — `3 surfaces measured at 5 widths, 15 shots clean`. Three faults the merge to one page had left standing, each visible only to the served measurement: the catalogue grid rendered outside every region, so its twelve elements read as loose at all five widths and `artifacts` counted zero — declaring a region in `ds/regions.ts` and rendering it in the component are two tasks and both were ticked; the index held the newest drop whose window had **opened**, which no fixture has yet, so `title art story window run price` counted zero at the widest shot while the rest of the tree — `seasons`, `availabilityOf` — already defines open as not-yet-closed; and the section entry keyframe translated 8px, which put `mark` 8.0px below `loading` for as long as its view-timeline range had not started and the fold check read, correctly, as an undeclared boundary. The entry animation is opacity only now, under D40 |

| `store` | fails by design 2026-07-29 — four surfaces, every region behind a drop field, no request-time authoring, `product 310853B/12r` under budget, the drop surface renders 8 regions from cache with the network off, and the served product surface states both pre-order obligations — proven by replacing the date, which returned `product/terms shipBy: no date stated; the drop states 2026-11-15`; then exit 1 naming `manifest carries no icon`, which derives from the parked wordmark. Three dirty trees (a fifth surface · an about page · a surface reading `cookies()`) each rejected. The index ceiling was raised once, deliberately, from 330000B to 430000B: it had been set against a surface carrying no artwork at all — the placement rectangle drawn empty — and the index now serves the loading still and the roll's three plates under D28, so `263161B` to `343657B` is new content and not a regression. The ceiling caught the first attempt: a lossless encode of the same crops measured `2562523B`, 2.2MB over, and AVIF at crf 45 holds all four files to 163905B. The season index is measured here: the groups the served page declares are compared to a grouping derived inside the gate from the id prefix and the window, not to `seasons()` recomputed — L8 — and dropping the group attributes from the index returned `season index serves ""; the roll groups "aw26 open"`. Every request count was re-taken, because the instrument was wrong: measurement ended a fixed 300ms after load, so a late chunk was counted in one run and missed in the next and the product surface reported 14, 17 and 14 requests for the same bytes — the passing runs were the flaky ones. It now measures to network quiet, and the install worker is refused for the weighed shots, because installed it precaches the lookbook and those are the next surfaces' bytes landing on whichever one registered it; the offline step still lets it install and proves it. The product ceiling moved 515000B/15r to 520000B/20r on that corrected measurement, `413642B/16r`. A roll link no longer prefetches: speculative fetching put the drop surface's chunks, the viewer among them, on the index's wire, which is 2.2MB a first visitor spends on a page they have not opened. What no gate measures is print resolution — `art/*.avif` is one file doing both jobs, and at 240mm the current crop is about 134dpi. Passes 2026-07-31 — `3 dirty trees refused, 3 surfaces, one 345161B 18r, product 458274B 17r under budget, obligations product states both, offline 11 regions from cache, agent 4 offers stated, feed fresh, seasons 1 grouped`. The manifest icon it used to exit on is served from the provisional wordmark; the drawn one is still the user's, and nothing here judges it. Passes 2026-08-02 after `pages` — `3 dirty trees refused, 6 surfaces, one 344464B 18r, drop 468029B 27r, seasons 306007B 16r, artifacts 305793B 16r, product 458484B 17r, cart 261772B 15r under budget, obligations product states both, offline 4 regions from cache, agent 4 offers stated, feed fresh, seasons 1 grouped`. The one-pager's five expanded sections are pages now, and the gate serves all six. Two instrument corrections came out of measuring them: the cart had never been weighed on the held branch — the old two-branch list dropped it, so the cart obligation check had never run against a real drop — and the first time it did, it measured a fresh visitor's empty cart, which honestly states no terms and is not the point of sale the obligation law names; the gate now seeds a line through the cart API before weighing it, so the measured surface is the one the law addresses. The nav check (served `data-nav` against `NAV` declared once, `aria-current` on the page the pathname names, none on the landing) ships four weakenings, each naming its own fault. What the gate still does not prove: appearance — the landing card holding the proposition on `display` rank alone is the creative risk and gates on the user's eyes — and any measurement on real data, since `drops/` is still empty and every figure here is fixture geometry |

| `agent` | passed 2026-07-29 inside `store/verify_store.sh` — 20 unit shots, then the served product surface measured: `4 offers stated, feed fresh`. The graph is read back out of the served document and the feed off the served route, so both sides are the bytes a machine receives. Three measured weakenings each named their fault — a rendered price moved off the drop returned `parity price: emitted 89.00 EUR; rendered price €79.00`, the graph removed returned `the product surface serves no structured data`, and a feed built for another date returned `feed line 13 serves "<g:availability>out_of_stock</g:availability>"; the drops state "<g:availability>preorder</g:availability>"`. Two dirty fixtures (a surface authoring its own graph · a basket inside the emission boundary) each rejected. Agent-sourced traffic is unmeasured, and stays so until the storefront is reachable |

## Held open — techpack

- **Task 4.2 not done as written.** It says register the gate in `studio/verify_studio.sh`,
  which is the drop-schema gate and reports as `drop`. Registering there would put two
  subjects behind one summary line and turn the schema gate red for a bundle fault. The gate
  is `studio/verify_pack.sh`, registered in `verify.sh` under its own name — the third time
  this shape has arisen, after `render` and `studio`.
- **Nothing writes `drops/orders.json`.** The record is read by `studio/techpack/order.ts`
  and written by the commerce backend, which is blocked on D5. Both the unit shots and the
  gate run against `studio/tests/fixtures/orders.json`. One cleared order from a real vendor
  moves the tech pack onto real data with no code change.
- **The order record is a file, not a call into the adapter.** `store/` depends on `studio/`;
  a reader here reaching into `store/lib/commerce/` would close that loop. The file mirrors
  `maker.quote` — an outside claim recorded as data the gate validates against.
- **No command produces a bundle.** `pack()` is called by the gate and by nothing else.
  `COMMANDS` is closed by `studio-authoring` and this change declares it modifies no
  capability, so a `drop.pack` verb is a studio-authoring change, not this one.
- **The bundle is written, not sent.** `bin/pack/<drop>/bundle.json` and its `.sha256` are
  the whole effect. Handing them to a maker is a person's, and Q3 names no maker.

## Spec ambiguity — techpack

The requirement says a bundle contains colourway materials and per-size quantities, so a
maker learns the run is bone and ink but never how many of each. `Order` carries no
colourway either, so the split is unrecoverable from the record. Resolving it means a
`colourway` field on `Order` and a per-size-per-colourway quantity — an amendment to the
requirement, not a patch in code.

## Spec ambiguity — commerce-adapter

"Pre-order obligations are drop data" requires the withdrawal right and capture timing
to *derive from the drop*, but neither is a field on the closed `Drop` type and both are
identical across drops. Implemented as house terms under D19. Resolving it means either
adding a `terms` field to `Drop` or amending the requirement to name house terms.

## Held open — commerce-adapter

- **The cart is not measured on a served page.** A served cart is empty until a line is
  added, and adding one means driving the browser, which the working agreement forbids.
  Its obligations are proven as server data and against a weakened shot; the live
  measurement runs on the product surface, where a first visitor already sees both.
- **A declared field that never renders was invisible.** `ds/regions.ts` had the cart's
  `checkout` region backed by `make.shipBy` while `ui/basket.tsx` rendered only a button.
  `unbacked()` proves a declared field exists on the closed type, never that it reaches
  the page, so nothing caught it. Fixed for this region — the general case is unguarded.
- **`Cart.terms` is the backend's.** The ship-by a cart states is the latest across its
  lines, computed by the backend; the client renders it and works out nothing, as with
  the total.

## Held open — studio-authoring

- **The gate is `studio/verify_cmd.sh`, not `verify_studio.sh`.** Task 4.2 names the
  latter, which is the drop-schema gate and reports as `drop` in `verify.sh`. Registering
  authoring there would put two subjects behind one summary line and turn the schema gate
  red for a command fault. The new gate is registered in `verify.sh` under its own name.
- **`drop.render` has produced no frame.** The command resolves a job, writes it, and
  shells out to Blender, which is absent — so it returns `blender absent` and 2.3 stays
  open. Job resolution is proven by `render.test.ts`; nothing beyond it is.
- **`drop.publish` writes bytes, it does not push them.** Publication produces
  `bin/publish/<drop>.json` — the canonical handoff. Sending that to a vendor is the
  commerce backend's, and `commerce` 2.x is blocked on D5.
- **A quote is recorded but never required to be current.** `maker.quote` replaces a
  maker's terms and the quote gate compares them to the drop's make block, so a drop
  cannot state terms no maker gave. Nothing expires a quote, so terms recorded a year ago
  still satisfy the gate.

## Held open — render-pipeline

- **Task 5.1 not done as written.** It says register the render gate in `studio/verify_studio.sh`. Doing that would collapse two gates into one summary line and turn the drop gate red for a Blender absence that has nothing to do with the schema. The gate lives at `studio/verify_render.sh` and is named in the `verify.sh` tail instead. Registering it is the last render task, not the first.
- **The UV assumption is unverified.** `resolveJob` converts the artwork placement from millimetres to UV by dividing by the garment's printable area, which assumes the CLO export maps that area onto the whole UV square. No real mesh exists to check it against; a mismatch shifts the decal and only golden frames would catch it.
- **D20 is a creative surface with nothing to review.** Two cameras and one material per colourway are declared numbers that compose every product image. They cannot be judged until a frame exists.

## Held open — face-system

- **The parked pair is down to the wordmark.** The type family was promoted out of Parked
  under D27 and installed; what remains absent is `art/wordmark.svg`, which the store gate
  names through the manifest icon, and `art/loading.avif`, which the face gate names
  directly. Nothing stands in for either: the mark region renders empty. The family's
  boundary is unchanged — deleting `store/face/face.woff2` returns the surface to the
  browser's default face and puts the gate back to naming it.
- **The type ceilings were measured against pages with no type.** Both budgets were
  recorded while the family was parked, so they described a page that could not ship.
  Installing 100156B of woff2 moved index 163083B → 263916B and product 310231B → 411588B,
  and the ceilings were re-set from those figures. The delta is explained to the byte, which
  is the only reason raising them is a measurement rather than an excuse.
- **D21 now composes four real surfaces.** The editorial ranks and the tone ramp are on
  screen and reviewable; there is still no type family to set them against.

## Held open — storefront

- **The roll is a fixture.** `drops/` and `garments/` are empty: a price is Parked and no CLO
  export exists. `store/serve.sh` and both measured gates fall back to
  `studio/tests/fixtures/` and print that they did. One approved drop file moves the
  storefront onto real data with no code change.
- **The art region renders its placement, not a stand-in.** With no artwork on disk the drop
  surface still draws the printable area at its true ratio and the placement rectangle
  inside it, both derived from `art.place` and the garment spec.
- **`garment.fit` was added to the garment spec.** The product surface must present fit
  against declared body measurements and no field held them — flat chest, length and sleeve
  per size, millimetres. See D23.
- **The deploy path is written and unproven.** `store/deploy.sh` gates, builds and hands off
  to `vercel deploy`; no account exists, so nothing has received it. The account is free and
  starts no clock; the command refuses by name until one exists.
- **The backend is the fixture adapter.** D5 puts Stripe behind the same seam. Nothing above
  `store/lib/commerce/` names a vendor, so the swap is one line in `store/lib/backend.ts`.
- **No Chrome on this machine.** Both measured gates take any Chromium and are running
  against Opera. `CHROME=` overrides.
- **One rule was stated twice and the two disagreed.** `unbacked()` held a name-set
  exempting `loading` from the backing-field check; the sibling assertion knew only about
  `SHELL` and failed on the same region. The exemption now lives on the region as
  `house: true` and both checks read it. Behaviour is unchanged — the hole is in one
  place a reviewer can see instead of two that drift.
- **The splash was a screenshot of another project.** `store/public/origins/default.png`
  was a browser capture of an unrelated iPod 3D-studio app at `localhost:4001/3d`, window
  chrome and menu bar included, rendering `h-screen` as the first thing on the store. It
  reached the surface because `store/ds/origins.ts` hardcoded its path and never asked
  disk — the one visual input with no presence check behind it. Both files are deleted;
  the loading point is now `art/loading.avif` in `store/ds/inputs.ts` under D26, absent and
  named by the face gate like the wordmark and the family. With it gone the index measures
  under its 204000B ceiling again. **The ceiling still binds the replacement:** headroom is
  ~41000B over the 163083B surface, and the recorded encodes of a 1470×956 image put AVIF
  q60 at 35420B (fits), WebP q82 at 50076B and JPEG q80 at 169598B (neither fits). See L9.

## Spec ambiguity — storefront

The requirement says every region corresponds to a drop field and a region with none is
refused, with no exception written. Three regions have always claimed one — `mark`, `bag`
and `loading` render house identity, not drop data. The code carries the exception as
`house: true`; the spec does not. Resolving it means amending the requirement to name
house regions, or deleting the regions.

## Held open — agent-legibility

- **Availability is judged against the window, not against a rendered string.** No
  region states availability, and adding one would have modified `storefront`, which
  this change declares it does not. The emitted enum is compared to `window.closes`
  at gate time, so a build that went stale past the close is caught. A surface that
  rendered a wrong availability could not be — none renders one.
- **A parity check routed through one formatter agrees with itself.** The first price
  comparison resolved the emitted value and the expected value both through
  `decimal()`; weakening that function passed the gate. It now matches the emitted
  decimal against the number the price region actually prints. The availability and
  ship-by checks keep the weaker shape — they compare the served graph to a value
  recomputed now, which catches a stale build but not a weakened function. The unit
  shots carry that half.
- **`ORIGIN` is the gate's, not the project's.** No domain is decided, so emitted URLs
  are site-relative unless `ORIGIN` is exported; `store/verify_store.sh` sets it to the
  loopback it serves on. The feed's absolute links are unproven against a real domain.
- **Q1 is unanswered.** Czech eligibility for agentic storefront programmes affects
  reach, not the shape of anything above.

## Next

1. **User** — promote or veto D3–D22. Twenty decisions stand `proposed`; specs were written against them. Due 2026-08-03.
2. **User** — Parked: the drawn wordmark. It is the last absent input — the type family landed under D27 and the loading point under D26 — and it blocks the rest of `face`, `face` blocks `store`, `store` blocks the window. Due 2026-08-17; one day late is one day of release.
3. **User** — Q3, the named maker. The ship date is uncomputable until it closes.
4. **User** — export one CLO mesh into `garments/boxytee/model.glb`. Blender is installed and has rendered, so the mesh is now the whole of this blocker; ten render tasks wait on it and nothing else in the tree can author a garment.
