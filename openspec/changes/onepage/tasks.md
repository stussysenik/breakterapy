# onepage — tasks

Implementable cold. Every task names the file it edits, the symbol it exports and
the literal value it uses. Every value below is already in `store/ds/scale.ts`;
this change adds none. Do not introduce a raw px, hex or duration — `store/lint.sh`
refuses them and a dirty fixture proves it.

## 0. Read before starting

- `store/ds/scale.ts` — BASE 8, STEPS, FOLD 6, RANKS, TONES, RADII, HAIRLINE, DURATIONS
- `store/ds/regions.ts` — how a region declares the field that backs it, and `house: true`
- `store/ds/routes.ts` — the surface count and the refused names
- `store/app/page.tsx` and `store/app/[drop]/page.tsx` — the two surfaces being merged
- `store/ui/scroll.tsx` — interpolated scroll, already on editorial surfaces
- `DOCS/DECISIONS.md` D11, D16, D21, D26, D31, D33, D34 · `DOCS/READINGS.md` R7, R9
- `tasks/lessons.md` L10, L13, L14 — the three that govern measurement here

## 1. The section list

- [x] 1.1 Create `store/ds/sections.ts` exporting
      `export const SECTIONS = ['loading', 'mark', 'drop', 'roll', 'artifacts'] as const`
      and `export type SectionName = (typeof SECTIONS)[number]`.
- [x] 1.2 Export `export const position = (name: SectionName): number => SECTIONS.indexOf(name)`.
      The gate and the rail both read this; neither restates the order.
- [x] 1.3 `store/ui/atoms.tsx` `Section` takes `name: SectionName`, not `string`, so a
      section absent from the list fails to typecheck.
- [x] 1.4 Every `Section` emits `data-section={name}` and `data-position={position(name)}`.
- [x] 1.5 Registry shot: assert the literal section names appear in `sections.ts` and
      nowhere else in `store/`. Assert by code shape, not by banned words (L14).

## 2. Three surfaces

- [x] 2.1 In `store/ds/routes.ts` reduce the surface set to `/`, `/[drop]/[colourway]`,
      `/cart`. Keep every refused name — `about`, `manifesto`, `blog` and the rest are
      unchanged by this change.
- [x] 2.2 Delete `store/app/[drop]/page.tsx`. Move its regions into a `drop` section of
      `store/app/page.tsx`, rendering the newest open drop.
- [x] 2.3 Add `store/app/[drop]/route.ts` returning a 308 to `/#drop` when the drop's
      window is open, and to `/${drop.id}/${drop.colourways[0]}` when it is closed. A
      closed drop stays reachable, which the season index requires.
- [x] 2.4 Roll cards link to `/${drop.id}/${drop.colourways[0]}` with `prefetch={false}`.
      Prefetch stays off — speculative fetching already put 2.2MB of another surface's
      chunks on this one's wire (L13).
- [x] 2.5 Dirty tree: a fourth route added must be refused by the surface gate naming it.
- [x] 2.6 Dirty tree: an `about` page must still be refused. The refused list is
      unamended and this proves it.

## 3. The artifact catalogue

- [x] 3.1 Create `store/ui/artifacts.tsx` exporting `Artifacts`. One card per drop:
      the plate from `/api/art/${drop.id}` at ratio `11`, `drop.id` at rank `label`,
      then a metadata row at rank `micro` tone `dim` carrying `drop.activity`, the
      season from the id, and `drop.colourways.length`.
- [x] 3.2 Grid: `repeat(auto-fill, minmax(288px, 1fr))` with `gap: space(2)`. 288 is
      36 × BASE and on the lattice; do not use 280 or 300. Fluid across the whole
      range with no breakpoint.
- [x] 3.3 Cards resolve `art.src` only. `art.master` on this surface is L10 exactly —
      assert no card path resolves `master`.
- [x] 3.4 In `store/ds/regions.ts` declare the `artifacts` region backed by
      `art.src`, `drop.id` and `drop.activity`. It is not a `house: true` region — it
      has real fields behind it.
- [x] 3.5 With no drops on disk the section renders zero cards and no sentence. An empty
      surface shows its structure with zero rows, never a sentence about the future.
- [x] 3.6 Dirty fixture: a card carrying a sentence must be refused by the editorial
      prose check that already exists.

## 4. The dash rail

- [x] 4.1 Create `store/ui/rail.tsx` exporting `Rail`. Fixed position, width `space(6)`
      (48px), rows `space(3)` (24px), a 16px glyph beside a rank `micro` label. Tone
      `panel` on `bg`, one `HAIRLINE` at the edge, radius `2` on the active row.
- [x] 4.2 Rows come from `SECTIONS`. Labels are nouns: `loading` → `Intro`, `mark` →
      `Mark`, `drop` → `Drop`, `roll` → `Seasons`, `artifacts` → `Artifacts`. Then the
      commerce group: bag count as a value, `Cart` as a command.
- [x] 4.3 Every row carries a glyph *and* a text label. An icon alone is a puzzle; a
      24px row fits a 16px glyph and an 11px label, so legibility costs no density.
