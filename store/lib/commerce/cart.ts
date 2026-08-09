// The server cart store, shared by both implementations. The cart is the
// server's data — the vendor never sees it until checkout hands off. A swap
// changes the vendor call alone, never these semantics.
import { CURRENCIES, type Currency } from '../../../studio/schema/enums.ts'

import { reconcile } from './catalog.ts'
import type {
	Cart,
	CartId,
	Line,
	Money,
	Obligations,
	Product,
	Publication,
	Sku,
	VendorVariant,
} from './types.ts'

/** A per-line purchase limit the backend owns. A larger client request is corrected, not obeyed. */
export const LIMIT = 5

/** What the backend holds against a sku. The terms travel with the price. */
export type Stocked = { readonly price: Money; readonly terms: Obligations }

export type CartStore = {
	/** The vendor view: what the backend holds, read only to be corrected. */
	readonly held: () => readonly VendorVariant[]

	readonly seed: (products: readonly Product[]) => void

	readonly open: () => Cart

	readonly setLine: (id: CartId, sku: Sku, qty: number) => Cart

	readonly view: (id: CartId) => Cart
}

export const cartStore = (): CartStore => {
	const catalog = new Map<Sku, Stocked>()
	const carts = new Map<CartId, readonly Line[]>()
	let minted = 0
	// The catalog's currency; a cart cannot mix two. Publication declares it.
	let currency: Currency = CURRENCIES[0]

	const held = (): readonly VendorVariant[] =>
		[...catalog].map(([sku, stocked]) => ({ sku, price: stocked.price }))

	const seed = (products: readonly Product[]): void => {
		catalog.clear()
		for (const product of products) {
			for (const variant of product.variants) {
				catalog.set(variant.sku, { price: variant.price, terms: product.obligations })
				currency = variant.price.currency
			}
		}
	}

	const total = (lines: readonly Line[]): Money => ({
		amount: lines.reduce((sum, line) => sum + line.price.amount * line.qty, 0),
		currency,
	})

	/**
	 * The order ships when its last garment does. Dates are ISO, so the latest
	 * string is the latest date, and the buyer is never told an earlier one than
	 * the order can meet.
	 */
	const stated = (lines: readonly Line[]): Obligations | undefined =>
		lines
			.flatMap((line) => {
				const stocked = catalog.get(line.sku)
				return stocked === undefined ? [] : [stocked.terms]
			})
			.reduce<Obligations | undefined>(
				(late, terms) => (late === undefined || terms.shipBy > late.shipBy ? terms : late),
				undefined,
			)

	const view = (id: CartId): Cart => {
		const lines = carts.get(id)
		if (lines === undefined) throw new Error(`no cart ${id}`)
		const terms = stated(lines)
		const cart = { id, lines, total: total(lines) }
		return terms === undefined ? cart : { ...cart, terms }
	}

	return {
		held,
		seed,
		open: () => {
			minted += 1
			const id = `cart-${minted}` as CartId
			carts.set(id, [])
			return view(id)
		},
		setLine: (id: CartId, sku: Sku, qty: number) => {
			const stocked = catalog.get(sku)
			if (stocked === undefined) throw new Error(`no variant ${sku}`)

			const bounded = Math.max(0, Math.min(LIMIT, Math.trunc(qty)))
			const rest = (carts.get(id) ?? []).filter((line) => line.sku !== sku)
			const line = { sku, qty: bounded, price: stocked.price }
			carts.set(id, bounded === 0 ? rest : [...rest, line])

			return view(id)
		},
		view,
	}
}

/**
 * The one-way projection every implementation runs: the drop overwrites the
 * vendor and reports what it corrected. Held values are read to be corrected,
 * never adopted.
 */
export const project = (store: CartStore, products: readonly Product[]): Publication => {
	const corrections = reconcile(products, store.held())
	store.seed(products)
	return { published: store.held().map((variant) => variant.sku), corrections }
}
