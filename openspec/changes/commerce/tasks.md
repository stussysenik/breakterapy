## 1. Interface

- [x] 1.1 Define the adapter interface — catalog publication, cart, checkout handoff
- [x] 1.2 Domain types owned by this repo; no vendor type in any exported signature
- [x] 1.3 Boundary gate: no vendor import outside `store/lib/commerce/`

## 2. Stripe implementation

D5 AGREED 2026-08-09. The implementation swaps the fixture for Stripe behind
the same interface; the gates still run the fixture (money law), and the pure
cart-to-session mapping is gated without an account. Test mode is free and
needs no development store; live capture stays unproven.

- [x] 2.1 `StripeClient` instance and Checkout Session creation, SDK types confined to the module
- [x] 2.2 Cart mapped to the interface — one Checkout Session per cart, server values authoritative
- [x] 2.3 Checkout handoff, with no card-accepting field anywhere in the storefront

## 3. Catalog projection

- [x] 3.1 Project a parsed drop into vendor products, variants and prices
- [x] 3.2 One-way enforcement: divergent vendor values overwritten and reported
- [x] 3.3 Dirty fixture: a drifted vendor price must be corrected, not adopted

## 4. Pre-order obligations

- [x] 4.1 Ship-by date rendered at the point of sale from the drop
- [x] 4.2 Withdrawal right surfaced
- [x] 4.3 Capture timing recorded
- [x] 4.4 Dirty fixture: a pre-order surface missing the ship-by date must fail

## 5. Swap proof and gate

- [x] 5.1 In-memory fixture adapter satisfying the interface
- [x] 5.2 Storefront compiles and tests pass against the fixture with no storefront file changed
- [x] 5.3 All gates run against a development store; report live capture as unproven
- [x] 5.4 Register in `store/verify_store.sh`, record in `tasks/state.md`
