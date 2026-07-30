## 1. Surfaces

- [x] 1.1 Index, drop, product, cart — each declaring named regions
- [x] 1.2 Region-to-field mapping, refusing any region with no field behind it
- [x] 1.3 Surface gate: exactly four routes, refused surfaces absent

## 2. Generation

- [x] 2.1 Static generation from `drops/`
- [x] 2.2 Revalidation on drop change
- [x] 2.3 Assert no request-time authoring

## 3. Garment viewer

- [x] 3.1 Interactive 3D viewer consuming the render job's mesh
- [x] 3.2 Mesh identity gate against the render job
- [x] 3.3 Fit presentation against declared body measurements
- [x] 3.4 Fallback to stills with no reader-addressed error text

## 4. PWA

- [x] 4.1 Manifest and installability
- [x] 4.2 Offline lookbook from cache
- [x] 4.3 Offline purchase controls state unavailability as a value

## 5. Deploy and budget

- [x] 5.1 One-command deployment
- [x] 5.2 Record the performance budget
- [x] 5.3 Headless measurement of index and product, failing on regression
- [x] 5.4 Register in `store/verify_store.sh`, record in `tasks/state.md`
