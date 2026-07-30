## 1. Composition

- [x] 1.1 Bundle type — pattern, spec sheet, materials, quantities, ship-by, maker terms
- [x] 1.2 Provenance: every field carries its source, gated
- [x] 1.3 Refuse when the pattern export or spec is absent, naming the artifact

## 2. Quantities

- [x] 2.1 Compute per-size quantities from cleared orders only
- [x] 2.2 Exclude unpaid reservations and abandoned carts
- [x] 2.3 Minimum-quantity refusal reporting shortfall per size
- [x] 2.4 Dirty fixture: a short run must refuse

## 3. Determinism

- [x] 3.1 Canonical bundle serialization
- [x] 3.2 Byte-identity across regeneration
- [x] 3.3 Bundle hash recorded with the drop

## 4. Gate

- [x] 4.1 Run against fixture maker terms until Q3 is answered
- [x] 4.2 Register in `studio/verify_studio.sh`, record in `tasks/state.md`
