## Why

The one-pager was served and the user read it, and the shape is vetoed. `one` carried
everything expanded in sequence — the open drop's story, the season roll, the
catalogue — and nothing read or acted like a page you click into. The user's verdict,
given against the served surface on 2026-08-02: **sections become pages**. The index
is a lean landing; each section gets a route; the rail navigates between them.

This is the creative gate the previous shape was built to clear and did not. The
surviving half of `onepage` — the rail, the native motion, the artifact catalogue, the
provisional wordmark — carries over; the one-surface merge is retired with the record
below.

## What Changes

- **Six surfaces, one per thing.** `one` at `/` is a landing: loading, the mark, and
  the held drop as a card with one link into the story. `drop` at `/[drop]` is the
  story page the landing card opens — the expanded content the one-pager had moved
  onto the index. `seasons` at `/seasons` is the roll grouped by season, `artifacts`
  at `/artifacts` the catalogue. `product` at `/[drop]/[colourway]` and `cart` at
  `/cart` are unchanged. The `storefront` requirement moves from three surfaces to
  six; the refused names — about, manifesto, blog, newsletter, cookie — are
  **unamended**.
- **A named page list is the navigation's source of truth.** `NAV = ['drop',
  'seasons', 'artifacts']`, one module, read by the rail and by the layout gate from
  the same source. The landing has its own section list — `loading`, `mark`, `held` —
  which is what remains of the one-pager's ordered sections.
- **The rail navigates.** A row per `NAV` page, the mark at the top linking home, the
  commerce group at the bottom — bag count as a value, cart as a command. The current
  row is read from the pathname and carried as `aria-current`; the scroll-spy
  IntersectionObserver dies with the one-pager.
- **Motion stays native and budget-free.** `@view-transition { navigation: auto }`
  now crosses all six surfaces — document transitions are the motion that fits a
  multi-page store. Section entry remains on the landing's sections, refused under
  `prefers-reduced-motion: reduce`. No library is added.
- **The provisional wordmark stays.** `art/wordmark.svg` under D31 — `face` and the
  manifest icon already read it; nothing here adds a check.
- **No new scale values.** The rail is `space(6)`, its rows `space(3)`, the entry
  offset `BASE`. Everything this surface needs is already in `store/ds/scale.ts`.

## Capabilities

### Modified Capabilities
- `storefront`: the surface count moves from three to six; the `/[drop]` route
  returns as the story surface; `/seasons` and `/artifacts` are added as surfaces; a
  named page list becomes the navigation's declared structure; the rail navigates by
  pathname; the landing is reduced to loading, the mark and the held drop card.
  Unchanged: the region-backing rule, the request-time authoring refusal, the
  refused-surfaces list, the fold, interpolated scroll, the two garment states, and
  the catalogue serving the screen encode only.

## Impact

- Adds `store/app/[drop]/page.tsx`, `store/app/seasons/page.tsx` and
  `store/app/artifacts/page.tsx`; deletes `store/app/[drop]/route.ts` and its 308
  redirect.
- `store/app/page.tsx` loses the drop, roll and artifacts sections and gains the held
  card.
- `store/ui/rail.tsx` navigates by `usePathname`; the IntersectionObserver and the
  `#section` anchors are removed.
- `store/ds/regions.ts` declares six surfaces; `store/ds/sections.ts` holds both the
  landing's sections and `NAV`.
- Both recorded budgets are re-measured — the landing gets lighter, the product
  surface unchanged except the rail — and the three new surfaces get ceilings.

## Retired with the one-pager (recorded, not forgotten)

The veto retires the contradicted half of the previous shape in the same turn — see
D34. Retired: the three-surface merge, the `one` surface carrying five expanded
sections, the `/[drop]` route removal, the section-order assertion over one
scrolled document, and the scroll-spy. Kept: the rail as chrome, native motion, the
artifact catalogue, the wordmark landing, and the "declared list read from one
module" discipline — the list now names pages instead of sections.

## Open

- **The landing card is the new creative risk.** A `display`-rank id and one plate on
  a lean index must hold the proposition alone — the first screen's job, now with
  less of the drop on it. It gates on the user's review, not on any measurement here.
- **A closed drop's card resolves to its first colourway.** `product` requires a
  colourway, so the roll and catalogue links keep resolving to
  `/[drop]/[colourway]` — the choice the previous shape made and this one inherits.
- **The catalogue cannot show print detail.** It serves the screen encode, because a
  print master on a budgeted surface is L10. The honest limit of plates on a page.
- **Nothing here is measurable against real data.** `drops/` is empty until `print`
  task 7.3 authors one, so every measurement in this change is fixture geometry.
