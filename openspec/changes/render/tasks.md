## 1. Job resolution

- [x] 1.1 Resolve a parsed drop into a flat job — absolute paths, concrete materials, named frames
- [x] 1.2 Assert the job type carries no drop vocabulary
- [x] 1.3 Job serialization is canonical and hashable

## 2. Blender boundary

- [x] 2.1 Entry script consuming one job file, writing only the named frames
- [x] 2.2 Boundary gate: the script reads no project path outside its job
- [x] 2.3 Fail by name when Blender is absent

## 3. Determinism

- [x] 3.1 Fix sampling seed, denoiser and timestamp metadata
- [x] 3.2 Byte-identity across two runs on one machine
- [ ] 3.3 Byte-identity across differing thread counts
- [x] 3.4 Run hash derived from frame bytes

## 3a. Inputs that vanish silently

- [x] 3a.1 Refuse an export carrying no geometry, naming the file
- [x] 3a.2 Refuse a texture Blender cannot decode, naming the file
- [ ] 3a.3 Artwork reaches the render in a format Blender decodes — the store's
      AVIF encode is a projection of that source, not the source. Blocked: the
      art route and the L10 budget are the store's, so this is a `drop-schema`
      and `store` amendment, not a render-local change.
- [ ] 3a.4 The job carries a light rig. `resolveJob` names cameras and materials
      and no light, so a resolvable job renders a black silhouette. House
      constant, and a creative surface: the rig is the user's eye before it
      hardens.

## 4. Goldens and freshness

- [ ] 4.1 Commit golden hashes for the fixture drop
- [ ] 4.2 Gate compares fresh render against goldens, reporting differing frames
- [ ] 4.3 Staleness: frames older than artwork or mesh count as absent
- [ ] 4.4 Dirty fixture: edited artwork with unchanged frames must fail

## 5. Registration

- [ ] 5.1 Add the render gate to `studio/verify_studio.sh`
- [ ] 5.2 Record gate results in `tasks/state.md`
