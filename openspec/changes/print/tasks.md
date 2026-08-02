# print — tasks

Implementable cold. Every task names the file it edits, the symbol it exports and
the literal values it uses. Where a value is a decision, the decision id is given;
do not choose a different one.

## 0. Read before starting

- `studio/schema/garment.ts` — the discriminated union this change amends
- `studio/render/job.ts` — the shape a composite job copies, and the route it is not
- `store/ds/inputs.ts` — how an unauthored input is declared, resolved and named (L9)
- `DOCS/DECISIONS.md` D9, D29, D32 — blanks, the optional mesh, the imaging route

## 1. A blank needs no mesh

- [x] 1.1 In `studio/schema/garment.ts`, move `MESH` out of the unconditional
      `absent` check at line 96. The unconditional set becomes `[SPEC]`. Inside the
      `spec.make === 'pattern'` branch, refuse when `model.glb` is absent with
      `` `garments/${id}/ is missing ${MESH}` ``, rule `incomplete`.
- [x] 1.2 Change `type Artifacts` to `{ readonly id: string }`. Add `readonly mesh: string`
      to the `pattern` member of `Garment` only. A blank has no `mesh` field at all,
      so `garment.mesh` unnarrowed becomes a type error rather than a runtime `undefined`.
- [x] 1.3 In `studio/tests/types.negative.ts`, add one `@ts-expect-error` line asserting
      `garment.mesh` does not typecheck without narrowing on `make`.
- [x] 1.4 In `studio/render/boundary.ts` and `studio/render/job.ts`, narrow to
      `make: 'pattern'` before reading `garment.mesh`. `resolveJob` takes
      `Extract<Garment, { make: 'pattern' }>`, not `Garment`.
- [x] 1.5 Delete the three 84-byte stub `model.glb` files under
      `studio/tests/fixtures/garments/`. They exist because a required file with no
      content check attracts them — see L9. `boxytee`, `crew` and `nopattern` become
      `make: 'blank'` fixtures with no mesh.
- [x] 1.6 Dirty fixture: a `make: 'pattern'` garment directory with `pattern.dxf` and
      no `model.glb` must be refused naming `model.glb`. Add it to the fixture set the
      `drop` gate walks.
- [x] 1.7 Prove by weakening: restore the unconditional `MESH` check and confirm the
      blank fixtures stop resolving, naming `model.glb`. Revert.
      **The first shot was false and the fixtures were the reason.** Weakening
      `absent` to `[SPEC, MESH]` turned 6 of 10 shots red naming
      `garments/boxytee/ is missing model.glb`, but *a blank resolves with no pattern
      export* stayed green — it resolves `hoodie`, and `hoodie` declared
      `make: 'blank'` while still carrying an 84-byte stub `model.glb`. 1.5 deleted
      those stubs from `boxytee`, `crew` and `nopattern` and missed `hoodie` and
      `strayblank`, so the one shot that names the rule was the one shot the rule
      could not fail. Both stubs deleted; the weakening then took the blank shot with
      it, 7 red. Reverted: 10 pass, and `strayblank` is still refused by `conflict`
      for its `pattern.dxf`, so removing its mesh changed no verdict. Gate green —
      `3 clean parse, 16 dirty refused, types closed`. See L19.

## 2. The blank plate

- [x] 2.1 In `studio/schema/garment.ts`, add to the `blank` member:
      `plates: z.array(z.strictObject({ colourway: z.enum(COLOURWAYS), view: z.enum(VIEWS), file: z.string().min(1), area: z.strictObject({ x: px, y: px, w: px, h: px }) })).min(1)`
      where `px = z.int().nonnegative()` and `area` locates the printable area on that
      plate in pixels.
- [x] 2.2 Add `export const VIEWS = ['front', 'back'] as const` to `studio/schema/enums.ts`.
      Two views, matching the two cameras D20 already declares, so the two routes
      produce the same frame names.
- [x] 2.3 In `resolveGarment`, for a blank: refuse when a declared plate file is absent
      from the garment directory, with rule `incomplete` and detail
      `` `garments/${id}/ is missing plate ${file} for ${colourway} ${view}` ``.
- [x] 2.4 Refuse when the plate set does not cover every declared `materials` colourway
      at every `VIEWS` view. Rule `incomplete`, detail naming the missing pair.
