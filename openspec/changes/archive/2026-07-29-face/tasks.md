## 1. Token source

- [x] 1.1 Define the typed scale: space lattice, type ranks with clamp ranges, achromatic surfaces, radii, hairlines, durations
- [x] 1.2 Declare the required visual inputs — wordmark artifact and type family — as named entries resolved from disk
- [x] 1.3 Emit the UnoCSS rule set from the source
- [x] 1.4 Drift check: regenerate and compare against the committed rule set

## 2. Refusals

- [x] 2.1 `store/lint.sh` refuses hex literals
- [x] 2.2 Refuses off-lattice pixel values, reporting the nearest two lattice positions
- [x] 2.3 Refuses any font size not drawn from a rank
- [x] 2.4 Dirty fixture per refusal, each failing exactly one rule

## 3. Layout gates

- [x] 3.1 Region contract — surfaces declare named regions
- [x] 3.2 Served-page measurement: each region present exactly once, non-overlapping, bounded
- [x] 3.3 No element outside a declared region, reporting overflow in pixels
- [x] 3.4 Rank monotonicity across each surface
- [x] 3.5 Fluid sampling across the viewport range, failing on any discontinuity

## 4. String gates

- [x] 4.1 Chrome string legality — noun, value, or two-word command; 32 character ceiling
- [x] 4.2 Refuse second person, purpose explanation and roadmap state
- [x] 4.3 Empty-surface check: zero rows with structure, never a sentence
- [x] 4.4 Editorial prose refusal, reporting element and word count

## 5. Boundary

- [x] 5.1 Absent wordmark or type family fails the face gate by name, with no substitute
- [x] 5.2 Every run prints that appearance is unproven and refers to the Parked list
- [x] 5.3 Register `store/lint.sh` and `store/verify_store.sh` in `verify.sh`, record gates in `tasks/state.md`
