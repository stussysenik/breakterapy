## MODIFIED Requirements

### Requirement: Three surfaces

The storefront SHALL consist of exactly three surfaces: `one` at `/`, `product` at `/[drop]/[colourway]`, and `cart` at `/cart`. Adding a surface SHALL require a change to this specification.

#### Scenario: A fourth surface is added
- **WHEN** a route is introduced outside the three named surfaces
- **THEN** the surface gate fails, naming the route

#### Scenario: The removed drop route is requested
- **WHEN** `/[drop]` is requested for a drop whose window is open
- **THEN** the request resolves to `/` at that drop's section, and no separate drop surface is served

#### Scenario: A closed drop is reached
- **WHEN** a closed drop's card is followed
- **THEN** it resolves to `product` at that drop's first declared colourway, and the drop remains reachable as the season index requires

## ADDED Requirements

### Requirement: The section list is declared, ordered and singular

The `one` surface SHALL declare its sections as an ordered list in one module. The list SHALL be `loading`, `mark`, `drop`, `roll`, `artifacts`, in that order. Each section SHALL appear exactly once. The layout gate SHALL assert order as well as presence, reading the served document against the declared list rather than against markup order.

#### Scenario: The served order matches the declaration
- **WHEN** the layout gate measures the served `one` surface
- **THEN** the sections appear in declared order, each exactly once, each opening and closing on the declared fold

#### Scenario: A section is served out of order
- **WHEN** two sections are served in an order the list does not declare
- **THEN** the gate fails, naming both sections and the declared positions

#### Scenario: A section is declared in a second place
- **WHEN** the section list is stated anywhere other than its owning module
- **THEN** the registry gate fails, naming the second declaration

### Requirement: The artifact catalogue is a section backed by artwork fields

The `artifacts` section SHALL render one card per drop artwork plate. Each card SHALL carry the plate at ratio `11`, the drop id at rank `label`, and a metadata row at rank `micro` in tone `dim` stating activity, season and colourway count. The section SHALL serve the screen encode and SHALL NOT serve the print master. The catalogue SHALL NOT be a route.

#### Scenario: The catalogue is served
- **WHEN** the `one` surface is served with drops on disk
- **THEN** the `artifacts` section renders one card per plate, each backed by `art.src`, `drop.id` and `drop.activity`

#### Scenario: The catalogue is made a route
- **WHEN** a route is introduced serving the catalogue on its own
- **THEN** the surface gate fails, naming the route, because the count is three

#### Scenario: The print master reaches the catalogue
- **WHEN** a card resolves `art.master`
- **THEN** the budget gate fails, reporting the measurement against the index ceiling

### Requirement: The dash rail is chrome and states the current section

The `one` and `product` surfaces SHALL carry a persistent rail at width `space(6)` with rows at `space(3)`, each row a 16px glyph beside a rank `micro` noun. The rail SHALL list the declared sections and the commerce group. The current section SHALL be carried as `aria-current`, and SHALL change as the surface scrolls. No rail string SHALL be second person, an instruction, an explanation, or a roadmap state.

#### Scenario: The rail is measured
- **WHEN** the layout gate measures the rail on a served surface
- **THEN** its width is 48px, its rows are 24px, every row carries both a glyph and a text label, and its strings are a noun, a value or a command of at most two words

#### Scenario: The surface is scrolled
- **WHEN** the surface scrolls from one section into the next
- **THEN** exactly one rail row carries `aria-current`, and it names the section occupying the viewport

#### Scenario: A row carries a glyph alone
- **WHEN** a rail row renders an icon with no text label
- **THEN** the chrome gate fails, naming the row

### Requirement: Motion is native and costs no bytes

Section entry SHALL be driven by `animation-timeline: view()` and navigation between surfaces by `@view-transition`. No motion library SHALL be added. The section-entry mechanism SHALL register no scroll listener. Both SHALL be disabled under `prefers-reduced-motion: reduce`.

#### Scenario: The index budget is measured
- **WHEN** the budget gate measures the served `one` surface
- **THEN** no motion library appears among its bytes, and the surface is under its recorded ceiling

#### Scenario: Reduced motion is requested
- **WHEN** the surface is served to a client requesting reduced motion
- **THEN** section entry and view transitions are both inert, and every section is at its final state on first paint

#### Scenario: A scroll listener is introduced for entry
- **WHEN** the section-entry mechanism registers a scroll or wheel listener
- **THEN** the source gate fails, asserted by code shape and never by vocabulary
