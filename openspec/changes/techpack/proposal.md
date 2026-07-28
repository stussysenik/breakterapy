## Why

The maker is the one consumer who cannot be sent a link. A sewing shop needs a pattern it can cut, a spec it can follow, and quantities it can plan against — and if any of those is retyped from the drop by hand, the garment that arrives is a garment nobody specified.

Quantities are the sharp edge. In a pre-order model the production run is determined by orders that actually cleared payment, so the tech pack cannot be produced from intent. It is produced from what was paid, and it refuses to exist below the maker's minimum.

## What Changes

- A tech pack bundle derived entirely from a drop and its garment: pattern export, spec sheet, colourway materials, per-size quantities, ship-by date, maker terms.
- Quantities computed from cleared pre-orders, never from forecast or intent.
- A refusal below the maker's minimum quantity, reporting the shortfall per size.
- Deterministic output, so a regenerated bundle for an unchanged drop is byte-identical and a maker can trust a resend.
- No value in the bundle typed by hand. Every field traces to a drop field or a garment artifact.

## Capabilities

### New Capabilities
- `techpack`: bundle composition, order-derived quantities, minimum-quantity refusal, determinism, and provenance for every field.

### Modified Capabilities

None.

## Impact

- Creates `studio/techpack/`.
- Depends on `drop-schema` for the drop and garment, and `commerce-adapter` for cleared orders.
- Q3 — the named maker and their terms — must be recorded before a real bundle can be produced; the gate runs against fixture terms.
