## 1. Make

- [x] 1.1 `MAKES` and `SILHOUETTES` added to `studio/schema/enums.ts` as closed sets with derived types
- [x] 1.2 `GarmentSpec` becomes a discriminated union on `make`; `blank` names supplier and sku, `pattern` names neither
- [x] 1.3 The derived `pattern` path exists only on the `pattern` variant of `Garment`
- [x] 1.4 `resolveGarment` requires `pattern.dxf` for `pattern` only, and accepts a `blank` without it
- [x] 1.5 `conflict` added to `RULES`; a `blank` with a `pattern.dxf` beside it is refused naming both

## 2. Silhouette

- [x] 2.1 `fit` becomes a discriminated union on `silhouette` carrying one row per size
- [x] 2.2 `top` rows carry chest, length and sleeve; `bottom` rows carry waist, inseam and rise
- [x] 2.3 A row carrying a measurement outside its silhouette is refused by the closed object

## 3. Tech pack

- [x] 3.1 `Bundle` states either a pattern path or a supplier and sku, each with its source path
- [x] 3.2 `Sources` relativises the pattern path only where one exists
- [x] 3.3 `Fit` re-exported from the union; the bundle carries the silhouette with the rows
- [x] 3.4 Provenance unchanged — `trace` walks the fields the bundle holds and a blank bundle traces clean

## 4. Product surface

- [x] 4.1 A row-to-value function per silhouette lives beside `cm` in `store/lib/show.ts`
- [x] 4.2 The `fit` region narrows on silhouette and renders the measures it declares
- [x] 4.3 No region added, removed or renamed; `store/ds/regions.ts` unchanged

## 5. Fixtures and gate

- [x] 5.1 `hoodie` fixture garment — `make: blank`, silhouette `top`, no pattern export
- [x] 5.2 `cargo` fixture garment — `make: pattern`, silhouette `bottom`, with pattern export
- [x] 5.3 `boxytee`, `crew` and `nopattern` specs carry `make` and `silhouette`
- [x] 5.4 Clean drop fixture per new garment; `garment--conflict.json` dirty fixture refused
- [x] 5.5 Unit shots: a bottom row with a sleeve is refused; a blank resolves with no pattern
- [x] 5.6 `drop`, `techpack` and `records` green, each new refusal proven against a weakening

`./verify.sh` is not green and cannot be: `face` and `store` are red on `art/wordmark.svg`
and the manifest icon derived from it, which are the owner's to supply and are named in
`Blocked`. The task originally read "`./verify.sh` green" — unachievable by any code change,
so it was a defective task rather than a failed one. The three weakenings proven were the
`conflict` check removed, its dirty fixture deleted, and a blank naming `garment.pattern`
as its source.
