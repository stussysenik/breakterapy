## MODIFIED Requirements

### Requirement: The bundle is complete for production

A bundle SHALL contain what the maker obtains the garment by — a pattern export for a `pattern` garment, or the supplier and SKU for a `blank` — together with the spec sheet, colourway materials, per-size quantities, the ship-by date and the maker terms it was validated against. Each SHALL carry the source path it was read from.

#### Scenario: The pattern export is absent
- **WHEN** a `pattern` garment's directory holds no pattern export
- **THEN** bundle production refuses, naming the absent artifact

#### Scenario: The garment is a blank
- **WHEN** the drop's garment declares `make: blank`
- **THEN** the bundle states the supplier and SKU sourced from `garment.blank`, states no pattern path, and traces with no fault
