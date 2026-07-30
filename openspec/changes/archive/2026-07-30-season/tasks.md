## 1. Type

Done ahead of this change under D27, and recorded here because sections 2 and 3
compose against the weight and width axes rather than against size alone.

- [x] 1.1 Archivo Variable and IBM Plex Mono installed at `store/face/`, served by `/api/face/[cut]`
- [x] 1.2 `wght` and `wdth` are fields of `Rank`; `t-<rank>` carries the cut with the size
- [x] 1.3 `@font-face` generated from `FACES`, so a family name is stated once
- [x] 1.4 Both performance ceilings re-measured — they had been recorded against pages with no type

## 2. Season index

- [x] 2.1 Derive year and season from the drop id and `window`; refuse an id that does not parse
- [x] 2.2 Group the roll by season, newest first, closed seasons present and stating closed
- [x] 2.3 Render the group under the existing `roll` region — no new region, no new surface
- [x] 2.4 Unit shots: two seasons group and order; a closed window renders closed; an unparseable id is refused

## 3. Fold

- [x] 3.1 Declare the fold on the typed scale and emit its token
- [x] 3.2 Extend `store/ds/lint.ts` with a fold rule, naming file, line and literal
- [x] 3.3 Dirty fixture: a section opened off the fold must be refused
- [x] 3.4 Assert fold alignment in the measured layout gate, naming the section that missed

## 4. Scroll

- [x] 4.1 Interpolate scroll on editorial surfaces only; chrome scrolls natively
- [x] 4.2 Preserve the native scrollbar, keyboard scroll and focus order on every surface
- [x] 4.3 Re-measure both budgets — the library is bytes on the index

## 5. Garment states

- [x] 5.1 Declare mesh and placement as two states of the garment region
- [x] 5.2 Resolve the state from disk; the placement state is a state, never an absence
- [x] 5.3 Gate asserts the region is present and backed in both states

## 6. Gate

- [x] 6.1 Register the season assertions in `store/verify_store.sh` under the existing `store` name
- [x] 6.2 Prove by weakening: drop the season derivation, drop the fold rule, force the mesh state — each must name its own fault

## Held open

- **The placement state cannot be served yet.** `resolveGarment` requires
  `model.glb` of every garment, so a garment without a mesh does not resolve and
  no drop can reference one — the placement state is reachable in code and
  unreachable on a page. It is proven by measurement instead: the mesh state is
  measured on the served product surface, and the placement state is measured as
  a weakened shot, which also names the state forced against what disk holds
  (`viewer renders the placement state over mesh 3b65b0a0bdf4`). Making the mesh
  an artifact a garment may lack is a `drop-schema` amendment; this change
  declares it modifies `storefront` only, so it is not taken here. The fixture
  meshes are 84-byte stubs, which is what a required file with no content check
  attracts — see L9.
- **2.1 reached into the schema, because the requirement told it to.** The
  scenario says an unparseable id is refused by the schema, so the id format and
  the `season` cross-field rule live in `studio/schema/`. `openspec/specs/drop-schema/`
  therefore under-describes the parse boundary until it is amended: it names
  neither the season stamp nor the year agreement.
- **The season index is proven against a second derivation, not against its own.**
  The served groups are compared to a grouping computed inside
  `store/lib/prove.ts` from the id prefix and the window, because a check routed
  through `seasons()` would agree with that function however it was weakened —
  L8. Proven both ways: weakening `seasonOf` was named by the unit shots, and
  dropping the group attributes from the index was named by the served check.
- **The fold governs sections, not every boundary.** A section is a top-level
  block of a surface and opens and closes on the fold or flush at zero. Spacing
  inside a section — a gap between rows, a region's own padding — is on the
  lattice and is not fold-aligned, which is why the measured assertion is about
  section paddings and the space between sections rather than about every y
  coordinate on the page.
- **Keyboard scroll is proven by construction.** Driving a key press is an
  interactive browser session, which the working agreement forbids. The
  interpolation registers a wheel listener and nothing else, and the unit shot
  asserts that against the module's source by code pattern rather than by word —
  a first attempt banned the word "keyboard" and was refused by the module's own
  comment.
