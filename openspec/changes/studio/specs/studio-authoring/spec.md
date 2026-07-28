## ADDED Requirements

### Requirement: One registry yields both surfaces

Each command SHALL be defined once and SHALL yield both an MCP tool and a CLI verb from that single definition. A command SHALL NOT exist on one surface only.

#### Scenario: A command is added
- **WHEN** a new command is registered
- **THEN** it is callable over MCP and from the CLI with identical arguments and identical effect, with no second implementation

### Requirement: No path skips the gates

Every command that writes SHALL run the same gates a hand edit would trigger. There SHALL be no argument, flag or environment variable that bypasses refusal.

#### Scenario: A bypass flag is introduced
- **WHEN** a command accepts a flag that skips gate execution
- **THEN** the registry gate fails, naming the command and the flag

### Requirement: Publication refuses on any failing gate

`drop.publish` SHALL refuse while any gate for that drop fails, and SHALL report each failing gate by name.

#### Scenario: A colourway is unrendered
- **WHEN** publication is attempted for a drop whose second colourway has no fresh renders
- **THEN** publication refuses, naming the freshness gate and the colourway, and nothing reaches the commerce backend

### Requirement: The studio authors and does not sell

This capability SHALL NOT expose product search, cart, or checkout tools. Shopping capability belongs to the commerce backend's own agent surface.

#### Scenario: A shopping tool is added
- **WHEN** a cart or product-search tool is registered in the studio server
- **THEN** the boundary gate fails, naming the tool and the surface that already owns it

### Requirement: Commands are bounded in what they write

A command SHALL write only within `drops/`, `garments/` and `bin/`. It SHALL NOT modify specs, records, gates or the working agreement.

#### Scenario: A command writes outside its bounds
- **WHEN** a command attempts to modify a file under `openspec/` or `DOCS/`
- **THEN** the write is refused and the command fails, naming the path

### Requirement: Maker quotation records rather than decides

`maker.quote` SHALL record a maker's terms — unit cost, minimum quantity, lead days — as data a drop can be validated against. It SHALL NOT select a maker or accept terms.

#### Scenario: Terms are recorded
- **WHEN** maker terms are recorded and a drop is validated against them
- **THEN** the ship-by and margin refusals evaluate against those terms, and no maker selection occurs
