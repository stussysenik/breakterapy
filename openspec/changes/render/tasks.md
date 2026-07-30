## 1. Job resolution

- [x] 1.1 Resolve a parsed drop into a flat job — absolute paths, concrete materials, named frames
- [x] 1.2 Assert the job type carries no drop vocabulary
- [x] 1.3 Job serialization is canonical and hashable

## 2. Blender boundary

- [x] 2.1 Entry script consuming one job file, writing only the named frames
- [x] 2.2 Boundary gate: the script reads no project path outside its job
- [x] 2.3 Fail by name when Blender is absent

## 3. Determinism

- [ ] 3.1 Fix sampling seed, denoiser and timestamp metadata
- [ ] 3.2 Byte-identity across two runs on one machine
- [ ] 3.3 Byte-identity across differing thread counts
- [ ] 3.4 Run hash derived from frame bytes

## 4. Goldens and freshness

- [ ] 4.1 Commit golden hashes for the fixture drop
- [ ] 4.2 Gate compares fresh render against goldens, reporting differing frames
- [ ] 4.3 Staleness: frames older than artwork or mesh count as absent
- [ ] 4.4 Dirty fixture: edited artwork with unchanged frames must fail

## 5. Registration

- [ ] 5.1 Add the render gate to `studio/verify_studio.sh`
- [ ] 5.2 Record gate results in `tasks/state.md`
