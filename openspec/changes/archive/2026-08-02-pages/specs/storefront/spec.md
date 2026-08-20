## RENAMED Requirements

- FROM: `### Requirement: Four surfaces`
- TO: `### Requirement: Six surfaces`

## MODIFIED Requirements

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

## ADDED Requirements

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
