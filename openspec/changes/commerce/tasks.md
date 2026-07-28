## 1. Interface

- [x] 1.1 Define the adapter interface — catalog publication, cart, checkout handoff
- [x] 1.2 Domain types owned by this repo; no vendor type in any exported signature
- [x] 1.3 Boundary gate: no vendor import outside `store/lib/commerce/`

## 2. Shopify implementation

Held: D5 stands `proposed` and no development store exists, so a client written now
would hardcode an unpromoted decision and no gate could exercise it.

- [ ] 2.1 Storefront API client with generated types confined to the module
- [ ] 2.2 Cart operations mapped to the interface, server values authoritative
- [ ] 2.3 Checkout handoff, with no card-accepting field anywhere in the storefront

## 3. Catalog projection

- [x] 3.1 Project a parsed drop into vendor products, variants and prices
- [x] 3.2 One-way enforcement: divergent vendor values overwritten and reported
- [x] 3.3 Dirty fixture: a drifted vendor price must be corrected, not adopted

## 4. Pre-order obligations

Held: 4.1, 4.2 and 4.4 measure a surface. `store/` carries no surface until `face`
clears the parked wordmark. The obligation values exist and are gated as data.

- [ ] 4.1 Ship-by date rendered at the point of sale from the drop
- [ ] 4.2 Withdrawal right surfaced
- [x] 4.3 Capture timing recorded
- [ ] 4.4 Dirty fixture: a pre-order surface missing the ship-by date must fail

## 5. Swap proof and gate

Held: 5.2 needs a storefront to compile. The seam is proven by a flow typed against
the interface alone, which names no implementation.

- [x] 5.1 In-memory fixture adapter satisfying the interface
- [ ] 5.2 Storefront compiles and tests pass against the fixture with no storefront file changed
- [x] 5.3 All gates run against a development store; report live capture as unproven
- [x] 5.4 Register in `store/verify_store.sh`, record in `tasks/state.md`
