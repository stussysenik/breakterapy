## Why

The processor is rented, not owned. Stripe is the rental — D5 amended 2026-08-09: Checkout Sessions now, Billing and Connect later. The reason to rent it is real — checkout, EU VAT, fraud screening, and agent discoverability are not things a solo founder should build — but renting becomes a trap the moment vendor types spread through the storefront. Then the vendor is not a dependency, it is the architecture.

An adapter keeps the rental reversible. It also keeps the drop as the single source of truth: the catalog is a projection of `drops/`, never the other way round, so nobody edits a price in an admin panel and desynchronises the repo.

Pre-orders add a second reason for a boundary. A pre-order sells a garment that does not exist, which in the EU carries obligations — a stated delivery date, the withdrawal right, and care about when payment is captured. Those are properties of a drop, not of a vendor, and they belong on this side of the seam.

## What Changes

- One adapter interface covering catalog publication, cart, and checkout handoff. Storefront code imports the interface and never a vendor SDK.
- Vendor types stop at the boundary. No Stripe type appears in a storefront module signature.
- Catalog publication is one-way: `drops/` projects into the vendor. A value that differs in the vendor is a defect to be overwritten, never a source to be read back.
- Cart is server-authoritative; local state is a projection of the server cart, never a second source of truth.
- Checkout is a handoff. The system never collects, transmits or stores card data.
- Pre-order obligations carried as drop data — stated ship-by shown at the point of sale, withdrawal right surfaced, capture timing recorded.
- A swap proof: a second adapter implementation compiles against the interface without any storefront file changing.
- Every gate runs against Stripe test mode, so no gate requires a paid plan.

## Capabilities

### New Capabilities
- `commerce-adapter`: the vendor boundary, one-way catalog projection, server-authoritative cart, checkout handoff, pre-order obligation data, and the swap proof.

### Modified Capabilities

None.

## Impact

- Creates `store/lib/commerce/` — interface, Stripe implementation, fixture implementation.
- Depends on `drop-schema` for the catalog projection.
- Open questions Q1 and Q2 affect sizing and fees, not the shape of this capability.
