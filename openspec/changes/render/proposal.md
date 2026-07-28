## Why

The garment does not exist when the drop goes on sale. The render *is* the product page, so its correctness is commercial, not decorative — and a render that silently drifts is worse than one that fails, because the storefront keeps selling a garment that no longer matches the artwork.

Rendering is also where a foreign language enters the repo. Blender's API is Python, which D1 forbids. That carve-out is only safe if its boundary is specified: Blender consumes a flat job and writes frames, and never learns what a drop is.

## What Changes

- A render job: a flat, fully-resolved structure produced by TypeScript from a parsed drop. Mesh path, texture paths, camera set, colourway materials, output paths, frame list. No nesting that requires interpretation, no drop vocabulary.
- A Blender entry script that consumes exactly one job file and writes exactly the frames it names. It SHALL NOT read `drops/`, the schema, or any project record.
- Determinism: identical job bytes produce byte-identical frames, so a render can be cached, skipped and trusted.
- Golden hashes committed per fixture, so a pipeline regression fails the gate rather than being noticed weeks later.
- Freshness: a colourway whose renders are older than its artwork or its garment mesh is stale, and the gate refuses to treat stale output as present.
- Headless operation with no network access and no paid service, so the gate runs anywhere.

## Capabilities

### New Capabilities
- `render-pipeline`: job resolution from a parsed drop, the Blender boundary, deterministic frame output, golden hashes, staleness detection.

### Modified Capabilities

None.

## Impact

- Creates `studio/render/` — job resolver in TypeScript, entry script in Blender Python.
- Adds golden hashes to `studio/tests/`.
- Requires Blender on the machine; the gate fails by name when it is absent rather than skipping.
- Depends on `drop-schema`. Nothing here may parse or validate a drop.
