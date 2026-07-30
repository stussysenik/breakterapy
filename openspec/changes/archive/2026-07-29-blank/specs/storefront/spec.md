## ADDED Requirements

### Requirement: The fit region states the measures its silhouette declares

The `fit` region SHALL render one row per size the drop runs, carrying the measurements the garment's silhouette declares. The region SHALL NOT render a measurement absent from that silhouette, and SHALL NOT add or rename a region to carry one.

#### Scenario: A bottom is served
- **WHEN** a drop's garment declares `silhouette: bottom`
- **THEN** the `fit` region renders waist, inseam and rise per size, and no sleeve value appears on the surface

#### Scenario: A top is served
- **WHEN** a drop's garment declares `silhouette: top`
- **THEN** the `fit` region renders chest, length and sleeve per size, unchanged from before this capability
