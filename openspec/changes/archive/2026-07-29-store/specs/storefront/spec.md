## ADDED Requirements

### Requirement: Four surfaces

The storefront SHALL consist of exactly four surfaces: index, drop, product and cart. Adding a surface SHALL require a change to this specification.

#### Scenario: A fifth surface is added
- **WHEN** a route is introduced outside the four named surfaces
- **THEN** the surface gate fails, naming the route

### Requirement: Structure derives from the schema

Every region on a surface SHALL correspond to a field or a set of fields on the drop schema. A region with no schema field behind it SHALL be refused.

#### Scenario: A section has no field behind it
- **WHEN** a drop surface declares a region not derivable from any drop field
- **THEN** the structure gate fails, naming the region and reporting that no field backs it

### Requirement: Surfaces are statically generated from drops

Each surface SHALL be generated from `drops/` at build time and revalidated when a drop changes. A surface SHALL NOT author content at request time.

#### Scenario: A drop is edited
- **WHEN** a drop file changes and revalidation runs
- **THEN** the affected surfaces regenerate and their content matches the drop bytes

### Requirement: The product surface carries a garment viewer

The product surface SHALL present the garment as an interactive 3D object using the same mesh from which its renders were produced, and SHALL present fit information against declared body measurements.

#### Scenario: Mesh and renders disagree
- **WHEN** the viewer mesh differs from the mesh recorded in the render job
- **THEN** the viewer gate fails, naming both meshes

#### Scenario: The mesh is unavailable
- **WHEN** the garment mesh cannot load
- **THEN** the surface presents the rendered stills and remains purchasable, with no error text addressed to the reader

### Requirement: Installable with an offline lookbook

The storefront SHALL be installable as a PWA and SHALL present previously visited drop imagery without a network connection.

#### Scenario: The device is offline
- **WHEN** an installed storefront opens a previously visited drop with no connection
- **THEN** its imagery renders from cache, and purchase controls report their unavailability as a value rather than a sentence

### Requirement: Deployment is one command with a measured budget

Deployment SHALL be a single command. The gate SHALL measure the deployed index and product surfaces against a recorded performance budget and fail on regression.

#### Scenario: A budget is exceeded
- **WHEN** a deployed surface exceeds its recorded budget
- **THEN** the gate fails, reporting the measurement, the budget and the difference

### Requirement: Refused surfaces

The storefront SHALL NOT contain an about page, a manifesto, a blog, a newsletter interstitial, or a cookie banner beyond what law requires.

#### Scenario: A refused surface is added
- **WHEN** any of the refused surfaces is introduced
- **THEN** the surface gate fails, naming it
