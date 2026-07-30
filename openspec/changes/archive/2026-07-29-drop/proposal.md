## Why

A drop is the only thing authored per release. Every other artifact — renders, catalog entries, storefront pages, the tech pack a maker cuts from, social exports — is a projection of it. If the drop is loose data, every projection inherits the looseness and the same price gets typed into four places until they disagree.

Making the drop a closed type moves whole classes of failure from "caught in review" to "cannot be constructed": a drop with no ship-by date, a price below the margin floor, artwork outside the printable area, or a colourway with no render is refused at parse time, before anything downstream runs.

This is the foundation change. Nothing else can be specified until the shape of a drop is fixed.

## What Changes

- A `Drop` type with every field closed — no optional escape hatches, no free-form strings where an enum belongs.
- A `Garment` type describing what CLO3D produced: mesh, pattern, printable area, size run.
- Closed enums for `activity`, `size`, `colourway` and `currency`, so an unknown value is a compile error rather than a runtime surprise.
- A parse boundary: raw input becomes a `Drop` or it becomes a refusal carrying the exact path that failed. There is no partially valid drop.
- Canonical serialization, byte-stable and key-sorted, so a drop hashes deterministically and downstream render caches are trustworthy.
- Cross-field refusals that a type alone cannot express: ship-by after window close plus lead time, price above the margin floor, artwork inside the printable area, colourways present in the garment's material set.
- A fixture pair per refusal — one clean drop that must parse, one dirty drop that must be rejected with a named path.

`activity` is present from the first commit even though only `breaking` is populated. Adding a second activity later must not change the schema.

## Capabilities

### New Capabilities
- `drop-schema`: the closed types for a drop and a garment, the parse boundary, canonical serialization, cross-field refusals, and the fixture pairs that prove each refusal fires.

### Modified Capabilities

None. This is the first capability.

## Impact

- Creates `studio/schema/` — the types, the parser, the canonical serializer.
- Creates `studio/tests/fixtures/` — clean and dirty drops.
- Creates `drops/` and `garments/` as authored directories.
- Adds `studio/verify_studio.sh` to the gate registry, run by `verify.sh`.
- Every later capability depends on this one. No capability may define its own drop shape.
