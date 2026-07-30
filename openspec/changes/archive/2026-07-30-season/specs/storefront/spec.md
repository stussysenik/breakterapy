## ADDED Requirements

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
