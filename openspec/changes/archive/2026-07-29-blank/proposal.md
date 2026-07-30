## Why

D9 says drop one prints on a heavyweight blank and cut-and-sew is act two. The schema says the opposite. `resolveGarment` requires `pattern.dxf` on every garment, and `studio/tests/fixtures/dirty/garment--incomplete.json` uses the `nopattern` fixture to prove that refusal fires. A sourced blank has no pattern export, so act one — the drop that is actually being made — is the one thing the tree cannot represent. Act two is the only act that parses.

The second refusal is narrower and harder to see. `fit` requires `sleeve` on every row, so `cargo` is unrepresentable regardless of how it is made. The range that has been asked for is hoodie, tee and pant; two of the three are tops and fit the current shape, and the third cannot be declared at all.

Both are the same class of defect: a field that assumed one silhouette and one making method was written as though it were the only one. Neither is a rewrite. `garments/` and `drops/` are both empty, so nothing authored has to migrate — the cost is paid entirely in the schema and in the four places that read it.

The making method and the silhouette are independent. A blank top, a blank bottom, a pattern top and a pattern bottom are all legal, and the type says so by carrying two discriminants rather than one four-member enum.

## What Changes

- A garment declares `make`. A `blank` names the supplier and the SKU the maker buys and carries no pattern export; a `pattern` carries `pattern.dxf` and no supplier. The derived `pattern` path exists only on the pattern variant, so a projection cannot reach it without narrowing — the tech pack is corrected by the compiler rather than by review.
- `fit` is discriminated by `silhouette`. A `top` carries chest, length and sleeve; a `bottom` carries waist, inseam and rise. A pant with a sleeve measurement stops being expressible.
- A new refusal, `conflict`, rejects a garment that declares `blank` while a `pattern.dxf` sits beside it. This is the one state the change makes newly reachable: act one converting to act two by adding the export and forgetting to flip the field would otherwise keep telling the maker to buy blanks.
- The tech pack states either a pattern path or a supplier and SKU, each still carrying the source path it was read from. Provenance is unchanged — `trace.ts` walks whatever fields the bundle holds.
- The product surface renders the measures its garment's silhouette declares. The presentation is unchanged; only the choice of three measures moves.

## Capabilities

### Modified Capabilities
- `drop-schema`: garment resolution gains the `make` discriminant and the `conflict` refusal; `fit` gains the `silhouette` discriminant. The closed-type rule, the parse boundary, canonical serialization and every existing cross-field refusal are untouched.
- `techpack`: the bundle states a pattern or a blank rather than always a pattern. Quantities, the minimum refusal, provenance and byte-stability are untouched.
- `storefront`: the `fit` region reads the measures its silhouette declares. No region is added, removed or renamed.

## Open

- **D9 is still `proposed`.** This change is built on it at the owner's instruction, not on a promotion. If D9 is vetoed, the `blank` variant becomes dead code rather than wrong code — the `pattern` variant is what the tree already had.
- **Q3 is still open.** A blank supplier and a cut-and-sew shop are different vendors with different lead times, and `drop.make.leadDays` is one number. Whether a drop mixing both needs two is not answerable until a maker is named, and no field is added here on speculation.
- **No garment is authored.** This change makes hoodie, tee and pant representable. It does not author them: that needs a CLO export or a supplier SKU, and both are the owner's to supply.
