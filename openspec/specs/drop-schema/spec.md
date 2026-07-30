# drop-schema Specification

## Purpose
TBD - created by archiving change drop. Update Purpose after archive.
## Requirements
### Requirement: Closed drop type

The system SHALL define a `Drop` type in which every field is required and every constrained field resolves to a closed enum. The type SHALL NOT contain optional fields, index signatures, `any`, or free-form strings where an enumerated value is meaningful.

#### Scenario: A field is missing
- **WHEN** a drop object omits `make.shipBy`
- **THEN** parsing refuses with a path of `make.shipBy` and no projection runs

#### Scenario: A field carries an unenumerated value
- **WHEN** a drop declares `sizes: ['s', 'm', 'xxxl']`
- **THEN** parsing refuses with a path of `sizes[2]` naming the closed set it violated

### Requirement: Activity is present from the first commit

The `Drop` type SHALL carry an `activity` field drawn from a closed enum, populated with `breaking` for every current drop. Adding a further activity SHALL be an extension of that enum and SHALL NOT alter any other field, type or projection.

#### Scenario: A second activity is added
- **WHEN** `surf` is added to the activity enum
- **THEN** every existing drop still parses unchanged and no projection signature changes

### Requirement: Money is integer minor units

Price SHALL be represented as an integer count of minor currency units together with a closed `currency` enum. Floating point SHALL be refused at the parse boundary.

#### Scenario: A float price is supplied
- **WHEN** a drop declares `price.amount: 8900.5`
- **THEN** parsing refuses with a path of `price.amount` naming the integer constraint

### Requirement: Garment reference resolves

A drop's `garment` field SHALL name a directory under `garments/` containing a mesh, a garment spec, and — when the spec declares `make: pattern` — a pattern export. Parsing SHALL refuse a drop whose garment directory is absent, incomplete for its declared making method, or contradicted by an artifact its method does not use.

#### Scenario: The garment directory is missing a pattern
- **WHEN** `garments/crew/` declares `make: pattern` and contains a mesh and a spec but no pattern export
- **THEN** parsing refuses naming the absent artifact, and the drop cannot reach the tech pack projection

#### Scenario: A blank has no pattern export
- **WHEN** `garments/hoodie/` declares `make: blank` and contains a mesh and a spec and no pattern export
- **THEN** parsing accepts, because a sourced blank has no pattern to export

#### Scenario: A blank carries a pattern export
- **WHEN** `garments/hoodie/` declares `make: blank` and a `pattern.dxf` sits beside it
- **THEN** parsing refuses naming the conflict, because the declared method and the artifacts on disk disagree

### Requirement: The parse boundary is total

The system SHALL expose exactly one function converting unknown input into either a `Drop` or a refusal. Downstream code SHALL receive only a parsed `Drop`. There SHALL be no path by which unvalidated input reaches a projection.

#### Scenario: A projection is called with raw input
- **WHEN** a projection function is offered an unparsed object
- **THEN** the call fails to typecheck, because projections accept only the branded parsed type

### Requirement: Canonical serialization is byte-stable

Serializing a parsed drop SHALL produce byte-identical output for equal drops regardless of key insertion order, and SHALL round-trip without loss. The serialized bytes SHALL be the input to the drop's content hash.

#### Scenario: Key order differs
- **WHEN** two drop objects carry identical values in different key order
- **THEN** their serialized bytes are identical and their hashes are equal

### Requirement: Cross-field refusals

The system SHALL refuse a parsed-shape drop that violates any relation between fields, naming the relation that failed:

- `make.shipBy` earlier than `window.closes` plus `make.leadDays`
- `price.amount` below `make.unitCost` multiplied by the margin floor
- artwork placement extending outside the garment's declared printable area
- a colourway absent from the garment's declared material set
- `window.opens` not earlier than `window.closes`

#### Scenario: Ship-by precedes the production lead time
- **WHEN** a drop closes its window on 2026-09-26 with a maker lead time of 60 days and declares `shipBy: 2026-10-01`
- **THEN** parsing refuses naming the ship-by relation and reporting the earliest satisfiable date

#### Scenario: Artwork exceeds the printable area
- **WHEN** artwork placement is 280mm wide on a garment whose printable area is 260mm
- **THEN** parsing refuses naming the printable-area relation and reporting both measurements

### Requirement: Every refusal ships a dirty fixture

Each refusal defined by this capability SHALL have a corresponding fixture under `studio/tests/fixtures/dirty/` that triggers exactly that refusal, and the gate SHALL assert both that every clean fixture parses and that every dirty fixture is refused with its expected path.

#### Scenario: A refusal is weakened
- **WHEN** a cross-field check is removed or loosened
- **THEN** its dirty fixture parses successfully and the gate fails, naming the fixture that should have been refused

### Requirement: A garment declares how it is made

A garment spec SHALL declare `make` as one member of a closed set. A `blank` SHALL name the supplier and the SKU the maker obtains, and SHALL NOT carry a pattern export. A `pattern` SHALL carry a pattern export, and SHALL NOT name a supplier. The two SHALL be a discriminated union such that the derived pattern path is reachable only on the `pattern` variant.

#### Scenario: A projection reads the pattern path without narrowing
- **WHEN** a projection reads `garment.pattern` on a garment of unknown making method
- **THEN** the call fails to typecheck, because the field exists only on the `pattern` variant

#### Scenario: A blank names a supplier
- **WHEN** a garment declares `make: blank` with a supplier and a SKU
- **THEN** the spec parses, and the tech pack states the supplier and SKU in place of a pattern path

#### Scenario: A blank also names a pattern
- **WHEN** a garment spec declares `make: blank` and also declares a supplier and a pattern field
- **THEN** the spec is refused, because the closed object holds no pattern field on that variant

### Requirement: Fit is declared per silhouette

A garment's `fit` SHALL declare a `silhouette` from a closed set together with one measurement row per size in its run. A `top` SHALL carry chest, length and sleeve. A `bottom` SHALL carry waist, inseam and rise. A row SHALL NOT carry a measurement its silhouette does not declare. Adding a silhouette SHALL be an extension of that set and SHALL NOT alter any other field or projection signature.

#### Scenario: A bottom is declared
- **WHEN** `garments/cargo/` declares `silhouette: bottom` with waist, inseam and rise per size
- **THEN** the spec parses, and no sleeve measurement is required

#### Scenario: A bottom carries a sleeve
- **WHEN** a garment declares `silhouette: bottom` and a row carries `sleeve`
- **THEN** the spec is refused, because the row is a closed object for its silhouette

#### Scenario: A silhouette's rows are read
- **WHEN** a projection reads a fit row without narrowing on `silhouette`
- **THEN** the call fails to typecheck, because the row shape is reachable only through the discriminant

