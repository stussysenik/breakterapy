# Decision Ledger

Status is one of `proposed` · `contested` · `agreed`. **Only the user promotes to `agreed`.**
Confidence is Claude's, on the decision as stated. A veto flips status to `contested` and reverts dependent artifact text the same turn.

| ID | Decision | Status | Conf |
|---|---|---|---|
| D1 | TypeScript for everything. No second language without a written falsifier and a ledger entry | agreed | — |
| D2 | Breaking first, house-ready — `activity` is a field from the first commit | agreed | — |
| D3 | Web + PWA. No React Native, no Expo, no Tauri | proposed | 0.9 |
| D4 | React + Next.js App Router, deployed on Vercel | proposed | 0.9 |
| D5 | Stripe behind a `lib/commerce` adapter — Checkout Sessions now, Billing and Connect later; Shopify dropped, amended 2026-08-09. Medusa remains a later swap | agreed | — |
| D6 | A drop is typed data. Renders, catalog, storefront, tech pack and social are projections | proposed | 0.9 |
| D7 | CLO3D authors garments. The browser is a viewer, never CAD | proposed | 0.9 |
| D8 | The studio MCP server is the authoring surface; a browser composer is a later skin over the same calls | proposed | 0.75 |
| D9 | Drop one prints on a heavyweight blank. Cut-and-sew is act two, funded by pre-orders | proposed | 0.8 |
| D10 | Gates refuse invalid drops. Refusal, never warning; every gate ships a dirty fixture | proposed | 0.85 |
| D11 | Two faces — chrome is dense and neutral; editorial carries brand voice as **lettering and image, never prose** | proposed | 0.75 |
| D12 | UnoCSS with a typed scale. Raw hex and off-lattice px refused by lint. Radix unstyled primitives for accessibility; no Tailwind, no shadcn | proposed | 0.8 |
| D13 | Money law — nothing is paid for before it earns. No gate may require a paid service | proposed | 0.9 |
| D14 | Identity is type-led: a drawn wordmark owned outright, in the box-logo lineage. No licensed display font is reproduced on a garment | proposed | 0.7 |
| D15 | Blender Python is a named carve-out from D1 — it consumes a flat render job and writes frames, and never reads the drop schema | proposed | 0.75 |
| D16 | The storefront carries no explanatory prose. The medium is the message: meaning rides on garment, mark, image and sequence. No About page, no manifesto, no caption stating the premise | proposed | 0.8 |
| D17 | Register is underground and raw — early Stüssy, drawn not typeset. The wordmark is hand-drawn lettering owned outright, which is also what removes every font-licensing risk on a printed garment | proposed | 0.75 |
| D19 | Pre-order terms are house-level, not drop fields — one withdrawal period and one capture timing, declared once in `store/lib/commerce/obligations.ts`. Implemented as 14 days and capture on dispatch, both awaiting a cited source per L1 | proposed | 0.6 |
| D20 | The camera set and the colourway material table are house constants in `studio/render/job.ts`, not drop fields — two cameras (front, back, 85mm) and one material per colourway, identical across drops. Every product image is composed by these numbers, so they are a creative surface awaiting visual review; no frame exists to review yet | proposed | 0.55 |
| D21 | The editorial type ramp and the achromatic tone ramp are house constants in `store/ds/scale.ts` — three fluid ranks (`display` `title` `sub`) and five tones written as lightness alone. The three chrome ranks below them are already law in CLAUDE.md; these are not, they compose every editorial surface, and no type family exists to set them against, so they are a creative surface awaiting visual review | proposed | 0.5 |
| D22 | The record is machinery, not discipline — task counts render from `openspec/changes/*/tasks.md` through `studio/track.ts`, hooks in `.claude/settings.json` brief at session start, re-derive on any `tasks.md` edit and refuse a silent session end, and the `records` gate refuses a hand-typed count. A record kept by discipline goes stale the first busy session | proposed | 0.8 |
| D18 | The mental-health premise is carried by a `give` field — named recipient and fixed percentage, rendered as a number on the drop and the receipt. Never a caption, never a campaign. An audit trail is the only form of the story that survives D16 | proposed | 0.7 |
| D23 | `garment.fit` is a field of the garment spec, not the drop — flat chest, length and sleeve per size, millimetres. The product surface must present fit against declared body measurements, and a measurement is a property of the pattern, identical across every release cut from it | proposed | 0.8 |
| D24 | `store/deploy.sh` is a deliberate addition to the script registry — `verify_*.sh` proves, `lint.sh` refuses, `serve.sh` runs, `deploy.sh` ships. It gates, builds and hands off to `vercel deploy`, and refuses by name when the platform CLI is absent | proposed | 0.75 |
| D25 | The measured gates drive DevTools over its own protocol and take any installed Chromium, with no automation library and nothing to install. A browser the machine already has is the only free way to measure a served page, and the probe travels as typechecked source text rather than as a string of script | proposed | 0.8 |
| D26 | The index loading point is a required visual input the system does not author, declared in `store/ds/inputs.ts` beside the wordmark and the family at `art/loading.avif`. It was previously a registry of its own with no presence check, which is how a screenshot of an unrelated project came to render full-viewport as the first thing on the store. An input resolved from disk and named by the gate when absent cannot be satisfied by whatever bytes land in the folder. AVIF is the format the recorded measurement clears the 204000B index ceiling in; WebP does not | proposed | 0.85 |
| D27 | The screen type is Archivo Variable for text and IBM Plex Mono 500 for numerals, both OFL, both self-hosted from `store/face/`. Archivo carries a `wght` and a `wdth` axis in one 90096B file, so a rank reaches its own cut without a second download and the two faces separate along width — editorial expands, chrome narrows — rather than into two families. Weight and width are fields of `Rank`, so a surface that reaches a size cannot get it without the cut chosen for it. Plex Mono is 10060B and is bound to the `num` utility alone, which is already applied at every price, count and quantity, so numerals sit in a column that does not move when a value changes. This is a screen decision only: D14 and D17 govern the drawn wordmark, and no licensed face is reproduced on a garment. It also re-set both performance ceilings, which had been recorded against pages that carried no type at all | proposed | 0.75 |
| D28 | Drop artwork is sourced from CC0 museum open access — the Met and the Rijksmuseum — because merchandise resale is the one licence case the free libraries refuse in their own terms: Unsplash grants none at all, Pexels forbids unmodified files on physical goods, and Shutterstock and Adobe both route a print whose image is the product's value to Enhanced or Extended. CC0 carries no cap, no fee and no attribution, which is the only shape that does not put a per-unit clock on a garment. The dedication covers the museum's reproduction, so the underlying work must itself be out of copyright. This names the source and the format only — `art/*.avif` under D26, one file per drop resolved from `art.src` — and never the image: the plate, the crop and the placement stay Parked, where every artwork decision already sits. See R8 | proposed | 0.8 |
| D29 | `model.glb` becomes an artifact a garment may lack, resolved from disk like the pattern export, because the storefront now declares a mesh state and a placement state for the garment region and only one of them can be reached: `resolveGarment` requires the mesh of every garment, so a meshless garment does not parse and the placement state — the printable area at its true ratio with the placement inside it — is unreachable on a page. The requirement it serves is already approved under `season`. The cost of the current rule is visible in the fixtures: three 84-byte stubs sit in `studio/tests/fixtures/garments/` because a required file with no content check is satisfied by whatever lands there, which is L9 again. The render job keeps naming a mesh path; a job whose mesh is absent produces no frame, and the frames gate already refuses publication on that | proposed | 0.75 |
| D30 | An agent is a letter and a change is its unit of claim — `openspec/changes/<change>/.agent` holds one letter, written before the first edit, and `tasks/dispatcher.sh <letter>` hands out only work that is unclaimed or already that agent's, naming the rest as `HELD`. Two sessions in one tree cannot be separated by branch while the tree is uncommitted, so the claim is a file the dispatcher reads rather than a worktree git refuses to duplicate. Derivation is untouched: `track.ts` reads every `tasks.md` from disk, so the later writer writes the truth and no count can disagree with itself. A session line carries the letter that wrote it, because the `Stop` hook fires per session and two sessions on one line record neither | proposed | 0.7 |

