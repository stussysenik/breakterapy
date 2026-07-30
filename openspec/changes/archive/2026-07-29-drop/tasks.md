## 1. Types

- [x] 1.1 Define the closed enums — `activity`, `size`, `colourway`, `currency` — as const-asserted tuples with derived union types
- [x] 1.2 Define `Garment`: mesh path, pattern path, printable area in millimetres, size run, material set
- [x] 1.3 Define `Drop`: id, activity, garment, art with placement, colourways, sizes, price, window, make, story
- [x] 1.4 Brand the parsed type so an unparsed object cannot satisfy a projection signature
- [x] 1.5 Negative-compile check: a drop literal with an optional field or `any` fails typecheck

## 2. Parse boundary

- [x] 2.1 Single `parseDrop(unknown)` returning parsed drop or refusal carrying a field path
- [x] 2.2 Integer-minor-unit refusal for price
- [x] 2.3 Garment directory resolution — mesh, pattern and spec all present, or refusal naming the absent artifact
- [x] 2.4 Assert no exported projection accepts anything but the branded type

## 3. Canonical serialization

- [x] 3.1 Key-sorted, byte-stable serializer
- [x] 3.2 Round-trip identity over the clean fixture set
- [x] 3.3 Content hash derived from serialized bytes
- [x] 3.4 Key-order independence test

## 4. Cross-field refusals

- [x] 4.1 Ship-by against window close plus lead days, reporting the earliest satisfiable date
- [x] 4.2 Price against unit cost times margin floor
- [x] 4.3 Artwork placement against the garment printable area, reporting both measurements
- [x] 4.4 Colourway membership in the garment material set
- [x] 4.5 Window ordering

## 5. Fixtures and gate

- [x] 5.1 Clean fixture: one complete drop against a fixture garment
- [x] 5.2 One dirty fixture per refusal, each named for the path it violates
- [x] 5.3 `studio/verify_studio.sh` — every clean fixture parses, every dirty fixture refused with its expected path
- [x] 5.4 Register `studio/verify_studio.sh` in `verify.sh` and record the gate in `tasks/state.md`

## Notes

- Dirty fixtures are named `<path>--<rule>.json`. The gate derives the expectation from the
  filename, so there is no expectation table to drift from the fixtures.
- `RULES` is the closed set of refusals the parse boundary can emit; the gate asserts every
  member ships a fixture, so a rule cannot be added without one that proves it fires.
- `drops/` and `garments/` are created but unauthored. A real drop needs a CLO garment export
  and a price, and price is Parked.
