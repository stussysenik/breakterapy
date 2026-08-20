# Lessons

One entry per correction. The rule, then why it exists. Read at session start.

---

### L1 — Do not assert a fast-moving market from memory
2026-07-29. Agentic commerce was described from stale knowledge; the actual 2026 state reversed a commerce recommendation. **Rule:** any claim about platform capability, pricing or protocol adoption is verified against a source and recorded in READINGS before it enters a decision.

### L2 — A cost objection is usually a sequencing problem
2026-07-29. A recurring fee was defended on value when the real objection was paying before earning. **Rule:** answer cost with a sequence — what is free now, what starts the clock, and what revenue justifies it — before defending the price.

### L3 — Do not paste a working agreement between projects
2026-07-29. Valoric's Face Law targets professional tools; a storefront has editorial surfaces too. **Rule:** an inherited law is re-derived against this project's target class, and the difference is recorded as a decision the user can veto.

### L5 — Brevity applies to every label, not just commits
2026-07-29. Git policy already said one-line commits; the correction extended it to descriptions, log lines and gate messages. **Rule:** a label is a noun phrase carrying one fact. The diff, the gate output or the file says the rest. No sentence where a phrase reads the same.

### L6 — A rule the tree does not enforce is not a rule
2026-07-29. The working agreement told each session to read four files and record its result by hand; nothing failed when it did not, so the record could only decay. **Rule:** a process rule ships with the mechanism that keeps it true — a derivation, a gate or a hook — or it is not written down.

### L4 — Name a language carve-out before it arrives
2026-07-29. Blender's render API is Python, which D1 forbids. **Rule:** a foreign runtime entering through a tool's own plugin API is declared in the ledger with its boundary, never discovered mid-implementation.

### L8 — A comparison whose two sides share a function cannot fail
2026-07-29. The parity gate checked the emitted price against `decimal(drop.price)` — the same function that produced it — so weakening `decimal` moved both sides together and the gate passed. **Rule:** a gate comparing two projections resolves each side by a different route, and is proven by weakening one of them. An assertion that survives a deliberate break is not a gate.

### L9 — An unauthored input with no presence check is satisfied by whatever lands in the folder
2026-07-29. The index loading point was declared in a registry of its own that hardcoded a path and never asked disk, so a screenshot of an unrelated project — browser chrome, menu bar and clock included — rendered full-viewport as the first thing on the store, and every gate stayed green. **Rule:** an artifact the system does not author is declared in `store/ds/inputs.ts`, resolved from disk, and named by the gate when absent. A second registry for the same kind of thing is the defect, not the missing file.

### L7 — 200k is a handoff trigger, not a warning
2026-07-29. `face` and `store` were implemented in one context — two changes, thirty tasks — well past the point where the work should have been ticked, recorded and handed to a cold session. **Rule:** 200k tokens is the implementation ceiling. On approach, stop implementing, tick what is verified, author `Blocked` and `Gates`, append the session line and end. The remaining work already lives in `openspec/changes/*/tasks.md`; carrying it in context instead is paying to re-derive what disk already holds.

### L10 — A lossless encode is not a neutral default on a measured surface
2026-07-30. The art route listed `.png`, so the first three plates were written as lossless PNG and put 2562523B on an index with a 330000B ceiling — 2.2MB over, caught by the `store` gate rather than by judgment. AVIF at crf 45 holds the same four crops to 163905B. **Rule:** an artifact landing on a budgeted surface is encoded against that surface's ceiling, and the ceiling is read before the bytes are written. A format the route accepts is not a format the budget affords.

### L11 — A family name is not the file; axes and byte count are
2026-07-30. Fontshare's Archivo build carries `wght` alone. `store/ds/scale.ts` declares `wdth` 62–125 and every one of the six ranks sets a width, so installing it would have left five width values doing nothing with every gate green. The same shot installed IBM Plex Mono at weight 400 where D27 names 500 — visible only because D27 records 10060B and the file was 10052B. **Rule:** an installed face is proven against the decision that named it by parsing its `fvar` axes and matching its byte count, never by trusting the family name. A recorded byte count is an instrument; that is what it is for.

