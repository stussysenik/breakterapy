## Why

The storefront serves four correct surfaces that no one has wanted to look at. Every region is behind a drop field, every gate but two is green, and the index still reads as a list rather than as a house with a history. The missing thing is not a feature. It is that a drop arrives with no season around it: the roll shows what is open now, and nothing states that a season is one of a sequence.

`Drop` already carries `window.opens` and `window.closes`, and a drop id is `season-name` by naming law. The season and the year are therefore already in the data twice over, and no surface reads either. A timeline is not new information — it is the index finally rendering the field it already has.

The second gap is motion and section. The reference class reads as one continuous editorial object: sections fold at declared boundaries and scroll is interpolated rather than stepped. The lattice already declares columns, gutters and ranks; it declares no fold, so a section boundary is currently wherever a component happened to end.

The third gap is the garment itself. The product surface has a viewer and a stills strip, and neither has ever had a mesh. Until one exists the 2D route — the printable area at its true ratio with the placement inside it — is the only honest presentation, and it is already built. What is missing is that the 2D and 3D routes are not declared as two states of one region, so the fallback reads as an absence rather than as a state.

## What Changes

- The roll becomes a season index. Drops group by year and season, derived from the id and the window, ordered newest first, with closed seasons still present — a house that has shipped is a house with a past, and hiding it is the thing that makes a store read as a template.
- A fold is a declared value on the lattice. Sections begin and end on it, so a section boundary is a token rather than a component's accident, and the layout gate can assert it the way it already asserts columns.
- Scroll is interpolated on editorial surfaces only. Chrome does not scroll smoothly — a dense control surface that lags input is a defect, not a polish.
- The garment region declares two states, mesh and placement, and renders whichever the drop resolves. The 2D state is not a fallback; it is what a drop without a mesh correctly shows.
- The type system is already installed under D27 and is recorded here as done, because the ranks this change composes against are its weight and width axes rather than its sizes alone.

## Capabilities

### Modified Capabilities
- `storefront`: adds the season index, the declared fold, interpolated scroll on editorial surfaces, and the two-state garment region. Does not change the surface count, the region-backing rule, or the request-time authoring refusal.

## Open

- **The surface count is unresolved.** A mission statement and a gallery were asked for, and both are refused today — `about` and `manifesto` are refused route names in `store/ds/routes.ts` and a fifth surface breaks the count. This change deliberately works inside the four so that it survives either answer. Resolving it is a decision, not a task here.
