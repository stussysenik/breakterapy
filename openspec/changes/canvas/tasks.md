# canvas — tasks

Implementable cold. Every task names the file it edits, the symbol it exports and
the literal values it uses. Where a value is a decision, the decision id is given;
do not choose a different one.

The canvas is one engine, two surfaces. The load-bearing boundary is determinism:
the **live** canvas runs p5 and may animate; the **export** path is a separate, pure,
p5-free, seeded-deterministic function that renders the same `Scene` to a print-ready
SVG. Every task in groups 2–4 preserves that boundary. The export module MUST NOT
import p5, reach the clock, or touch the network — the boundary gate (group 7) proves
it by code shape.

## 0. Read before starting

- `store/ds/scale.ts` — the typed scale; chalk filter params are declared here.
- `store/ds/regions.ts` — the surface/region registry; the `design` surface is added here.
- `store/ui/atoms.tsx` — `Section`/`Region`/`Text`/`Value`; the design surface composes from these.
- `openspec/changes/print/tasks.md` — the task format this file copies.
- `studio/schema/enums.ts` — `DPI_FLOOR`; export resolution reads it, do not retype it.
- `studio/schema/canon.ts` — `canonical`/`digest`; the export hashes through these.
- `DOCS/DECISIONS.md` D11, D12, D16, D37 — two faces, typed scale, no prose, displayed means ready.

## 1. Scale tokens — the chalk/comic register on the lattice

- [ ] 1.1 In `store/ds/scale.ts`, add `CHALK = { roughness: 0.6, grain: 0.4, jitter: 1.5 }`
      as a new exported const. `roughness` and `grain` are unitless `number`s in [0,1];
      `jitter` is a `Step` multiple (`1.5` → `1.5 * BASE` px of stroke wobble). These
      three are the only numbers the chalk filter stack reads — a surface reaches the
      look through these names, never a raw `0.6` (D12).
- [ ] 1.2 Add `DECORATIONS = ['none', 'outline', 'cross', 'dots'] as const` to
      `studio/schema/enums.ts`. The four SVG-outline decoration kinds a layer may
      declare. A closed enum, lowercase — decoration is a value, not free text.

## 2. Deterministic core — scene, seed, chalk, export (p5-free)

- [ ] 2.1 Create `store/canvas/scene.ts` exporting `Scene`, `Layer`, `LayerKind`,
      `Transform`, `TextLayer`, `BitmapLayer`, `StrokeLayer`, `DecorationLayer`.
      `Scene = { readonly id: string; readonly blank: string; readonly layers:
      readonly Layer[]; readonly seed: number }`. `LayerKind` is a discriminated
      union of `'stroke' | 'text' | 'bitmap' | 'decoration'`. `Transform = { readonly
      x: number; readonly y: number; readonly rotate: number; readonly scale: number }`.
      Every layer carries a `Transform`. `seed` is the deterministic seed for this
      scene's export. Tuples/objects are plain; no class, no method — a scene is data.
- [ ] 2.2 Create `store/canvas/prng.ts` exporting `mulberry32(seed: number): () => number`.
      A 32-bit seeded PRNG, deterministic for a given seed, no `Math.random`. This is
      the only randomness the export path may use. Live p5 does NOT import this — it uses
      p5's own noise for animation; the export path uses this for reproducible jitter.
- [ ] 2.3 Create `store/canvas/chalk.ts` exporting
      `chalkPath(d: string, seed: number, jitter: number): string` and
      `turbulence(seed: number, roughness: number, grain: number): string`. `chalkPath`
      takes an SVG path `d`, re-samples it, and displaces each point by a seeded
      amount up to `jitter` px — the hand-drawn wobble, byte-identical for identical
      `d`+`seed`. `turbulence` returns an SVG filter `id` string seeded from `seed` so
      the grain is reproducible. Both are pure; neither reaches the clock.
- [ ] 2.4 Create `store/canvas/export.ts` exporting
      `renderComposition(scene: Scene, blank: Blank): string` returning a complete SVG
      string. The blank's printable rectangle scales the scene; each layer renders in
      order — strokes through `chalkPath`, text through a `<text>` with the typed scale
      face, decorations as SVG, bitmaps as `<image>`. Resolution is `place.w / 25.4 *
      DPI_FLOOR` reading `DPI_FLOOR` from `studio/schema/enums.ts` (do not retype).
      `renderComposition` MUST NOT import p5, call `Date`, `Math.random`, or `fetch` —
      the boundary gate proves this by code shape (7.x).
- [ ] 2.5 In `store/canvas/export.ts`, export `hashScene(scene: Scene): string` using
      `canonical` and `digest` from `studio/schema/canon.ts`. The hash derives from
      the canonical scene bytes, so two scenes that differ only in layer order hash
      differently — order is compositional.
