## Why

The design law in `CLAUDE.md` is currently prose. Prose does not refuse anything. A surface can violate the lattice, invent a hex value, stack two headings in the wrong rank order, or grow an explanatory paragraph, and nothing fails — the defect is caught only if someone happens to look.

This change turns the law into a token source plus gates that measure a served page. After it, an off-lattice value cannot reach the build, a region cannot appear twice, hierarchy cannot invert, and a surface cannot acquire prose.

It also fixes the boundary around the one thing a machine must never judge. The gates here prove *structure* — lattice, regions, rank, string legality. They deliberately prove nothing about whether the result looks good. That judgment stays Parked.

## What Changes

- A single token source defining the typed scale: space on an 8px lattice, type ranks with clamp ranges, achromatic surfaces, radii, hairlines, durations.
- Generated UnoCSS rules — the token source emits the rule set, so the utility vocabulary is closed by construction rather than by discipline.
- `lint.sh` refuses raw values: any hex literal, any off-lattice pixel value, any font size not drawn from a rank.
- A region contract: every surface declares its named regions, and the layout gate measures the served page to assert each appears exactly once, non-overlapping, bounded by its parent.
- A rank monotonicity gate: on any surface, a lower-ranked element never renders larger than a higher-ranked one.
- A fluid gate: type and space resolve through clamp ranges across the whole viewport range, with no discontinuity at any width.
- A string legality gate over chrome: nouns, values, and commands of two words or fewer, 32 characters maximum, no second person, no roadmap state.
- A prose refusal over editorial surfaces: no paragraph element whose purpose is to explain the brand.
- Declared required inputs — the wordmark and the type family — with a gate that refuses when they are absent, so the system can never be implemented against invented values.

## Capabilities

### New Capabilities
- `face-system`: the typed scale and its token source, the generated Uno rule set, the lattice, region, rank, fluidity, string-legality and prose gates, and the declared visual inputs the system consumes.

### Modified Capabilities

None.

## Impact

- Creates `store/ds/` — token source and emitter.
- Creates `store/lint.sh` and `store/verify_store.sh`, both added to the gate registry.
- Every storefront surface resolves against this capability. No surface may declare its own values.
- Blocked on two Parked artifacts: the drawn wordmark and the chosen type family. The gates fail loudly while they are absent rather than substituting defaults.
