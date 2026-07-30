## Why

The tree cannot produce a product image, and the reason is one line of code contradicting a decision that is already made.

D9 says drop one prints on a heavyweight blank. `studio/schema/garment.ts` already carries that: `make: 'blank'` owes a supplier and a SKU and owes no pattern export. But `resolveGarment` requires `model.glb` of every garment, so the garment the schema was built for — the one that is bought rather than cut — does not resolve. Act two is the only act that parses far enough to be imaged. The `season` change already named this and deferred it as a `drop-schema` amendment it had not declared; that amendment is D29 and this is where it lands.

The cost is on the board. `render` 3.x, 4.x and 5.x and `studio` 2.3 wait on Blender and on a CLO mesh, which is ten tasks blocked on software nobody has installed and a file nobody has exported. `drops/` and `garments/` are empty directories: every green gate in this tree is green against `studio/tests/fixtures/`.

A print on a blank has no geometry to solve. The artwork is a rectangle in millimetres, the printable area is a rectangle in millimetres, and the blank is a photograph. That is a composite, not a render — and a composite is deterministic in TypeScript, so the golden-file law survives without a second language. The Blender carve-out under D15 stops being load-bearing and becomes what it should always have been: act two's mechanism, declared and unused.

The last reason is the loss function. From an idea to a garment on sale, the path is art, a blank, a placement, a price, a page. Every step of that is authored data this tree already types. Nothing in it needs a mesh.

## What Changes

- **`model.glb` becomes an artifact a garment may lack.** A blank resolves without one. A `pattern` garment still owes one, and still refuses by name when it is absent. This closes D29 and makes the placement state of the garment region reachable on a served page rather than only under a weakened shot.
- **A blank owes photographs instead of a mesh.** One plate per colourway per view, resolved from disk like the pattern export, with the printable area located on each plate in pixels. Absent plates are named by the gate. The plate is a garment artifact, so it resolves through `resolveGarment` — it does not get a registry of its own, which is the defect L9 names.
- **`print-mockup`: a composited still.** Blank plate, artwork scaled into the placement, output at the product ratio. TypeScript and `sharp`. Byte-identical across runs and across thread counts, hashed from output bytes, with goldens committed and staleness detection — the same guarantees `render-pipeline` specifies, reached without a foreign runtime.
- **The `make` discriminant selects the imaging route.** `blank` composites, `pattern` renders. This is not a new switch: it is the discriminant already in the schema deciding one more thing. A projection that reads the wrong route fails to typecheck rather than reading `undefined`.
- **The art plate splits in two.** `art/*.avif` currently does two jobs at once and the `store` gate has already recorded the consequence: at a 240mm placement the crop is about 134dpi. A screen encode is sized against the surface ceiling; a print master is sized against the placement in millimetres and a dpi floor, and it is the file the tech pack carries.
- **Drop one is authored.** `garments/boxytee/` becomes a real blank and `drops/aw26-catharsis.ts` a real drop. Every gate that falls back to fixtures and prints that it did starts reading `drops/`.
- **`render` leaves the critical path.** Sections 3–5 are act two. They are not deleted and not archived; they stop blocking, and the board stops naming Blender as the thing the house waits on.

## Capabilities

### New Capabilities
- `print-mockup`: composite job resolution from a parsed drop and a blank, deterministic output, golden hashes, staleness detection, and the dpi floor on the print master.

### Modified Capabilities
- `drop-schema`: the mesh becomes optional for a blank; a blank owes plates and locates its printable area on them; the print master and its dpi floor are refused at the boundary.

## Impact

- Creates `studio/mockup/` — job resolution and composition, both TypeScript.
- Modifies `studio/schema/garment.ts` at the artifact check, and `openspec/specs/drop-schema/`.
- Adds `sharp` — the first image dependency in `studio/`. It is a native binary, which is a build cost, not a paid one; Money Law is unaffected.
- Authors `garments/boxytee/` and `drops/aw26-catharsis.ts`, the first real data in the tree.
- `render-pipeline` is untouched. Two imaging routes exist because two making methods exist, and the schema chooses between them — neither route learns about the other.

## Open

- **Where a blank plate comes from is a licence question, not a task.** A supplier's product photography carries its own grant, and a mockup library's output carries a different one. This is the same shape as R8 and it takes the same treatment: a sourced answer in READINGS before a plate is committed. Recorded as Q5. Photographing a bought blank is the one path with no grant to read, and it costs a blank and an afternoon.
- **The dpi floor is a number nobody has chosen.** 300dpi at the placement width is the trade printing convention; whether this blank's process holds to it is a maker's answer, and Q3 names no maker. The floor is declared as one value in one place so that correcting it is an edit rather than a search.
- **`render` sections 3–5 are deferred, not resolved.** The UV assumption in `resolveJob` is still unverified and still has no mesh to verify against. Act two inherits that exactly as it stands.
