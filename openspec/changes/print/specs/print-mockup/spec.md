## ADDED Requirements

### Requirement: A composite job is flat and carries no drop vocabulary

A composite job SHALL be a flat, fully-resolved structure produced by TypeScript from a parsed drop and a resolved blank: plate path, artwork path, destination rectangle in pixels, output resolution, and named output paths. It SHALL carry no key drawn from drop vocabulary, so that a job cannot become a second place a drop is described.

#### Scenario: A job is resolved
- **WHEN** a parsed drop and a resolved blank are composed into a job
- **THEN** every path is absolute, every rectangle is in pixels, and every output is named

#### Scenario: A job field is renamed onto drop vocabulary
- **WHEN** a job field takes a name the drop schema uses
- **THEN** the boundary gate fails, naming the field

### Requirement: Composition is deterministic

Identical job bytes SHALL produce byte-identical output. Determinism SHALL hold across two runs on one machine and across differing thread counts. The run hash SHALL derive from the output bytes, never from the job alone.

#### Scenario: A job runs twice
- **WHEN** the same job is composed twice on one machine
- **THEN** every output file is byte-identical and the run hash is unchanged

#### Scenario: Thread count differs
- **WHEN** the same job is composed under two different thread counts
- **THEN** every output file is byte-identical

#### Scenario: The hash derives from the job alone
- **WHEN** a run hash is computed without reading the output bytes
- **THEN** the determinism gate fails, because a hash of the input cannot witness the output

### Requirement: Goldens and staleness

Golden hashes SHALL be committed per fixture, and the gate SHALL compare a fresh composition against them, reporting differing outputs. A still older than its plate or its artwork SHALL count as absent.

#### Scenario: A composition regresses
- **WHEN** composition output differs from its committed golden
- **THEN** the gate fails, naming each differing output

#### Scenario: Artwork is edited and stills are not recomposed
- **WHEN** a drop's artwork is newer than its stills
- **THEN** the stills count as absent, and publication refuses on the unimaged colourway

### Requirement: Composition requires no foreign runtime and no paid service

Composition SHALL run in TypeScript with no interpreter outside the project's own, no network access, and no paid service, so that the gate runs anywhere the repo does.

#### Scenario: The gate runs on a machine with no Blender
- **WHEN** the composite gate runs where no Blender is installed
- **THEN** it composes, compares goldens and reports its result, because no part of this route crosses into Blender

#### Scenario: A network call is introduced
- **WHEN** any part of composition reaches the network
- **THEN** the boundary gate fails, naming the call