- [ ] 2.6 Determinism shots in `store/tests/canvas.test.ts`: render one scene twice,
      assert byte-identical SVG; render two scenes differing in seed, assert different
      hashes; render a scene, reorder two layers, assert the hash changes.

## 3. The live canvas — p5, bounded to the view

- [ ] 3.1 Create `store/canvas/live.ts` exporting `mountCanvas(el: HTMLElement, scene:
      Scene): LiveHandle` and `LiveHandle = { readonly scene: Scene; readonly
      export: () => string; readonly unmount: () => void }`. `mountCanvas` instantiates
      p5 in **instance mode** (one p5 per canvas, no global) and renders `scene` in
      real time. The live view reads `scene` and mutates it on user input. `export`
      calls `renderComposition` from `store/canvas/export.ts` — the live handle's only
      bridge to the deterministic path.
- [ ] 3.2 `live.ts` is the ONLY module in `store/canvas/` that imports p5. Assert by
      code shape: scan `store/canvas/` and fail if any module other than `live.ts`
      imports `p5` — the boundary gate (7.x) runs this scan.
- [ ] 3.3 The live canvas renders the chalk filter stack (same `chalkPath`/
      `turbulence` as export) so the live view matches the saved artifact, motion
      aside. It layers the p5 draw loop: background blank silhouette, then each scene
      layer, then the printable-area guide (a non-exported rectangle).
- [ ] 3.4 `LiveHandle.export` shows a still preview (a non-animated render via
      `renderComposition`) before producing the final artifact, so the user approves
      the actual saved output (D37 — displayed means ready; the preview is the truth).

## 4. Blanks library

- [ ] 4.1 Create `store/canvas/blank.ts` exporting `Blank = { readonly id: string;
      readonly views: Readonly<Record<View, string>>; readonly printable: Rect;
      readonly source: string; readonly licence: string }`, `View` re-exported from
      `studio/schema/enums.ts` (`['front','back']`), and `Rect = { readonly x: number;
      readonly y: number; readonly w: number; readonly h: number }`. A blank resolves
      from `store/public/blanks/<id>/` — `views` holds SVG path data per view,
      `printable` is the printable-area rectangle in the blank's local coordinates.
- [ ] 4.2 Create the blank manifest `store/public/blanks/catalog.json`:
      `{ readonly blanks: ReadonlyArray<{ readonly id: string; readonly source: string;
      readonly licence: string; readonly views: readonly View[] }> }`. The three
      starter blanks — `tee`, `hoodie`, `sweatshirt` — each `licence: 'CC0'`,
      `source` a real URL, `views: ['front']` (front-only until a source ships back/side).
- [ ] 4.3 Place the blank SVG silhouettes in `store/public/blanks/tee/front.svg` etc.,
      traced/cleaned from the CC0 sources found (Wikimedia Commons `T-shirt_silhouette`,
      freesvg.org public-domain hoodie/sweatshirt). Each SVG is a clean outline; the
      printable rectangle is set per blank in the manifest.
- [ ] 4.4 Licence gate in `store/canvas/blank.ts`: `resolveBlank(id)` refuses when the
      catalogue holds no entry for `id`, when `licence` is absent, or when `licence` is
      a non-commercial grant (`'CC-BY-NC'`, `'non-commercial'`, `'free-vector'`),
      naming the blank and the refused licence. A blank with no `source` is refused.
- [ ] 4.5 Dirty fixtures, three: a blank with `licence: 'CC-BY-NC'`; a blank with no
      `source`; a blank id referenced by a scene but absent from the catalogue — each
      refused naming the fault.

## 5. Design transactions — state, save, two output paths

- [ ] 5.1 Create `store/canvas/design.ts` exporting `Design = { readonly scene: Scene;
      readonly blank: string; readonly colourway: Colourway; readonly size: Size;
      readonly master: string }`, `saveDesign(design): string` (writes the scene JSON
      to localStorage under a returned id), and `loadDesign(id): Design | undefined`
      (reads it back). `Colourway` and `Size` are closed enums from
      `studio/schema/enums.ts`; a design missing `size` or `colourway` is incomplete and
      `saveDesign` refuses it naming the missing field.
- [ ] 5.2 Studio output: `exportStudio(scene: Scene, blank: Blank, name: string):
      string` writes `renderComposition(scene, blank)` to `art/<name>.svg` and returns
      the path. The file conforms to the `print` change's `art.master` shape at
      `DPI_FLOOR` — it is referenceable as a drop's `art.master`.
