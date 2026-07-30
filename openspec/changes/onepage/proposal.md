## Why

Four correct surfaces, and the index reads as a list. Every region is behind a drop field, every gate but two is green, and nothing about the shape says *house*. The reference class does not serve a catalog tree: the artist stores in R7 serve one surface and a password, and shovel.studio (R9) serves a long single-column homepage under a fixed nav where the work is a metadata-tagged grid. The shape is one continuous object, and the object is what a visitor judges.

The second reason is that the plate has no surface. `art/*.avif` is the file whose presence is the reason the item sells — R8 established that the merch licence prices it that way — and no surface in this tree reads it as a thing in its own right. It appears only inside a drop. A catalogue of plates is refused today, and not by a design argument: the `storefront` requirement fixes the count at four and refuses a fifth, and the `season` change recorded that as unresolved and deliberately worked inside the four to survive either answer. This is the change that answers it.

The third reason is that the count is wrong in the other direction. `/[drop]` carries five regions that are the drop expanded, and `/` carries a list of links to it. Those are one surface split in two, and the split is why the index has nothing on it but rows. Collapsing them takes the count to three and puts the open drop where a visitor already is.

The fourth reason is motion, and it is a budget argument before it is an aesthetic one. Sections that arrive rather than appear is the difference between a page and a product, and the naive way to get it is a motion library — bytes on an index whose ceiling has already been raised once and has already caught a 2.2MB mistake (L10). Scroll-driven animation and cross-document view transitions are both native and both cost zero bytes. The declared fold already gives every section a boundary to animate against, so the motion attaches to a token rather than to a scroll offset somebody tuned.

## What Changes

- **Three surfaces, not four.** `one` at `/`, `product` at `/[drop]/[colourway]`, `cart` at `/cart`. The `/[drop]` route is removed and its regions move into a `drop` section of the one surface. The requirement fixing the count at four is amended to three; the requirement refusing an about page, a manifesto, a blog, a newsletter interstitial and a cookie banner is **unamended** — the catalogue is a section, not a route, so nothing refused becomes reachable.
- **A named, ordered section list is the page's intermediate representation.** `loading`, `mark`, `drop`, `roll`, `artifacts` — in that order, each appearing exactly once, each opening and closing on the declared fold. The order is data, not markup order, so the layout gate asserts sequence as well as presence.
- **The artifact catalogue.** A section rendering one card per plate: the plate at ratio `11`, the drop id at `label`, and a metadata row at `micro` — activity, season, colourway count. This is shovel's work grid read forward (R9), and it is backed by `art.src`, `drop.id` and `drop.activity`, so the region-backing rule holds without exception.
- **A dash rail.** Persistent chrome navigation at `space(6)` — 48px — with `space(3)` rows, a 16px glyph and an 11px `micro` noun beside it. Labeled density: an icon alone is a puzzle. The current section is a value that changes as the page scrolls, carried as `aria-current`, never as a styled-only state. The rail carries the section list and the commerce group — bag count as a value, cart as a command.
- **Native motion, zero bytes.** Cross-document view transitions via `@view-transition { navigation: auto }` for one → product → cart. Section entry via `animation-timeline: view()` against the fold. Both are refused under `prefers-reduced-motion: reduce`. No motion library is added, and the section-entry mechanism is asserted to register no scroll listener.
- **The provisional wordmark lands.** `art/wordmark.svg` goes on disk under D31, so `face` stops failing by name at one absent input and the `store` manifest gets its icon. The mark is provisional and the ledger says so.
- **No new scale values.** The rail is `space(6)`, its rows `space(3)`, the entry offset `BASE`, and scroll-driven motion has no duration to declare. Every parameter this surface needs is already in `store/ds/scale.ts`.

## Capabilities

### Modified Capabilities
- `storefront`: the surface count drops from four to three; the `/[drop]` route is removed and its regions move to a section; a named ordered section list becomes the page's declared structure; the artifact catalogue is added as a section; the dash rail is added as chrome; motion is declared native and budget-free. Unchanged: the region-backing rule, the request-time authoring refusal, the refused-surfaces list, the fold, interpolated scroll, and the two garment states.

## Impact

- Deletes `store/app/[drop]/page.tsx`; its regions move into `store/app/page.tsx`.
- Adds `store/ui/rail.tsx` and `store/ui/artifacts.tsx`.
- Adds `store/ds/sections.ts` — the ordered section list, read by the surface and by the layout gate from one source.
- Requires `art/wordmark.svg` on disk. The `face` and `store` gates already name it when absent; this change does not add a check, it satisfies one.
- Both surface budgets are re-measured. The index gains the catalogue's plates and loses nothing; the product surface is untouched except by the rail.
- `store/ds/routes.ts` loses `/[drop]` and keeps every refused name.

## Open

- **A closed drop needs a destination.** The season index requires a closed drop to remain reachable, and `/[drop]` was where it went. `product` requires a colourway, so a closed drop's card resolves to its first declared colourway. That is a choice this change makes and states; the alternative — keeping `/[drop]` as a fourth surface for closed drops alone — was refused because a route that exists only for past releases is a catalog tree growing back.
- **The rail is chrome on an editorial surface, and the two faces have never met on one page.** Density 11/12/14 beside a `display` rank at up to 96px is the interesting risk in this change. It is a creative surface and gates on the user's review; no automated run may mark it passed.
- **The catalogue's plate is the screen encode.** A print master on a budgeted index is L10 exactly, so the catalogue serves `art.src`. It follows that the catalogue cannot show print detail, which is the honest limit of putting plates on a page at all.
