## ADDED Requirements

### Requirement: Vendor types stop at the boundary

Storefront modules SHALL depend only on the adapter interface. No vendor SDK type SHALL appear in the signature of any module outside `store/lib/commerce/`.

#### Scenario: A vendor type leaks
- **WHEN** a storefront component imports a Shopify type directly
- **THEN** the boundary gate fails, naming the file and the imported symbol

### Requirement: A second implementation proves the seam

The interface SHALL be satisfiable by a second implementation that compiles without modifying any storefront file.

#### Scenario: A fixture adapter is compiled
- **WHEN** an in-memory fixture adapter is substituted for the Shopify implementation
- **THEN** the storefront compiles and its tests pass with no storefront file changed

### Requirement: Catalog projection is one-way

Publication SHALL project `drops/` into the vendor catalog. The system SHALL NOT read vendor catalog values back into the repository, and SHALL overwrite any vendor value that differs from the drop.

#### Scenario: A price is edited in the vendor admin
- **WHEN** the vendor catalog holds a price differing from the drop
- **THEN** the next publication overwrites it and the gate reports the correction, treating the vendor value as a defect

### Requirement: Cart is server-authoritative

Cart state SHALL be owned by the commerce backend. Client state SHALL be a projection of the server cart and SHALL NOT be treated as authoritative for line items, quantities or totals.

#### Scenario: Client and server disagree
- **WHEN** a client-held quantity differs from the server cart after a mutation
- **THEN** the server value replaces the client value, and no total is computed from client state

### Requirement: Checkout is a handoff

The system SHALL transfer the buyer to the commerce backend's hosted checkout. It SHALL NOT collect, transmit, log or store card data at any point.

#### Scenario: A payment field is introduced
- **WHEN** a form field capable of accepting a card number is added to any storefront surface
- **THEN** the checkout gate fails, naming the field

### Requirement: Pre-order obligations are drop data

For a drop whose window opens before its garment exists, the system SHALL surface the stated ship-by date at the point of sale, SHALL surface the withdrawal right, and SHALL record capture timing. These values SHALL derive from the drop, never from vendor configuration.

#### Scenario: A pre-order drop reaches its product surface
- **WHEN** a drop with a future `make.shipBy` is published
- **THEN** the ship-by date and withdrawal right are present on the surface, and both read from the drop

#### Scenario: The ship-by date is absent from the surface
- **WHEN** a pre-order surface renders without the stated delivery date
- **THEN** the gate fails, naming the surface and the missing obligation

### Requirement: No gate requires a paid plan

Every gate in this capability SHALL pass against a development store or a fixture adapter.

#### Scenario: The gate runs with no paid account
- **WHEN** the commerce gate runs against a development store
- **THEN** it completes without requiring a paid plan, and reports that live payment capture is unproven
