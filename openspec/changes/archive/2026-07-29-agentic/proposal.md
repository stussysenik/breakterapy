## Why

Agents became a distribution channel in 2026 rather than a curiosity, and the channel works by discovery followed by a redirect to the merchant's own storefront. That makes machine legibility worth having and cheap to obtain — but only if it stays a projection.

The failure mode is a second source of truth: structured data maintained beside the storefront, drifting from it, eventually advertising a price or an availability the site does not honour. That is not a technical defect, it is a false statement to a buyer. This capability exists to make the drift impossible rather than unlikely.

## What Changes

- Structured product data emitted from the parsed drop — the same bytes the surface renders from.
- A product feed derived from the same source.
- A parity gate: structured data and rendered surface must agree on price, availability, sizes and ship-by, or the build fails.
- A refusal on any agentic surface that carries its own source of truth.
- No reimplementation of shopping. The commerce backend's agent surface owns product search, cart and checkout.

## Capabilities

### New Capabilities
- `agent-legibility`: structured data and feed emission from the drop, the parity gate against the rendered surface, and the refusal of independent sources of truth.

### Modified Capabilities

None.

## Impact

- Creates `store/agent/`.
- Depends on `drop-schema` and `storefront`.
- Q1 — Czech eligibility for agentic storefront programmes — affects reach, not the shape of this capability.