### L12 — Never pattern-kill a process name the user's tools also match
2026-07-30. Clearing what looked like a stale Next build lock ran `pkill -9 -f next`, which matched the user's VS Code TypeScript helpers (`vscode-typescript-next`) and not a single Next process — there were none. **Rule:** a process pattern is listed with `pgrep -fl` and read before anything is signalled, and build output is cleared by deleting the gitignored directory rather than by killing whatever matches its name.

### L13 — A measurement that ends on a stopwatch measures the stopwatch
2026-07-30. The budget shot read its numbers a fixed 300ms after the load event, so a chunk that finished late was counted in one run and missed in the next: the product surface reported 14, 17 and 14 requests for the same bytes, and the runs that passed were the flaky ones. The same window had been hiding the install worker precaching the whole lookbook onto whichever surface registered it, and `Link` prefetching the drop surface's chunks — the viewer among them — onto the index. **Rule:** a measured gate ends its window on the thing it measures going quiet, never on a duration; and what a surface pulls speculatively for another surface is either refused at the source or measured separately, because a budget that includes it is not a budget for that surface.

### L14 — A source scan that bans words is refused by its own comment
2026-07-30. The shot proving interpolated scroll takes nothing native away banned the strings `keydown`, `scrollbar` and `overflow` in `store/ui/scroll.tsx` — and failed, because the module's doc comment names the scrollbar and the keyboard as the two things it does not touch. **Rule:** a scan over source asserts code shapes — `addEventListener('key`, `style.overflow` — never vocabulary, or the file is punished for documenting itself and the fix is to delete the explanation.

### L15 — A load that returns is not a load that read
2026-07-31. The render pipeline had never been run. Handed a real job, Blender loaded `art/cargo.avif` — a format it has no decoder for — returned an image datablock sized 0x0, and raised nothing; the fixture mesh imported with no geometry and raised nothing either. Both frames rendered, both were 2.1MB PNGs of pure transparency, and every gate in the tree was green because a file existed at the path a frame was named. **Rule:** an input crossing into a tool this repo does not own is checked for the thing it was loaded for — an image for its size, an import for its geometry — and refused by name when absent. A call that returns a handle has proven the call succeeded, never that the bytes were read. The corollary binds the encode: a format one surface's budget demands (L10's AVIF) is not a format another surface can decode, so the source is authored in what the consumer reads and every surface encodes from it.

### L16 — The container is not the picture
2026-07-31. Two renders of one job differed in every file hash while sharing every pixel. `use_stamp = False` stops the burn-in only: Blender still wrote `Date` and `RenderTime` as PNG text chunks, and Cycles wrote its own timings with no flag that suppresses them. A golden comparing files would have failed forever on provenance no pixel carries — and, worse, a golden that happened to pass would have proven nothing. **Rule:** a frame's identity is its pixel stream — the header that declares the format and the compressed data — never the file it arrived in. Proven by weakening `hashFrame` to hash the whole file and watching the determinism assertion go red.

### L17 — A motion that moves a box is a boundary the surface never declared
2026-07-31. The `one` surface's section entry animation faded in from `translate: 0 var(--s-1)`. Below the fold a scroll-driven `view()` timeline sits at 0% progress, so every animated section rendered permanently 8px off its slot, and `getBoundingClientRect` reports the translate: the fold check read `mark opens 8.0px after loading, off every fold` at all five widths and was right. **Rule:** under D40 a section's box is its slot, so entry motion changes opacity and never geometry — a section fades into its slot, it never arrives at it. The corollary binds the instrument: a gate that measures a served page measures what motion did to it, so a transform is not a decoration the geometry checks can be assumed to ignore.

### L18 — Declaring a region and rendering it are two ticks and one composition
2026-07-31. `onepage` 3.4 declared the `artifacts` region in `ds/regions.ts` and 3.1 built the component that fills it. Both were true, both were ticked, and the component returned a bare grid — so twelve elements sat outside every region at every width and the region counted zero. **Rule:** a table and the code that satisfies it are one fact in two files, and neither task proves the join; the only instrument that can is the gate that reads them together. A change whose tasks all pass while its gate fails has tasks that measure halves.

### L19 — A weakening is only as strong as the fixture it runs against
2026-07-31. `print` 1.7 restores the unconditional `model.glb` check and expects the blank fixtures to stop resolving. Six of ten shots went red naming `garments/boxytee/ is missing model.glb` — and *a blank resolves with no pattern export*, the one shot that states the rule in words, stayed green. It resolves `hoodie`, and `hoodie` declared `make: 'blank'` while carrying an 84-byte stub `model.glb`: 1.5 deleted those stubs from `boxytee`, `crew` and `nopattern` and missed `hoodie` and `strayblank`. The rule's own shot was the one shot the rule could not fail, and the weakening read as proven because five neighbours failed for it. **Rule:** a weakening is confirmed by the assertion that names the rule going red, never by a red count — a proof that passes because other shots failed has measured the fixture set, not the rule. The corollary is L9's, one turn later: a required file with no content check attracts stubs, and deleting the requirement does not delete them, so the fixtures outlive the rule that justified them and silently satisfy its replacement.

### L20 — A task's field name is checked against the gate that reads it before the gate is written
2026-08-02. `print` 3.1 named the composite job's artwork field `art`, and 3.9 — whose rationale is the same sentence the spec uses — asserts no `CompositeJob` key appears in the `Drop` or `Garment` key sets. `art` is a drop key, so the field the task named could not pass the gate the task demanded; the spec says a job carries no drop vocabulary, and the spec won: the field is `img`, recorded in tasks.md. Same session, the probe corrected the instrument a second time: sharp reads no `SHARP_CONCURRENCY` (probe: default 8, unchanged), libvips honours `VIPS_CONCURRENCY`, and the same pipeline at concurrency 1 and 4 produced different bytes — so the thread-count shots use the variable that is real, and the concurrency pin in `compose()` is load-bearing, not cosmetic. **Rule:** before implementing a field, name, or value a task specifies, check it against the gate that reads it; and a claim about what a native dependency honours is settled by a probe, never by the name the dependency's documentation popularised.

### L21 — A reader that never reads is proven against a decoder, not against its own walk
2026-08-02. The AVIF container walk in `studio/schema/avif.ts` returned `undefined` for every fixture file on the first run. The walk descended `meta → iprp → ipco → ispe` exactly as the container dump showed — except `meta` is a full box, so its children begin four bytes past the body start, and the walk read the version field as a zero-length box and bailed before ever reaching `ispe`. Nothing failed: `existsSync` was true, the file read fine, and the refusal downstream reported "resolves to no pixel dimensions" as if the file were missing. **Rule:** a media read is a projection of bytes, and the only honest proof of it is a second route that disagrees on real files — the agreement test compares the walk against sharp's decode on every fixture avif the tree holds, and a reader that has never disagreed with a decoder has never been read.

### L22 — A dirty fixture shaped unlike its family tests the crash, not the rule
2026-08-02. The screen-encode bundle fixture for `print` 6.7 was authored from memory: `blank` and `terms` were plain objects instead of `{ value, from }` entries, so `trace` threw on `.split` of `undefined` — the provenance gate crashed instead of refusing, and the test failed at the wrong layer. Shaped like every other bundle with only `art` replaced by `src`, the same fixture refuses cleanly naming `art.src`. **Rule:** a fixture that must be refused must be a member of its family except for the one fault under test; a malformed fixture proves the parser, never the rule — the family shape is copied from the composed output, never recalled.

### L23 — A measurement is of a state, and a surface has several
2026-08-02. Retiring the one-pager exposed two instrument faults in the same gate. First, the cart had never been weighed when a drop is held: the surface list had two branches — with and without a held drop — and the held branch omitted `cart`, so the cart obligation check had never run against a real drop. Second, the first time it did, it measured a fresh visitor's empty cart, which honestly states no terms: the obligation law names the point of sale, and an empty cart is not one. The gate now visits `/cart` once to mint the browser cart, seeds one line through the cart API, and weighs the surface the law addresses. **Rule:** a gate names the state of the surface it measures — a point of sale is measured with an order in it, an empty shell proves nothing about the data path — and a branch that drops a surface is a surface that is not gated.
