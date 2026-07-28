## 1. Emission

- [ ] 1.1 Emit structured product data from the parsed drop
- [ ] 1.2 Emit the product feed from the same parsed drops
- [ ] 1.3 Source gate: no independently authored structured data

## 2. Parity

- [ ] 2.1 Compare emitted price, availability, sizes and ship-by against the rendered surface
- [ ] 2.2 Fail the build on any mismatch, reporting both values
- [ ] 2.3 Dirty fixture: a closed window still advertising availability must fail
- [ ] 2.4 Feed freshness against drop change

## 3. Boundary

- [ ] 3.1 No agent-facing search, cart or checkout
- [ ] 3.2 Register in `store/verify_store.sh`, record in `tasks/state.md`
