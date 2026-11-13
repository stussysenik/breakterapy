## ADDED Requirements

### Requirement: A design is persistable and reloadable as a scene

A composition SHALL be serializable to a JSON `Scene` and restorable from it without loss. The customer path SHALL persist scenes to localStorage by id; the studio path SHALL persist by writing the exported print master to `art/`. A scene with no record of persistence SHALL not exist — an unsaved scene lives only in memory and is reported as unsaved.

#### Scenario: A customer saves a design
- **WHEN** the user saves on `/design`
- **THEN** the scene JSON is written to localStorage under a design id and the design appears in a "saved" list.

#### Scenario: A customer reloads a design
- **WHEN** the user opens a saved design id
- **THEN** the scene is deserialized from localStorage and every layer is editable again.

#### Scenario: A studio design is exported
- **WHEN** the studio surface exports
- **THEN** a print-master SVG is written to `art/<name>.svg` and the scene is recorded as the source of that file.

### Requirement: The studio output path feeds a drop

The studio surface SHALL export a print-master SVG that conforms to the `print` change's `art.master` shape (print-resolution, sized to the placement, distinct from the screen encode). The exported file SHALL be referenceable as a drop's artwork source so a composed tee becomes a publishable drop without re-authoring.

#### Scenario: A composed artwork becomes a drop's master
- **WHEN** the studio exports a scene named `aw26-catharsis`
- **THEN** `art/aw26-catharsis.svg` exists at print resolution and a drop can reference it as `art.master` and pass the `print` resolution gate.

### Requirement: The customer output path produces a cart line

The `/design` surface SHALL compose a cart line from the scene, the print-master SVG, and the customer's blank/colourway/size choices. The line SHALL be typed against the commerce adapter's line-item shape. The commerce adapter's custom-garment fulfillment is not built in this change; the adapter SHALL refuse a custom line it cannot route rather than silently dropping it.

#### Scenario: A customer adds a custom tee to cart
- **WHEN** the user exports on `/design` with a blank, colourway and size chosen
- **THEN** a cart line is produced carrying the scene id, the print master, and the chosen options, and the cart renders it.

#### Scenario: The adapter cannot fulfill a custom line
- **WHEN** a custom cart line is produced and the commerce adapter has no fulfillment route for it
- **THEN** the adapter refuses the line by name at the boundary, rather than accepting it and silently failing later.

### Requirement: A design carries the choices that define the garment

A design record SHALL carry, at minimum: the scene id, the blank id, the colourway, the size, and the print-master path. A design that is missing any of these SHALL be reported as incomplete and SHALL NOT produce a cart line. The colourway and size SHALL be drawn from the blank's declared run, not free-typed.

#### Scenario: A design is missing a size
- **WHEN** the user attempts to add to cart without a size
- **THEN** the surface reports "size not chosen" as a value and does not produce a cart line.

#### Scenario: An off-run colourway is chosen
- **WHEN** the user picks a colourway the blank does not declare
- **THEN** the choice is unavailable in the control, because colourways are a closed enum (working agreement).

### Requirement: Saved designs are inspectable as data

A saved design SHALL be representable as a flat record a machine can read (the scene JSON plus its choices), so the same projection that feeds JSON-LD and the product feed for drops can extend to custom designs without a second source of truth. A custom design that carries its own source of truth apart from its scene SHALL be refused.

#### Scenario: A custom design is fed
- **WHEN** the product feed is generated
- **THEN** a custom design is representable from its scene and choices alone, the same route a drop's feed entry is derived from.
