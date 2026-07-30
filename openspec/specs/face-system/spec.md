# face-system Specification

## Purpose
TBD - created by archiving change face. Update Purpose after archive.
## Requirements
### Requirement: The token source is the only origin of values

All space, size, colour, radius, hairline and duration values SHALL originate from one token source. The UnoCSS rule set SHALL be generated from that source rather than authored alongside it.

#### Scenario: A value is authored outside the source
- **WHEN** a component declares a colour as a hex literal
- **THEN** `lint.sh` refuses, naming the file, the line and the literal

#### Scenario: The rule set drifts from the source
- **WHEN** a token is renamed in the source and the generated rules are not regenerated
- **THEN** the gate detects the mismatch and fails, because the rule set is compared against a fresh emission

### Requirement: One lattice

Every margin, padding, gap and control dimension SHALL be a multiple of the 8px base unit, resolved through the typed scale.

#### Scenario: An off-lattice value appears
- **WHEN** a surface declares a gap of 13px
- **THEN** `lint.sh` refuses, naming the value and the nearest two lattice positions

### Requirement: Regions are named and appear exactly once

Each surface SHALL declare its named regions. The layout gate SHALL measure the served page and assert that every declared region is present exactly once, does not overlap another region, and is bounded by its parent. No rendered element SHALL fall outside a declared region.

#### Scenario: A region is duplicated
- **WHEN** a surface renders two elements carrying the same region name
- **THEN** the layout gate fails, naming the region and both bounding boxes

#### Scenario: An element escapes its region
- **WHEN** an element's measured box extends beyond its parent region's bounds
- **THEN** the layout gate fails, reporting the overflow in pixels on the axis that exceeded

### Requirement: Hierarchy is declared and monotonic

Every text and control element SHALL carry a rank from the typed scale. On any single surface, an element of lower rank SHALL NOT render at a larger computed size than an element of higher rank.

#### Scenario: Hierarchy inverts
- **WHEN** a rank-3 label renders larger than a rank-2 heading on the same surface
- **THEN** the rank gate fails, naming both elements, both ranks and both computed sizes

### Requirement: Fluid across the whole range

Type and space SHALL resolve through clamp ranges defined in the token source. The system SHALL NOT contain a breakpoint at which a size changes discontinuously.

#### Scenario: A discontinuity is introduced
- **WHEN** a surface swaps a type rank at a media query boundary
- **THEN** the fluid gate fails, having sampled computed sizes across the viewport range and found a step

### Requirement: Chrome strings are legal

A chrome string SHALL be exactly one of: a noun naming a thing, a value stating what is true now, or a command in the imperative of two words or fewer. A chrome string SHALL NOT exceed 32 characters, address the reader in the second person, explain a surface's purpose, or state roadmap condition.

#### Scenario: A chrome string instructs the reader
- **WHEN** a control is labelled `Choose your size`
- **THEN** the string gate fails, naming the string and the rule it violated

#### Scenario: An empty surface describes itself
- **WHEN** a surface with no rows renders the text `No drops yet`
- **THEN** the string gate fails, because an empty surface shows its structure with zero rows rather than a sentence

### Requirement: Editorial surfaces carry no explanatory prose

No storefront surface SHALL contain a paragraph whose function is to explain the brand, the premise, or the meaning of a drop. Authored text on editorial surfaces is limited to lettering, titles and product values.

#### Scenario: A manifesto paragraph is added
- **WHEN** a drop page gains a paragraph describing what breaking means to the brand
- **THEN** the prose gate fails, naming the element and its word count

### Requirement: Declared visual inputs are required, never defaulted

The system SHALL declare the wordmark and the type family as required inputs. When either is absent, gates depending on them SHALL fail naming the missing artifact. The system SHALL NOT substitute a placeholder mark or a fallback typeface to make a gate pass.

#### Scenario: The wordmark is absent
- **WHEN** the token source references a wordmark artifact that does not exist on disk
- **THEN** the face gate fails naming the artifact, and no surface renders with a substitute

### Requirement: Structural gates make no aesthetic claim

The gates in this capability SHALL report, on every run, that they prove structure only and that visual judgment is not among their results.

#### Scenario: All face gates pass
- **WHEN** every gate in this capability passes
- **THEN** the run prints that appearance is unproven and refers to the Parked list, and `tasks/state.md` records no visual verdict

