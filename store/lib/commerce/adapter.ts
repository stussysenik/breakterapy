// The whole seam. A storefront module depends on this type and never on a
// vendor SDK, so replacing the vendor is an implementation swap rather than a
// rewrite. Two implementations satisfy it; neither appears in a signature here.
import type { Cart, CartId, Handoff, Product, Publication, Sku } from './types.ts'

export type Commerce = {
	/** One-way. The drop overwrites the vendor and reports what it corrected. */
	readonly publish: (products: readonly Product[]) => Promise<Publication>

	readonly open: () => Promise<Cart>

	/** The returned cart is the authority; a client quantity is a request. */
	readonly setLine: (id: CartId, sku: Sku, qty: number) => Promise<Cart>

	readonly cart: (id: CartId) => Promise<Cart>

	/** Transfers the buyer to hosted checkout. Card data never reaches this repo. */
	readonly checkout: (id: CartId) => Promise<Handoff>
}
