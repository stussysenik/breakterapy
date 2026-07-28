## 1. Registry

- [ ] 1.1 Single command definition type — name, arguments, effect, gates
- [ ] 1.2 Derive the MCP tool set from the registry
- [ ] 1.3 Derive the CLI verb set from the same registry
- [ ] 1.4 Parity gate: every command present on both surfaces with identical arguments

## 2. Commands

- [ ] 2.1 `drop.create` — draft a drop, refusing on parse
- [ ] 2.2 `garment.add` — register a CLO export, refusing on incomplete artifacts
- [ ] 2.3 `drop.render` — resolve a job and produce frames
- [ ] 2.4 `drop.gate` — run every gate for one drop and report
- [ ] 2.5 `drop.publish` — refuse while any gate fails, naming each
- [ ] 2.6 `maker.quote` — record terms; no selection, no acceptance

## 3. Boundaries

- [ ] 3.1 No bypass flag anywhere in the registry
- [ ] 3.2 No shopping tools; boundary gate names the surface that owns them
- [ ] 3.3 Write bounds — `drops/`, `garments/`, `bin/` only
- [ ] 3.4 Dirty fixture: a command attempting a write to `DOCS/` must fail

## 4. Gate

- [ ] 4.1 Publication refusal proven against an unrendered colourway
- [ ] 4.2 Register in `studio/verify_studio.sh`, record in `tasks/state.md`