- [ ] 5.3 Customer output: `composeCartLine(design: Design): CartLine` returns a line
      typed against `store/lib/commerce/types.ts` `LineItem`, carrying the scene id, the
      master path, blank, colourway, size. The commerce adapter's custom fulfilment is
      not built here; `composeCartLine` sets `line.fulfilment = 'custom'` and the
      adapter refuses an unrouted custom line at its boundary (task 6.4).

## 6. The design surface — fifth storefront surface

- [ ] 6.1 In `store/ds/regions.ts`, add `'design'` to `SURFACES` (now `['one',
      'product', 'cart', 'design']`) and a `design` entry in `REGIONS`:
      `[{ name: 'canvas', voice: 'editorial', fields: [], house: true }, { name:
      'tools', voice: 'chrome', fields: [], house: true }, { name: 'blank', voice:
      'chrome', fields: [] }, { name: 'colourway', voice: 'chrome', fields: [] }, {
      name: 'size', voice: 'chrome', fields: [] }, { name: 'export', voice: 'chrome',
      fields: [] }]`. The canvas region is `house` (it renders a tool, not a drop
      field) and `editorial` (the composition carries voice); the chrome controls are
      `chrome`. This amends the storefront to five surfaces.
- [ ] 6.2 Create `store/app/design/page.tsx` exporting `dynamic = 'force-static'`.
      Composes from `store/ui/atoms.tsx` (`Section`/`Region`/`Text`/`Value`/`Choice`)
      and `store/ui/select.tsx`. The `canvas` region lazy-loads `store/canvas/live.ts`
      via `next/dynamic` with `ssr: false` — p5 runs client-only, and the other four
      surfaces carry no p5 chunk. The chrome is dense/neutral: 11/12/14px, 24px rows,
      8px gutters, 1px hairline, `Archivo`/`Plex` faces. No prose explaining the tool
      (D16).
- [ ] 6.3 The surface wires the controls: blank picker (from the catalogue), colourway
      and size pickers (closed enums, off-run choices unavailable), tool selector
      (brush/text/decoration/layer), transform handles, save, and export. Export shows
      the still preview (3.4) then offers studio (`art/*.svg`) and customer (add to
      cart) paths.
- [ ] 6.4 In `store/lib/commerce/adapter.ts` (and `boundary.ts` / `types.ts`), add
      `fulfilment: 'custom'` to the line-item discriminant and refuse a custom line the
      adapter cannot route — naming the line — rather than accepting and silently
      dropping it. Custom-garment fulfilment itself is a later task, not this one.
- [ ] 6.5 In `store/app/[drop]/[colourway]/page.tsx` (product surface), no change to
      existing regions — verify the structure gate still passes unchanged. The canvas
      is additive; this task confirms no existing surface regressed.

## 7. Gates

- [ ] 7.1 Create `store/verify_canvas.sh`, registered in `store/verify.sh` under its
      own name. Proves, four shots each naming its own fault:
      (a) p5-absence in the export path — scan `store/canvas/` for a p5 import
      outside `live.ts`, fail naming the module;
      (b) clock/network absence in `export.ts` — scan for `Date`, `Math.random`,
      `fetch(`, `http`, `net.`, `dns.`, fail naming the call;
      (c) determinism — render a fixture scene twice, fail if not byte-identical;
      (d) licence — confirm the three dirty fixtures from 4.5 are refused naming the
      fault.
- [ ] 7.2 Amend `store/verify_store.sh` so the surface gate's allowed list is the
      five surfaces and a sixth route fails naming it. Confirm `/design` passes and a
      made-up `/about` fails.
- [ ] 7.3 Add the chalk filter params to `store/ds/lint.ts`'s allowed-value set so a
      roughness/grain/jitter off the scale is refused naming file, line, literal (D12).
- [ ] 7.4 Prove by weakening, four shots: drop the p5 scan and confirm a p5 import in
      `export.ts` is caught; drop the determinism shot and confirm a seeded change is
      caught; drop the licence gate and confirm a non-commercial blank is caught;
      restore each.
- [ ] 7.5 Record the gate result in `tasks/state.md` `Gates`, stating what it proved
      and what it did not.
- [ ] 7.6 Run `node studio/track.ts` — never hand-type a count.

## Open

- **The exact p5 version and instance-mode setup** is assumed; confirm at 3.1.
- **Export writes SVG-primary, PNG derived** — PNG derivation (via the `print`
      `sharp` path) is added if the cart preview needs a raster; confirm at 5.3.
- **Customer persistence is localStorage** — account-bound saves are later; confirm
      at 5.1.
- **Custom-garment fulfilment** (print file → maker → ship) is named at 5.3/6.4 but
      not built; it is a later change that routes off `fulfilment: 'custom'`.
