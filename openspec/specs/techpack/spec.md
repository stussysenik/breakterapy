# techpack Specification

## Purpose
TBD - created by archiving change techpack. Update Purpose after archive.
## Requirements
### Requirement: Every field traces to a source

Each value in a tech pack bundle SHALL derive from a drop field, a garment artifact, or recorded maker terms. No value SHALL be authored inside the bundle.

#### Scenario: A hand-authored value appears
- **WHEN** a bundle contains a value with no traceable source
- **THEN** the provenance gate fails, naming the field

### Requirement: Quantities derive from cleared orders

Per-size quantities SHALL be computed from pre-orders whose payment has cleared. Forecasts, intents, unpaid reservations and abandoned carts SHALL NOT contribute.

#### Scenario: An unpaid reservation exists
- **WHEN** a size holds three cleared orders and two unpaid reservations
- **THEN** the bundle records three for that size

### Requirement: The bundle refuses below minimum quantity

The system SHALL refuse to produce a bundle whose total quantity falls below the maker's recorded minimum, reporting the shortfall per size.

#### Scenario: The run is short
- **WHEN** cleared orders total 38 against a minimum of 50
- **THEN** bundle production refuses, reporting a shortfall of 12 and its distribution across sizes

### Requirement: The bundle is complete for production

A bundle SHALL contain what the maker obtains the garment by — a pattern export for a `pattern` garment, or the supplier and SKU for a `blank` — together with the spec sheet, colourway materials, per-size quantities, the ship-by date and the maker terms it was validated against. Each SHALL carry the source path it was read from.

#### Scenario: The pattern export is absent
- **WHEN** a `pattern` garment's directory holds no pattern export
- **THEN** bundle production refuses, naming the absent artifact

#### Scenario: The garment is a blank
- **WHEN** the drop's garment declares `make: blank`
- **THEN** the bundle states the supplier and SKU sourced from `garment.blank`, states no pattern path, and traces with no fault

### Requirement: Bundles are deterministic

Regenerating a bundle for an unchanged drop and an unchanged order set SHALL produce byte-identical output.

#### Scenario: A bundle is regenerated
- **WHEN** the same drop and order set are bundled twice
- **THEN** the outputs are byte-identical and their hashes are equal

