// The second implementation, and the one every gate runs against: no network,
// no account, no paid plan. It is also the swap proof — a storefront written
// against Commerce compiles here with nothing changed.
import { CURRENCIES, type Currency } from '../../../studio/schema/enums.ts'

import type { Commerce } from './adapter.ts'
import { reconcile } from './catalog.ts'
import type {
	Cart,
	CartId,
	Line,
	Money,
	Obligations,
	Product,
	Sku,
	VendorVariant,
} from './types.ts'

/** A per-line purchase limit the backend owns. A larger client request is corrected, not obeyed. */
const LIMIT = 5

const HOSTED = 'https://checkout.invalid/'

/** What the backend holds against a sku. The terms travel with the price. */
type Stocked = { readonly price: Money; readonly terms: Obligations }

export const fixtureCommerce = (): Commerce => {
	const catalog = new Map<Sku, Stocked>()
	const carts = new Map<CartId, readonly Line[]>()
	let minted = 0
	// The catalog's currency; a cart cannot mix two. Publication declares it.
	let currency: Currency = CURRENCIES[0]

	const held = (): readonly VendorVariant[] =>
		[...catalog].map(([sku, stocked]) => ({ sku, price: stocked.price }))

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
		publish: async (products: readonly Product[]) => {
			const corrections = reconcile(products, held())

			catalog.clear()
			for (const product of products) {
				for (const variant of product.variants) {
					catalog.set(variant.sku, { price: variant.price, terms: product.obligations })
					currency = variant.price.currency
				}
			}

			return { published: [...catalog.keys()], corrections }
		},

		open: async () => {
			minted += 1
			const id = `cart-${minted}` as CartId
			carts.set(id, [])
			return view(id)
		},

		setLine: async (id: CartId, sku: Sku, qty: number) => {
			const stocked = catalog.get(sku)
			if (stocked === undefined) throw new Error(`no variant ${sku}`)

			const bounded = Math.max(0, Math.min(LIMIT, Math.trunc(qty)))
			const rest = (carts.get(id) ?? []).filter((line) => line.sku !== sku)
			const line = { sku, qty: bounded, price: stocked.price }
			carts.set(id, bounded === 0 ? rest : [...rest, line])

			return view(id)
		},

		cart: async (id: CartId) => view(id),

		checkout: async (id: CartId) => ({ url: `${HOSTED}${view(id).id}` }),
	}
}