- [x] 4.4 Current section: `IntersectionObserver` on `[data-section]`, threshold `0.5`,
      writing `aria-current="true"` on exactly one row. Not a scroll listener — 4.7
      asserts that.
- [x] 4.5 The rail renders on `one` and on `product`. Not on `cart`: `cart` is chrome
      and scrolls natively, and a rail there is a second navigation on a surface with
      one job.
- [x] 4.6 Every rail string is a noun, a value, or a command of at most two words. No
      second person, no instruction, no roadmap state. The chrome-string check already
      exists and already has a dirty fixture; add the rail to what it scans.
- [x] 4.7 Source shot: assert `rail.tsx` contains `IntersectionObserver` and contains no
      `addEventListener('scroll` and no `addEventListener('wheel`. Assert code shapes,
      never vocabulary — a scan that banned the word `scrollbar` was refused by the
      module's own doc comment (L14).
- [ ] 4.8 Measured shot: at all five widths the rail is 48px wide, rows are 24px, and
      exactly one row carries `aria-current`.

## 5. Native motion

- [x] 5.1 In `store/app/base.css`, add `@view-transition { navigation: auto }`. Nothing
      else is needed for cross-document transitions; do not add a library.
- [x] 5.2 Section entry, generated from the scale into `store/ds/emit.ts` output:
      `animation-timeline: view()`, `animation-range: entry 0% cover 30%`, from
      `opacity: 0; translate: 0 8px` to `opacity: 1; translate: 0 0`. The offset is
      `BASE`. There is no duration — a scroll-driven animation is positional, so
      `DURATIONS` does not apply and no value is added to it.
- [x] 5.3 The `loading` section is exempt: it is the first paint and must not animate in.
- [x] 5.4 Wrap both in `@media not (prefers-reduced-motion: reduce)`. Under reduced
      motion every section is at its final state on first paint.
- [ ] 5.5 Budget shot: re-measure the served `one` surface and assert no motion library
      is among its bytes. Measure to network quiet, never on a fixed delay (L13).
- [ ] 5.6 Dirty fixture: a motion library imported into `store/` must fail the budget
      gate by name.

## 6. The provisional wordmark

- [x] 6.1 Place `art/wordmark.svg` on disk. It is already declared in
      `store/ds/inputs.ts` under D14 — do not add a registry entry and do not add a
      fallback. The module holds no fallback on purpose.
- [x] 6.2 The `mark` section renders it. It stays a `house: true` region; the mark is
      identity, not drop data.
- [x] 6.3 The `store` manifest icon derives from it, which is the check that currently
      returns `manifest carries no icon`.
- [ ] 6.4 Re-run the `face` gate and confirm it stops naming an absent input. Under
      D31 the mark is **provisional**: it is AI-generated, and D14's "owned outright"
      claim is suspended until Q6 is answered from a source.
- [ ] 6.5 Prove the boundary still holds: remove the file and confirm the gate names it
      again and no substitute renders. Restore.

## 7. Budgets and gates

- [ ] 7.1 Re-measure both ceilings in `store/ds/measure.ts`. The index gains the
      catalogue's plates and the rail; the product surface gains the rail alone.
      Record each delta to the byte — a ceiling moved without an explained delta is an
      excuse, not a measurement (L10).
- [ ] 7.2 Add the section-order assertion to the layout gate, reading the served
      document against `SECTIONS`. Two routes: the served `data-position` attributes on
      one side, `SECTIONS.indexOf` computed inside the gate on the other. A check routed
      through `position()` would agree with it however it was weakened (L8).
- [ ] 7.3 Prove by weakening, five shots, each naming its own fault: two sections
      swapped in the served order; a rail row with no label; `aria-current` on two rows
      at once; a card resolving `art.master`; the reduced-motion guard removed.
- [ ] 7.4 Record the gate result in `tasks/state.md` `Gates`, stating what it proved
      and what it did not. Appearance is unproven here and unprovable here.
- [ ] 7.5 Run `node studio/track.ts` — never hand-type a count.
- [ ] 7.6 Serve it, hand the URL over, and stop. The live review is the user's; no
      automated run may mark a visual gate passed.

## Held open

- **The two faces meet on one surface for the first time.** An 11px `micro` rail row
  sits beside a `display` rank reaching 96px. That juxtaposition is the creative risk
  in this change and it gates on the user's review, not on any measurement here.
- **A closed drop resolves to its first colourway.** `product` requires a colourway and
  `/[drop]` is gone, so the first declared colourway is the destination. The alternative
  — keeping `/[drop]` for closed drops alone — was refused as a catalog tree growing back.
- **The catalogue cannot show print detail.** It serves the screen encode, because a
  print master on a budgeted index is L10. That is the honest limit of plates on a page.
- **Nothing here is measurable against real data.** `drops/` is empty until `print` task
  7.3 authors one, so every measurement in this change is fixture geometry — the same
  caveat every gate in this tree already carries.