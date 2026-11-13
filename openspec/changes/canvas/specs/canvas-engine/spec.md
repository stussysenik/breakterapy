## ADDED Requirements

### Requirement: One engine renders both surfaces

The canvas SHALL be a single engine that renders a `Scene` (a typed, serializable composition model) and SHALL serve both the studio-authoring surface and the public `/design` surface. The two surfaces SHALL differ only in their output path and chrome, not in the engine that renders them.

#### Scenario: The same scene renders on both surfaces
- **WHEN** an identical `Scene` is opened on the studio surface and on `/design`
- **THEN** the rendered composition is visually identical and the export produces byte-identical output, because both run the same engine on the same scene.

#### Scenario: A second engine is introduced
- **WHEN** a second canvas runtime is added that renders the same scene model
- **THEN** the boundary gate fails, naming the duplicate, because one scene model carries the truth and one engine renders it.

### Requirement: The live canvas is a real-time p5 drawing tool

The `/design` and studio surfaces SHALL render the scene with a p5.js instance in real time. The live canvas SHALL support freehand stroke drawing, text layers, placed SVG decorations, layer ordering, and transform (translate/rotate/scale) per layer. The live canvas MAY animate; animation is a feature of the live view and is explicitly out of the determinism gate's scope.

#### Scenario: A stroke is drawn
- **WHEN** the user drags on the canvas with the brush tool active
- **THEN** a stroke layer is added to the scene at the correct position and renders on the live canvas within one frame.

#### Scenario: A layer is transformed
- **WHEN** the user selects a layer and drags a transform handle
- **THEN** the layer's translate/rotate/scale updates live and the rendered composition reflects the change continuously.

#### Scenario: The live canvas animates
- **WHEN** a scene carries an animated decoration
- **THEN** the live canvas plays the motion, and no determinism assertion is applied to the live frames.

### Requirement: The export path is deterministic and p5-free

The export path SHALL render a `Scene` to a print-ready artifact via a pure function `renderComposition(scene, seed)` that imports no p5, reaches no system clock, and touches no network. Identical `Scene` bytes with identical `seed` SHALL produce byte-identical output. The export path SHALL use a seeded PRNG for all stochastic rendering (chalk grain, hand-drawn stroke jitter).

#### Scenario: The same scene exports twice
- **WHEN** a scene is exported twice with the same seed
- **THEN** the two output files are byte-identical and the export hash is unchanged.

#### Scenario: The export path imports p5
- **WHEN** any module in the export path imports or dynamically requires p5
- **THEN** the boundary gate fails, naming the import, because the export path is the deterministic surface and p5 is the nondeterministic one.

#### Scenario: The export path reaches the clock or network
- **WHEN** the export path reads a system clock or opens a network connection
- **THEN** the boundary gate fails, naming the call.

### Requirement: Chalk and hand-drawn look is a seeded filter stack

The chalk/comic appearance SHALL be produced by a declared filter stack: an SVG `feTurbulence`/`feDisplacementMap` pair for paper/chalk grain and a seeded per-point jitter on every stroke for the hand-drawn wobble. The filter parameters (`roughness`, `grain`, `jitter`) SHALL be declared values on the typed scale, not raw numbers. The same stack is used by the live canvas and the export path so the saved artifact matches what the user saw (motion aside).

#### Scenario: Export matches the live view
- **WHEN** a still preview is rendered of a non-animating scene
- **THEN** it is visually identical to the live canvas at that frame, because both run the same filter stack on the same scene.

#### Scenario: A filter parameter is authored off the scale
- **WHEN** a roughness/grain/jitter value is used that the typed scale does not declare
- **THEN** `lint.sh` refuses it, naming the file, line and literal.

### Requirement: The scene is the single source of truth

A composition SHALL be fully described by a typed `Scene` (blank id, ordered layers, each layer's kind/artwork/transform/text/seed). The live canvas mutates one `Scene`; the export path reads one `Scene`; persistence serializes one `Scene`. There is no pixel buffer that outlives the scene — a flattened image cannot be the source of a later edit.

#### Scenario: A design is reloaded
- **WHEN** a saved `Scene` is reopened
- **THEN** every layer is editable again, because the vector scene was persisted, not a flattened bitmap.

#### Scenario: A flattened bitmap is loaded as a scene
- **WHEN** a user drops a PNG/SVG-flattened file onto the canvas
- **THEN** it is accepted as a single raster layer, not reinterpreted as editable vector layers, and the scene records it as an opaque bitmap layer.

### Requirement: Export produces a print master and a screen preview

The export path SHALL write a vector SVG print master sized to the blank's printable area at the `print` change's dpi floor (DPI_FLOOR, `studio/schema/enums.ts`) and SHALL derive a PNG screen preview from the same render for cart/preview use. The SVG is the artifact the studio path drops into `art/`; the PNG is the raster the customer path shows in the cart.

#### Scenario: Studio export
- **WHEN** the studio surface exports a scene
- **THEN** a print-master SVG is written to `art/<name>.svg` at the placement dpi and a preview PNG beside it.

#### Scenario: Customer export
- **WHEN** the `/design` surface exports a scene
- **THEN** a preview PNG is produced and a cart line is composed from the scene, the print master, and the chosen blank/colourway/size.

### Requirement: The canvas chrome is dense and neutral; the composition carries the voice

The panels, controls and type around the canvas SHALL be dense, achromatic, neutral chrome per the working agreement (11/12/14px, 24px rows, 8px gutters, 1px hairline). The chalk/comic/brutalist register lives in the *composition the user builds*, not in the tool around it. The canvas SHALL NOT contain an about page, a manifesto, or explanatory prose about what the tool is for.

#### Scenario: A prose explanation is added to the canvas chrome
- **WHEN** a sentence explaining the tool is added to a panel
- **THEN** the structure gate fails, naming the region, because the surface is the tool and needs no caption (D16).

#### Scenario: A control is rendered without a label
- **WHEN** an icon is used as a control without a text label
- **THEN** the lint fails, naming the control, because every icon carries a noun (labeled-density rule).