| D31 | Standing approval — a change the board already implies is approved on sight, so `BREAKTERAPY.mdx` and the wave table are the approval and the user vetoes after reading a working thing. Imported from Valoric and re-derived per L3: there the target class is a professional tool and every surface is chrome, here a creative outcome still gates on the user's eyes first, so the import covers engineering changes only and never a garment, a mark, a plate or a price. The condition it answers is this tree's: twenty-eight decisions stand `proposed` and every open change waits on the user, so the factory is complete and has authored nothing | proposed | 0.7 |
| D32 | `next` holds only what an agent can work, and a user item is filed by the one sitting that closes it — a closed registry of `DEVICE` `REVIEW` `DECIDE` `MAKER` `DRAW`. One sitting closes many items, which is the whole reason for the grouping; a user item standing in `next` is a misfiled gate and the board prints it `MISFILED`. The board's `next` currently holds four items and an agent can work none of them, so the queue reports the user's homework as the build's next step | proposed | 0.8 |
| D33 | A change whose every remaining task needs the user's device, signature or hand is implementation-complete and archives on that basis, with its proof routed into the owner's sitting. `studio` 15/16, `commerce` 14/17 and `render` 6/16 can never reach `n/n` from inside the tree, so the `Stop` hook's archive condition is unreachable and three changes read as broken to every session that glances at the board | proposed | 0.8 |
| D34 | A ruling retires the work it kills in the same turn, and a verdict is written once with the date the shell produced. A gate strict-checks the active change alone, so a superseded change rots in the queue with nothing going red while every later session re-reads it, re-counts it and re-derives why it is not being worked | proposed | 0.8 |
| D35 | An ask is captured to disk before any implementation and a session closes by reporting against the ask rather than against the work. Sequencing several asks is the agent's call and shedding one is not; budget pressure is the argument for capturing early, never the excuse for skipping it. This extends L7 from scope the session generated to scope the user handed it | proposed | 0.85 |
| D36 | Every date a record carries is read from the shell, never typed from a model's idea of the time and never in another timezone. A log carrying two timezones is unorderable, which is the one job it has | proposed | 0.9 |
| D37 | Displayed means ready — anything on a surface is real, wired and working the moment it is seen, so a visible control acts and a visible value is true. The no-roadmap-state rule extended from words to pixels, and gated: a control that renders and dispatches nothing fails | proposed | 0.8 |
| D38 | Drop one's world is the ice cream parlour and its name is `freeze`. A freeze is the held pose that closes a breaking set and ice cream is frozen — the same word in both cultures, so the premise arrives with no caption and D16 holds. The parlour is the jam spot's twin: a third place entered without a reason, where the day is processed among people who are not asking how you feel. Colourways become flavours and the size run becomes a menu, so a control already shows the value it holds. `melt` is the honest half — a freeze does not keep. This names the world, the drop id and the colourway vocabulary only; the drawn mark, the plate and the placement stay Parked. The appropriated-signage lineage this rests on is unsourced, see Q6 | proposed | 0.6 |
| D39 | A page is read, not scrolled. The store's proposition — mark, garment, price, window — lands on the first screen, and scroll is a consequence of there being more to read rather than the mechanism the page relies on to reveal itself. Typography does the work a hero image does elsewhere, so the type scale is the design and a page that still reads with every image absent has passed. This is what keeps the no-prose rule (D16) from producing an empty page: the garment is not the only thing carrying meaning, the setting of the type is too | proposed | 0.75 |
| D40 | Space is conserved. A control's geometry comes from its slot, not from its content, so a region reserves its box before the bytes land and chrome never moves under the cursor as values arrive. Ported from Valoric D68 and gated the same way — a box dump, never looking. Without it every asynchronous surface in the store reflows on load, which reads as a template regardless of the type | proposed | 0.85 |
| D41 | A `tasks.md` tick lands in the same commit as the work it claims. Derivation already refuses a count that disagrees with its source, but nothing refuses a tick that disagrees with the code — the count is then correctly derived from a lie. Imported from Breakdex, where a change stood at 0/51 against shipped code because ticking was a separate act | proposed | 0.85 |
| D42 | A generative image pipeline may stand as a second render source beside Blender, consuming the same flat render job under the D1 named carve-out, on the condition that it is seeded and its output hashed like any other render. It unblocks the storefront alone: it produces imagery, never a pattern or a tech pack, so `render` and `studio` 2.3 clear while the maker path stays on Q3 and a CLO mesh. The falsifier D1 demands: if the same job and seed do not reproduce the same bytes, the pipeline is refused rather than warned about. Every frame it emits is Parked — the user's eyes gate it before it reaches a surface | proposed | 0.5 |

