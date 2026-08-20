# pages — tasks

Implementable cold. Every task names the file it edits, the symbol it exports and
the literal values it uses. Where a value is a decision, the decision id is given;
do not choose a different one.

## 0. Read before starting

- `store/ds/regions.ts` — the surface and region table this change rewrites
- `store/ds/sections.ts` — the declared list this change splits into landing
  sections and `NAV`
- `store/ds/audit.ts` — the checks a served page owes; the nav check joins them
- `store/lib/budget.ts` — the ceilings this change re-measures
- `DOCS/DECISIONS.md` D34 — the ruling that retires the one-pager in the same
  turn as the veto it answers

## 1. The veto, recorded

- [x] 1.1 The one-pager was served, the user read it, and the shape is vetoed:
      sections become pages. The proposal and the delta spec carry the verdict
      and the retired list; the code below is the surviving half.
- [x] 1.2 Retired with the one-pager, recorded in the proposal: the three-surface
      merge, the `one` surface carrying five expanded sections, the `/[drop]`
      route removal, the section-order assertion over one scrolled document,
      and the scroll-spy. The rail, the native motion, the catalogue, the
      wordmark and the declared-list discipline survive.

## 2. Six surfaces

- [x] 2.1 In `store/ds/regions.ts`, `SURFACES` becomes
      `['one', 'drop', 'seasons', 'artifacts', 'product', 'cart']`.
- [x] 2.2 The region table, per surface:
      `one`: rail (house), loading (house), mark (house), `held` (house — the
      card renders the held drop, but it is the landing's one identity-shaped
      block, backed by nothing the drop type adds). `drop`: rail, title
      (`id`, `activity`), art (`art.src`, `art.place`), story (`story`),
      window (`window.opens`, `window.closes`), run (`colourways`, `sizes`),
      price (`price.amount`, `price.currency`). `seasons`: rail, roll (`id`,
      `art.src`, `window.opens`, `window.closes`). `artifacts`: rail, artifacts
      (`art.src`, `id`, `activity`). `product` and `cart` unchanged.
      A region name used once per surface, the house exemption declared on the
      region itself, nothing else changed in the shape of the table.
- [x] 2.3 In `store/ds/sections.ts`, `SECTIONS` becomes `['loading', 'mark',
      'held']` — the landing's sections. Add
      `export const NAV = ['drop', 'seasons', 'artifacts'] as const` and
      `export type PageName = (typeof NAV)[number]`. `position` keeps
      answering for `SECTIONS`.
- [x] 2.4 In `store/app/[drop]/page.tsx`, author the `drop` surface: rail and
      the title, art, story, window, run and price regions, reading the drop
      from `roll()` by id. This is the expanded content the one-pager had moved
      onto the index, on its own route again.
- [x] 2.5 Delete `store/app/[drop]/route.ts` and its 308 redirect. The story
      surface answers `/[drop]` directly.
- [x] 2.6 Create `store/app/seasons/page.tsx`: rail and the roll region, the
      season groups from `seasons(roll(), on())`, unchanged from the section
      that carried them.
- [x] 2.7 Create `store/app/artifacts/page.tsx`: rail and the catalogue.
      `Artifacts` keeps its region and its cards; only the surface around it
      changes.
- [x] 2.8 `store/app/page.tsx` becomes the landing: rail, `loading`, `mark` and
      the `held` card — the plate at ratio `11`, the id at rank `display`, the
      window and the price as values, one `Choice` into `/[drop]`. No story
      text, no run, no season groups, no catalogue on this surface.
- [x] 2.9 Dirty trees, two: a seventh route added must be refused by the surface
      gate naming it; an `about` page must still be refused — the refused list
      is unamended and this proves it.
- [x] 2.10 The `held` card resolves `art.src` only. `art.master` on a budgeted
      surface is L10 exactly — the catalogue test already asserts it, the card
      follows the same rule.

## 3. The rail navigates

- [x] 3.1 `store/ui/rail.tsx` reads `usePathname()`. Rows come from `NAV` with
      noun labels `Drop`, `Seasons`, `Artifacts`, each row a 16px glyph beside
      a rank `micro` label, `aria-current` on the row whose page the pathname
      names, none on the landing. The mark at the top links `/`. The commerce
      group keeps bag count as a value and `Cart` as a command.