- [ ] 2.5 Read each plate's pixel dimensions with `sharp(file).metadata()` and refuse
      when `area.x + area.w` exceeds width or `area.y + area.h` exceeds height. Rule
      `conflict`, detail reporting the located rectangle and the plate dimensions.
      **Deferred**: sharp metadata is async; `resolveGarment` is synchronous. Move to
      `resolveComposite` (3.x) where async is natural.
- [x] 2.6 Plates resolve from the garment directory only. Do not add an entry to
      `store/ds/inputs.ts` and do not create a second registry — that is the defect
      L9 names. Enforced by code structure: plates are read inside `resolveGarment`.
- [x] 2.7 Dirty fixtures, two: a blank declaring `ink` with no `ink` front plate
      (`noplates` garment + existing `garment--incomplete.json` covers `incomplete`);
      the pixel-bounds check is deferred with 2.5.

## 3. Composition

- [ ] 3.1 Create `studio/mockup/job.ts` exporting `CompositeJob`:
      `{ plate: string; art: string; dest: readonly [number, number, number, number]; res: readonly [number, number]; out: string; }`
      per output, and `resolveComposite(drop, blank, roots): readonly CompositeJob[]`.
      `dest` is `[x, y, w, h]` in plate pixels, derived by scaling `drop.art.place`
      (millimetres, against `garment.printable`) into `plate.area` (pixels). Tuples,
      not objects — a key named `x` or `w` is drop vocabulary under a new roof, and
      the boundary gate reads keys.
- [ ] 3.2 `res` is `[2048, 2560]`, the portrait 4:5 already declared as `RES` in
      `studio/render/job.ts`. Export it from there and import it; do not retype it.
- [ ] 3.3 Output paths are `resolve(roots.out, drop.id, `${colourway}-${view}.avif`)` —
      the same naming the render route uses, so a surface reading stills does not learn
      which route produced them.
- [ ] 3.4 Create `studio/mockup/compose.ts` exporting
      `compose(job: CompositeJob): Promise<void>`. Composite with `sharp`: read the
      plate, resize the artwork to `dest[2] × dest[3]` with `kernel: 'lanczos3'`,
      `composite` at `left: dest[0], top: dest[1]`, resize to `res` with
      `fit: 'cover'`, encode `avif({ quality: 60, effort: 4, chromaSubsampling: '4:4:4' })`.
      Every one of these is a fixed value; none is configurable.
- [ ] 3.5 Set `sharp.concurrency(1)` and pass `pipelineColourspace('rgb16')`. Both are
      required for byte-identity across thread counts — task 3.8 is what proves it.
- [ ] 3.6 Add `canonComposite` and `hashComposite` to `studio/mockup/job.ts`, using
      `canonical` and `digest` from `studio/schema/canon.ts`. These hash the job.
- [ ] 3.7 Export `runHash(outputs: readonly string[]): string` reading the output bytes
      and digesting them in path order. The run hash derives from output bytes, never
      from the job — a hash of the input cannot witness the output.
- [ ] 3.8 Determinism shots in `studio/tests/mockup.test.ts`: compose twice, assert
      byte-identity; compose under `SHARP_CONCURRENCY=1` and `=4`, assert byte-identity.
- [ ] 3.9 Boundary shot: assert no key of `CompositeJob` appears in the `Drop` or
      `Garment` type's key set. Assert by code shape, never by banned vocabulary — a
      scan that bans words is refused by its own doc comment (L14).
- [ ] 3.10 Assert composition reaches no network: scan `studio/mockup/` for
      `fetch(`, `http`, `net.`, `dns.` by code shape.

## 4. Goldens and staleness

- [ ] 4.1 Commit golden run hashes for the fixture drop to
      `studio/tests/fixtures/goldens/aw26-catharsis.json`, one hash per output name.
- [ ] 4.2 Gate compares a fresh composition against goldens and names each differing
      output with both hashes.
- [ ] 4.3 Staleness: an output whose mtime is older than its plate or its artwork
      counts as absent. Reuse the freshness predicate `render` specifies; if it is not
      yet extracted, extract it to `studio/mockup/fresh.ts` and have both routes import it.
- [ ] 4.4 Dirty fixture: touch the artwork, leave the stills, assert the frames gate
      refuses publication naming the unimaged colourway.

## 5. The imaging route follows `make`

- [ ] 5.1 Create `studio/mockup/route.ts` exporting
      `route(garment: Garment): 'composite' | 'render'` returning on `garment.make`
      alone. One `switch`, exhaustive, no default branch.
