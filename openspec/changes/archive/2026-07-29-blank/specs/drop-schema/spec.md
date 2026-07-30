## MODIFIED Requirements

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

## ADDED Requirements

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
