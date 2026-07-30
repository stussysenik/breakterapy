## MODIFIED Requirements

### Requirement: A garment directory owes the artifacts its making method uses

A drop's `garment` field SHALL name a directory under `garments/` containing a garment spec, and the artifacts the spec's declared making method uses: a `pattern` garment SHALL owe a mesh and a pattern export, and a `blank` garment SHALL owe neither. Parsing SHALL refuse a drop whose garment directory is absent, incomplete for its declared making method, or contradicted by an artifact its method does not use.

#### Scenario: A pattern garment is missing its mesh
- **WHEN** a garment declares `make: pattern` and its directory holds no `model.glb`
- **THEN** parsing refuses naming the absent artifact, and the drop cannot reach the tech pack projection

#### Scenario: A blank garment has no mesh
- **WHEN** a garment declares `make: blank` and its directory holds no `model.glb`
- **THEN** the garment resolves, because a blank is bought rather than cut and has no mesh to export

#### Scenario: A blank garment carries a pattern export
- **WHEN** a garment declares `make: blank` and its directory holds `pattern.dxf`
- **THEN** parsing refuses naming the conflict, because the declared method and the artifacts on disk disagree

### Requirement: Artwork is refused outside the printable area

Parsing SHALL refuse a drop whose artwork placement extends outside the printable area declared by its garment, reporting both measurements.

#### Scenario: Artwork exceeds the printable area
- **WHEN** artwork placement is 280mm wide on a garment whose printable area is 260mm
- **THEN** parsing refuses naming the printable-area relation and reporting both measurements

#### Scenario: The print master is below the dpi floor
- **WHEN** a drop's print master resolves to fewer pixels than the dpi floor requires at its placement width
- **THEN** parsing refuses, reporting the placement width in millimetres, the master's pixel width, the resulting dpi and the floor

## ADDED Requirements

### Requirement: A blank owes a plate per colourway per view

A `blank` garment SHALL declare one photographic plate per colourway per view, resolved from disk, and SHALL locate the printable area on each plate in pixels. A plate the spec names and disk does not hold SHALL be refused by name. The plate SHALL resolve as a garment artifact through the same resolution as the pattern export, and SHALL NOT be declared in a second registry.

#### Scenario: A declared plate is absent
- **WHEN** a blank declares colourways `bone` and `ink` and the `ink` front plate is not on disk
- **THEN** resolution refuses naming the absent plate and the colourway that owes it

#### Scenario: The printable area falls outside its plate
- **WHEN** a plate locates a printable area whose rectangle extends past the plate's own pixel bounds
- **THEN** resolution refuses, reporting the located rectangle and the plate dimensions

#### Scenario: A plate is declared in a registry of its own
- **WHEN** a plate path is resolved from anywhere other than the garment directory
- **THEN** the registry gate fails, naming the second registry

### Requirement: The artwork plate is a screen encode and a print master

A drop's artwork SHALL resolve to two files: a screen encode carried by the storefront, and a print master carried by the tech pack. Neither SHALL substitute for the other. The dpi floor SHALL be declared as one value in one module.

#### Scenario: The tech pack is composed
- **WHEN** a bundle is composed for a maker
- **THEN** it carries the print master and states its dpi at the placement width, and the screen encode does not appear in it

#### Scenario: The storefront serves artwork
- **WHEN** an editorial surface serves a drop's artwork
- **THEN** it serves the screen encode, measured against that surface's ceiling

#### Scenario: One file is offered for both jobs
- **WHEN** a drop names the same file as its screen encode and its print master
- **THEN** parsing refuses, because a file sized to a page ceiling cannot also clear a print floor

### Requirement: The making method selects the imaging route

The imaging route SHALL be selected by `garment.make` and by nothing else. A `blank` SHALL be imaged by composition; a `pattern` SHALL be imaged by render. No flag, argument or configuration value SHALL select between them, and no surface SHALL choose.

#### Scenario: A blank is imaged
- **WHEN** a drop's garment declares `make: blank`
- **THEN** its stills are composited, and no render job is resolved for it

#### Scenario: A pattern garment is imaged
- **WHEN** a drop's garment declares `make: pattern`
- **THEN** a render job is resolved for it, unchanged from before this capability

#### Scenario: A route is selected by something else
- **WHEN** any code path selects an imaging route from a flag, an argument, an environment value or the presence of a file
- **THEN** the route gate fails, naming the selector
