## ADDED Requirements

### Requirement: The render job is flat and fully resolved

TypeScript SHALL resolve a parsed drop into a render job in which every path is absolute, every material is concrete, and every frame is named. The job SHALL contain no drop vocabulary — no drop id semantics, no window, no price, no maker.

#### Scenario: A job is produced
- **WHEN** a parsed drop with two colourways is resolved
- **THEN** the job names every output frame for both colourways with resolved mesh, texture and material values, and contains no field requiring further interpretation

### Requirement: Blender consumes only the job

The Blender entry script SHALL read exactly one job file and write exactly the frames that job names. It SHALL NOT read `drops/`, `garments/`, the schema, or any project record, and SHALL NOT compute any value the job did not already resolve.

#### Scenario: The boundary is crossed
- **WHEN** the Blender script is changed to read a file under `drops/`
- **THEN** the boundary gate fails, naming the read, because the carve-out permits frame production only

### Requirement: Rendering is deterministic

Identical job bytes SHALL produce byte-identical frames. The pipeline SHALL fix every source of nondeterminism it controls — sampling seed, denoiser, thread-count-dependent output and timestamp metadata.

#### Scenario: The same job runs twice
- **WHEN** a job is rendered twice on the same machine
- **THEN** every output frame is byte-identical and the run hashes are equal

#### Scenario: Thread count differs
- **WHEN** the same job renders with a different thread count
- **THEN** output frames remain byte-identical

### Requirement: Golden hashes catch regression

Each render fixture SHALL carry a committed hash of its expected frames. The gate SHALL compare a fresh render against that hash and fail on mismatch, reporting which frames differ.

#### Scenario: A pipeline change alters output
- **WHEN** a lighting value changes and a fixture re-renders
- **THEN** the gate fails naming the differing frames, and the hash is updated only as a deliberate act recorded in the change

### Requirement: Stale renders are not present

A colourway's renders SHALL be considered absent when any output frame is older than the artwork or the garment mesh it derives from. A projection depending on renders SHALL refuse rather than use stale frames.

#### Scenario: Artwork is edited after rendering
- **WHEN** artwork is modified and no re-render has run
- **THEN** the freshness gate reports the colourway as unrendered and the drop cannot publish

### Requirement: The gate is self-contained

Rendering SHALL run headless, without network access, and without any paid service. When Blender is absent, the gate SHALL fail naming the missing dependency rather than skipping.

#### Scenario: Blender is not installed
- **WHEN** the render gate runs on a machine without Blender
- **THEN** it fails naming Blender, and does not report the render gate as passing or skipped