## Refused

Recorded so they are not relitigated without new evidence.

| Candidate | Why refused |
|---|---|
| ReScript | Soundness already reachable in TypeScript; no commerce codegen, bindings needed for every UI and 3D library |
| Rust · Nim | Nothing in this business is compute-bound. GPU need is a browser garment viewer, which is WebGL |
| Ruby on Rails | Rails' value is owning the domain model. Shopify owns products, cart, orders and tax |
| Elixir | Best-in-class realtime; the realtime surface here is one drop counter |
| Inertia.js | Removes the API layer between server and client. Shopify already is the API |
| RedwoodSDK | Scale is not the risk. Ecosystem churn on a young framework is, and churn is the standing cost |
| Effect.ts | A paradigm, not a library — a second language in TypeScript clothing. Revisit only if the production pipeline needs real retry and concurrency |
| Angular | No gravity in 3D or commerce; React holds R3F, Motion and every commerce SDK |
| Tauri | A desktop shell for a store customers reach by link |
| Browser garment CAD | No customer wants to draft a pattern. Offering it destroys editorial authority |

## Open questions

| # | Question | Blocks |
|---|---|---|
| Q1 | Are Czech merchants eligible for Shopify Agentic Storefronts and Catalog, and does inclusion require US/CA shipping? | D5 sizing, launch geography |
| Q2 | Is Shopify Payments available to Czech merchants, or does a third-party gateway add ~2%? | Unit economics |
| Q3 | Named maker for the printed drop one, and the cut-and-sew shop for act two | D9 lead times, `make.shipBy` gate |
| Q4 | The withdrawal period and capture timing a Czech merchant owes on a pre-order, from a source rather than memory | D19, the point-of-sale surface |
| Q5 | Whether a blank supplier's product photography may be used as a plate, or a bought blank must be photographed | `print` plates |
| Q6 | Whether the Stüssy-era register is appropriated commercial signage — surf shop, oil company, parlour — drawn by hand, from a source rather than memory | D38's lineage claim, the drawn mark |

## Parked — the user's call, never the factory's

Visual judgment and one-way doors. **No automated run may mark any of these passed.**

- The wordmark and all lettering. Type-led identity, box-logo lineage.
- Garment silhouette, fit and fabric selection.
- Drop artwork, placement and colourway approval.
- Storefront look and feel — every editorial surface.
- Pricing and the margin floor.