- [ ] 5.2 `studio/cmd/` calls `route()` and dispatches. No flag, argument, environment
      value or file-presence check selects a route. `drop.render` keeps its name and
      dispatches on the route — a verb rename is a `studio-authoring` change, not this one.
- [ ] 5.3 Route gate: scan `studio/` for a route selection reading anything other than
      `garment.make`, and fail naming the selector.
- [ ] 5.4 Prove by weakening: force `'render'` for a blank and confirm the gate names
      the forced route rather than failing on the absent mesh.

## 6. Print resolution

- [ ] 6.1 Add `DPI_FLOOR = 300` to `studio/schema/enums.ts`, one value, one place.
      It is the trade convention; Q3 may correct it once a maker is named.
- [ ] 6.2 In `studio/schema/drop.ts`, `art` gains `master: z.string().min(1)` beside
      `src`. `src` is the screen encode; `master` is the print file.
- [ ] 6.3 Refuse when `src` and `master` name the same file. Rule `conflict`, detail
      stating that a file sized to a page ceiling cannot clear a print floor.
- [ ] 6.4 Refuse when the master's pixel width is below
      `place.w / 25.4 * DPI_FLOOR`. Rule `resolution`, detail reporting the placement
      width in mm, the master's pixel width, the computed dpi to one decimal, and the
      floor. Add `resolution` to the rule set in `studio/schema/refusal.ts`.
- [ ] 6.5 `studio/techpack/pack.ts` carries `art.master` and states its dpi at the
      placement width. The screen encode must not appear in a bundle; assert that.
- [ ] 6.6 Every editorial surface keeps serving `art.src`. `store/app/api/art/[drop]/route.ts`
      resolves `src` and never `master` — a print master on a budgeted index is L10 again.
- [ ] 6.7 Dirty fixtures, three: one file named as both; a master at 134dpi against a
      240mm placement — the measurement the `store` gate already recorded; a bundle
      carrying the screen encode.

## 7. Drop one

- [ ] 7.1 Author `garments/boxytee/spec.json`: `make: 'blank'`, a real supplier and SKU,
      `printable`, `run`, `materials`, `fit` rows per size in millimetres, and `plates`.
      The supplier and SKU are the user's; leave them absent and let the gate name them
      rather than inventing a supplier.
- [ ] 7.2 Place the plate photographs in `garments/boxytee/`. Q5 is open on where a
      plate may come from — do not commit a plate whose licence is unread.
- [ ] 7.3 Author `drops/aw26-catharsis.ts` against it. Price is Parked: leave it absent
      and let the schema refuse rather than choosing a number.
- [ ] 7.4 Remove the fixture fallback from `store/serve.sh`, both measured gates and
      `studio/verify_*.sh` once `drops/` holds one drop. Until then they keep falling
      back and keep printing that they did.
- [ ] 7.5 Re-measure both surface budgets against real artwork and record the deltas to
      the byte. A ceiling moved without an explained delta is an excuse, not a
      measurement — see L10.

## 8. Gate

- [ ] 8.1 Create `studio/verify_print.sh`, registered in `verify.sh` under its own name.
      Not in `verify_studio.sh` — that reports as `drop`, and two subjects behind one
      summary line is the fourth time this shape has arisen.
- [ ] 8.2 Prove by weakening, four shots, each naming its own fault: drop the dpi floor;
      drop the staleness check; force the render route on a blank; remove the plate
      coverage check.
- [ ] 8.3 Record the gate result in `tasks/state.md` `Gates`, stating what it proved and
      what it did not.
- [ ] 8.4 Run `node studio/track.ts` — never hand-type a count.

## Held open

- **Q5 is open and blocks 7.2 alone.** Where a blank plate may come from is a licence
  question of the same shape as R8: a supplier's product photography carries one grant,
  a mockup library's output carries another, and photographing a bought blank carries
  none to read. Every other task in this change is implementable without it.
- **The dpi floor is a convention, not a maker's answer.** 300 at the placement width is
  declared in one place so a maker's real figure is an edit. Q3 names no maker.
- **`render` sections 3–5 are deferred, not resolved.** The UV assumption in `resolveJob`
  is still unverified and still has no mesh to verify against. Act two inherits it as is.
- **`sharp` is the first native dependency in `studio/`.** It is a build cost, not a paid
  one, so Money Law is unaffected — but it is a binary the gate now needs, and the gate
  must fail by name when it is absent rather than skipping.
