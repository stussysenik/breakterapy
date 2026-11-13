## MODIFIED Requirements

### Requirement: Four surfaces

The storefront SHALL consist of exactly five surfaces: index, drop, product, cart and design. Adding a surface SHALL require a change to this specification.

#### Scenario: A sixth surface is added
- **WHEN** a route is introduced outside the five named surfaces
- **THEN** the surface gate fails, naming the route

#### Scenario: The design surface is added
- **WHEN** the `/design` route is introduced
- **THEN** the surface gate passes, because `design` is one of the five named surfaces