- [x] 3.2 The IntersectionObserver and the `#section` anchors are gone. The rail
      registers no scroll or wheel listener — the source shot below proves it
      by code shape.
- [x] 3.3 The rail renders on `one`, `drop`, `seasons`, `artifacts` and
      `product`. Not on `cart`: `cart` is chrome and scrolls natively, and a
      rail there is a second navigation on a surface with one job.
- [x] 3.4 Every rail string is a noun, a value, or a command of at most two
      words. The chrome-string check already exists and already has a dirty
      fixture; the rail is already in what it scans.
- [x] 3.5 Source shot: assert `rail.tsx` contains `usePathname` and contains no
      `IntersectionObserver`, no `addEventListener('scroll` and no
      `addEventListener('wheel`. Assert code shapes, never vocabulary (L14).

## 4. Native motion

- [x] 4.1 `@view-transition { navigation: auto }` stays in `store/app/base.css`
      and now crosses all six surfaces.
- [x] 4.2 Section entry stays: `animation-timeline: view()`, the offset `BASE`,
      wrapped in `@media not (prefers-reduced-motion: reduce)`, the `loading`
      section exempt as the first paint. The landing is the only surface with
      sections, so the mechanism applies there alone.
- [x] 4.3 Budget shot: re-measure the served surfaces and assert no motion
      library is among their bytes. Measure to network quiet, never on a fixed
      delay (L13).
- [x] 4.4 Dirty fixture: a motion library imported into `store/` must fail the
      budget gate by name.

## 5. The provisional wordmark

- [x] 5.1 `art/wordmark.svg` is on disk under D31; the `mark` section renders
      it; the manifest icon derives from it. Done before this change; carried
      over.
- [x] 5.2 Re-run the `face` gate and confirm it stops naming an absent input.
      Under D31 the mark is **provisional**: AI-generated, and D14's "owned
      outright" claim is suspended until Q6 is answered from a source.
- [x] 5.3 Prove the boundary still holds: remove the file and confirm the gate
      names it again and no substitute renders. Restore.

## 6. Budgets and gates

- [x] 6.1 Re-measure all ceilings in `store/lib/budget.ts` and give the new
      surfaces theirs: `one` (loading, mark, the held card — lighter than the
      expanded index it replaces), `drop`, `seasons`, `artifacts`, `product`
      (unchanged except the rail). Record each delta to the byte — a ceiling
      moved without an explained delta is an excuse, not a measurement (L10).
- [x] 6.2 Add the nav assertion to the layout gate: the served rail rows against
      `NAV` — the served `data-nav` attributes on one side, `NAV.indexOf`
      computed inside the gate on the other. A check routed through the rail
      would agree with it however it was weakened (L8).
- [x] 6.3 The gate measures six surfaces: `/`, the held `/[drop]`, `/seasons`,
      `/artifacts`, the product surface and `/cart`.
- [x] 6.4 Prove by weakening, five shots, each naming its own fault: a page
      dropped from the served rail; `aria-current` on two rows at once; the
      landing rendering story text; the reduced-motion guard removed; a card
      resolving `art.master`.
- [x] 6.5 Record the gate result in `tasks/state.md` `Gates`, stating what it
      proved and what it did not. Appearance is unproven here and unprovable
      here.
- [x] 6.6 Run `node studio/track.ts` — never hand-type a count.
- [x] 6.7 Serve it, hand the URL over, and stop. The live review is the user's;
      no automated run may mark a visual gate passed.

## Held open

- **The landing card is the creative risk.** A `display`-rank id and one plate
  on a lean index must hold the proposition alone. It gates on the user's eyes,
  not on any measurement here.
- **A closed drop resolves to its first colourway.** `product` requires a
  colourway and the story surface serves only drops on the roll, so a closed
  drop's card resolves to `/[drop]/[colourway]` — the choice the previous shape
  made and this one inherits.
- **The catalogue cannot show print detail.** It serves the screen encode,
  because a print master on a budgeted surface is L10. That is the honest limit
  of plates on a page.
- **Nothing here is measurable against real data.** `drops/` is empty until
  `print` task 7.3 authors one, so every measurement in this change is fixture
  geometry — the same caveat every gate in this tree already carries.
