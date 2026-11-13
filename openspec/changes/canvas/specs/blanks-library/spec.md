## ADDED Requirements

### Requirement: A blank is a licensed, multi-view SVG silhouette

A blank SHALL be a garment silhouette the canvas draws on, represented as a set of clean SVG outlines — one per view (front, back, side) — plus a declared printable-area rectangle in the blank's local coordinates. A blank SHALL carry a recorded source and licence. A blank whose licence does not permit commercial resale SHALL be refused by name, because a printed garment is a commercial product.

#### Scenario: A CC0 blank is added
- **WHEN** a blank is committed with a CC0 or public-domain source recorded
- **THEN** the licence gate passes and the blank resolves in the canvas.

#### Scenario: A non-commercial blank is added
- **WHEN** a blank is committed under a non-commercial or "free vector" licence
- **THEN** the licence gate fails, naming the blank and the licence, and the blank does not resolve.

#### Scenario: A blank is added with no licence recorded
- **WHEN** a blank ships without a source or licence field
- **THEN** the licence gate fails, naming the blank, because a blank with no grant cannot be printed on a sold garment.

### Requirement: A blank covers the views the canvas needs

A blank SHALL ship at minimum a front view; back and side views SHALL be declared where the source provides them. A blank that declares a view SHALL ship the SVG for that view; a blank that does not declare a view SHALL render the front view with a "view not available" state rather than a wrong silhouette.

#### Scenario: Front and back are available
- **WHEN** a blank declares front and back views
- **THEN** the canvas offers a control to switch between them and each renders its own SVG.

#### Scenario: Only a front view exists
- **WHEN** a blank declares only a front view
- **THEN** the back/side options are unavailable and the canvas renders the front silhouette, with no placeholder silhouette standing in for a missing view.

### Requirement: The printable area is a declared rectangle

Each blank SHALL declare a printable-area rectangle (x, y, w, h) in the blank's local coordinates. The canvas SHALL scale the scene's artwork into this rectangle on export, and SHALL show the rectangle as a non-printing guide on the live canvas. The rectangle SHALL match the `print` change's `plate.area` model so a canvas export feeds the same placement math a drop's artwork does.

#### Scenario: Artwork is placed for print
- **WHEN** a scene is exported
- **THEN** the artwork is scaled into the blank's printable rectangle at DPI_FLOOR, the same route the `print` composite uses.

#### Scenario: The guide is visible but not printed
- **WHEN** the live canvas renders
- **THEN** the printable-area guide is visible to the author but is absent from the exported SVG, because it is a guide, not artwork.

### Requirement: Blanks are sourced, not invented

A blank SHALL be built from a real silhouette the source provides, traced or cleaned from the licensed asset. A blank authored from whole cloth with no source SHALL be refused. The tree does not author garment silhouettes — the user and the maker do (Parked, per the working agreement); the tree only resolves them from disk (L9).

#### Scenario: A blank is committed without a source file
- **WHEN** a blank has no corresponding asset in the blanks directory
- **THEN** the resolution gate fails, naming the blank, the same way `resolveGarment` names a missing plate.

### Requirement: The blank library starts from free CC0/public-domain sets

The first blanks SHALL be sourced from CC0 or public-domain sets (Wikimedia Commons, freesvg.org public-domain collection) and SHALL cover at minimum a tee, a hoodie, and a sweatshirt, each with a front view. The set is additive — a blank is added, never removed — and a blank is added only with a recorded source and licence.

#### Scenario: The three starter blanks resolve
- **WHEN** the canvas loads its blank catalogue
- **THEN** tee, hoodie and sweatshirt blanks are available, each with a front view, a printable rectangle, and a recorded CC0 source.

#### Scenario: A blank is removed from the library
- **WHEN** a blank is deleted after a scene referenced it
- **THEN** the scene still records the blank id and the gate names the missing blank on load, rather than the scene silently falling back to a different silhouette.
