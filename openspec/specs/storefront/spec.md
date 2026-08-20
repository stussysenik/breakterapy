# storefront Specification

## Purpose
TBD - created by archiving change store. Update Purpose after archive.
## Requirements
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

### Requirement: Six surfaces

The storefront SHALL consist of exactly six surfaces: `one` at `/`, `drop` at
`/[drop]`, `seasons` at `/seasons`, `artifacts` at `/artifacts`, `product` at
`/[drop]/[colourway]`, and `cart` at `/cart`. Adding a surface SHALL require a
change to this specification.

#### Scenario: A seventh surface is added
- **WHEN** a route is introduced outside the six named surfaces
- **THEN** the surface gate fails, naming the route

#### Scenario: The drop story is requested
- **WHEN** `/[drop]` is requested for a drop on the roll
- **THEN** the `drop` surface serves its story, window, run and price, and the landing
  is not expanded to carry them

#### Scenario: A closed drop is reached
- **WHEN** a closed drop's card is followed
- **THEN** it resolves to `product` at that drop's first declared colourway, and the
  drop remains reachable as the season index requires

### Requirement: The landing is a card, not an expansion

The `one` surface SHALL render loading, the mark, and the held drop as a card — the
plate, the id, the window and the price with one link into the story. The drop's
story, run and fit SHALL NOT be expanded on the landing; they live on the `drop`
surface. The landing SHALL declare its sections as an ordered list in one module —
`loading`, `mark`, `held`, in that order — each appearing exactly once, each opening
and closing on the declared fold.

#### Scenario: The held drop is served as a card
- **WHEN** the landing is served with an open drop on the roll
- **THEN** the `held` section renders one card with the plate, the id, the window, the
  price and a single link into `/[drop]`, and no story text

#### Scenario: A section is served out of order
- **WHEN** two landing sections are served in an order the list does not declare
- **THEN** the gate fails, naming both sections and the declared positions

#### Scenario: The story returns to the landing
- **WHEN** the landing renders the drop's story, run or fit
- **THEN** the structure gate fails, because the landing's regions are the card's
  fields and nothing else

### Requirement: The page list is declared, ordered and singular

The navigation SHALL declare its pages as an ordered list in one module. The list
SHALL be `drop`, `seasons`, `artifacts`, in that order. The rail SHALL read the list
from that module and the layout gate SHALL assert the served rail against it, reading
the served document on one side and the declared list on the other.

#### Scenario: The rail matches the declaration
- **WHEN** the layout gate measures a surface carrying the rail
- **THEN** the rail renders each declared page exactly once, in declared order

#### Scenario: A page is declared in a second place
- **WHEN** the page list is stated anywhere other than its owning module
- **THEN** the registry gate fails, naming the second declaration

### Requirement: The artifact catalogue is a surface backed by artwork fields

The `artifacts` surface SHALL render one card per drop artwork plate. Each card SHALL
carry the plate at ratio `11`, the drop id at rank `label`, and a metadata row at rank
`micro` in tone `dim` stating activity, season and colourway count. The surface SHALL
serve the screen encode and SHALL NOT serve the print master.

#### Scenario: The catalogue is served
- **WHEN** the `artifacts` surface is served with drops on disk
- **THEN** it renders one card per plate, each backed by `art.src`, `drop.id` and
  `drop.activity`

#### Scenario: The print master reaches the catalogue
- **WHEN** a card resolves `art.master`
- **THEN** the budget gate fails, reporting the measurement against the recorded
  ceiling

### Requirement: The dash rail is chrome and states the current page

The `one`, `drop`, `seasons`, `artifacts` and `product` surfaces SHALL carry a
persistent rail at width `space(6)` with rows at `space(3)`, each row a 16px glyph
beside a rank `micro` noun. The rail SHALL carry the declared pages and the commerce
group — bag count as a value, cart as a command — and SHALL NOT appear on `cart`. The
current page SHALL be read from the pathname and carried as `aria-current` on exactly
one row. No rail string SHALL be second person, an instruction, an explanation, or a
roadmap state.

#### Scenario: The rail is measured
- **WHEN** the layout gate measures the rail on a served surface
- **THEN** its width is 48px, its rows are 24px, every row carries both a glyph and a
  text label, and its strings are a noun, a value or a command of at most two words

#### Scenario: A page is current
- **WHEN** the pathname names a declared page
- **THEN** exactly one rail row carries `aria-current`, and it names that page

#### Scenario: The landing is current
- **WHEN** the pathname is `/`
- **THEN** no nav row carries `aria-current`, because the mark links home and the
  landing is not a row

#### Scenario: A row carries a glyph alone
- **WHEN** a rail row renders an icon with no text label
- **THEN** the chrome gate fails, naming the row

### Requirement: Motion is native and costs no bytes

Section entry SHALL be driven by `animation-timeline: view()` and navigation between
surfaces by `@view-transition`. No motion library SHALL be added. The section-entry
mechanism SHALL register no scroll listener. Both SHALL be disabled under
`prefers-reduced-motion: reduce`.

#### Scenario: A surface budget is measured
- **WHEN** the budget gate measures a served surface
- **THEN** no motion library appears among its bytes, and the surface is under its
  recorded ceiling

#### Scenario: Reduced motion is requested
- **WHEN** the surface is served to a client requesting reduced motion
- **THEN** section entry and view transitions are both inert, and every section is at
  its final state on first paint

#### Scenario: A scroll listener is introduced for entry
- **WHEN** the section-entry mechanism registers a scroll or wheel listener
- **THEN** the source gate fails, asserted by code shape and never by vocabulary

