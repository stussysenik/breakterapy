# storefront Specification

## Purpose
TBD - created by archiving change store. Update Purpose after archive.
## Requirements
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

### Requirement: The fit region states the measures its silhouette declares

The `fit` region SHALL render one row per size the drop runs, carrying the measurements the garment's silhouette declares. The region SHALL NOT render a measurement absent from that silhouette, and SHALL NOT add or rename a region to carry one.

#### Scenario: A bottom is served
- **WHEN** a drop's garment declares `silhouette: bottom`
- **THEN** the `fit` region renders waist, inseam and rise per size, and no sleeve value appears on the surface

#### Scenario: A top is served
- **WHEN** a drop's garment declares `silhouette: top`
- **THEN** the `fit` region renders chest, length and sleeve per size, unchanged from before this capability

### Requirement: The roll is indexed by season

The index SHALL group the roll by year and season, derived from the drop id and `window`, ordered newest first. A closed season SHALL remain present and SHALL state that it is closed.

#### Scenario: Two seasons are on disk
- **WHEN** the roll holds drops in more than one season
- **THEN** the index renders one group per season, each labelled with its year, newest first

#### Scenario: A season has closed
- **WHEN** a drop's `window.closes` is in the past
- **THEN** its group renders with a closed state and remains reachable, and its drop surface still serves

#### Scenario: The season cannot be derived
- **WHEN** a drop id does not parse as `season-name`
- **THEN** the schema refuses it, and no index-time fallback assigns a season

### Requirement: A fold is a declared value

The typed scale SHALL declare the fold every section boundary lands on. A section SHALL NOT begin or end at a value the scale does not hold.

#### Scenario: A section is authored off the fold
- **WHEN** a surface opens a section at a value that is not a declared fold
- **THEN** `store/lint.sh` refuses it, naming the file, the line and the literal

#### Scenario: The measured surface is checked
- **WHEN** the layout gate measures a served editorial surface
- **THEN** every section boundary lands on a declared fold, and a boundary that does not fails the gate naming the section

### Requirement: Scroll is interpolated on editorial surfaces only

Editorial surfaces SHALL interpolate scroll. Chrome surfaces SHALL scroll natively, and no surface SHALL replace the scrollbar or intercept keyboard scroll.

#### Scenario: The cart is scrolled
- **WHEN** the cart surface is scrolled
- **THEN** scroll is native, and no interpolation is applied

#### Scenario: Keyboard scroll is used
- **WHEN** a user scrolls with the keyboard or with assistive technology
- **THEN** native scroll behaviour and focus order are preserved on every surface

### Requirement: The garment region has two declared states

The garment region SHALL declare a mesh state and a placement state, and SHALL render whichever the drop resolves. The placement state SHALL NOT be presented as an absence.

#### Scenario: The garment has a mesh
- **WHEN** the resolved garment has `model.glb` on disk
- **THEN** the region renders the mesh state

#### Scenario: The garment has no mesh
- **WHEN** no mesh exists for the resolved garment
- **THEN** the region renders the placement state — the printable area at its true ratio with the artwork placement inside it — and the gate asserts the region is present and backed, not that it is empty

