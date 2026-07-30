# agent-legibility Specification

## Purpose
TBD - created by archiving change agentic. Update Purpose after archive.
## Requirements
### Requirement: Structured data is emitted from the drop

Structured product data SHALL be generated from the parsed drop that produced the surface. It SHALL NOT be authored, templated separately, or maintained by hand.

#### Scenario: Structured data is hand-authored
- **WHEN** structured data is written independently of the drop
- **THEN** the source gate fails, naming the surface and reporting that it carries an independent source of truth

### Requirement: Structured data and surface agree

For every product surface, the emitted price, availability, size set and ship-by date SHALL equal the values rendered on that surface. A mismatch SHALL fail the build.

#### Scenario: Price disagrees
- **WHEN** structured data advertises a price the surface does not render
- **THEN** the parity gate fails, reporting both values and the field

#### Scenario: Availability disagrees
- **WHEN** a drop's window has closed but structured data still reports availability
- **THEN** the parity gate fails, naming the field and the window state

### Requirement: The feed derives from the same source

Any product feed SHALL be generated from the same parsed drops as the surfaces, and SHALL be regenerated whenever a drop changes.

#### Scenario: A drop changes
- **WHEN** a drop's price changes and the build runs
- **THEN** the feed reflects the new price, and a stale feed fails the freshness check

### Requirement: Shopping capability is not reimplemented

This capability SHALL emit data only. It SHALL NOT implement product search, cart, or checkout for agents.

#### Scenario: A cart endpoint is added
- **WHEN** an agent-facing cart endpoint is introduced here
- **THEN** the boundary gate fails, naming the surface that already provides it

