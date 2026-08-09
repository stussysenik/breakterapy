// The second implementation, and the one every gate runs against: no network,
// no account, no paid plan. It is also the swap proof — a storefront written
// against Commerce compiles here with nothing changed.
import type { Commerce } from './adapter.ts'
import { cartStore, project } from './cart.ts'
import type { Product } from './types.ts'

const HOSTED = 'https://checkout.invalid/'

export const fixtureCommerce = (): Commerce => {
	const store = cartStore()

	return {
		publish: async (products: readonly Product[]) => project(store, products),

		open: async () => store.open(),

		setLine: async (id, sku, qty) => store.setLine(id, sku, qty),

		cart: async (id) => store.view(id),

		checkout: async (id) => ({ url: `${HOSTED}${store.view(id).id}` }),
	}
}
