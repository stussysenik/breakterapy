// The third implementation, and the one money moves through. Gates run on the
// fixture, so the parts of this module that need an account — session creation
// against test mode — are the dev-store leg; the mapping from a server cart to
// a Checkout Session is pure and unit-gated. SDK types stop at this file.
import Stripe from 'stripe'

import type { Commerce } from './adapter.ts'
import { cartStore, project } from './cart.ts'
import type { Cart, CartId, Handoff, Product } from './types.ts'

/** STRIPE.md: a suffix of 8 random letters tags every session in the Dashboard. */
const suffix = (): string =>
	Array.from(
		{ length: 8 },
		() => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)] ?? 'a',
	).join('')

export type StripeEnv = {
	readonly STRIPE_SECRET_KEY?: string
	readonly STRIPE_PUBLISHABLE_KEY?: string
	readonly STRIPE_WEBHOOK_SECRET?: string
	readonly APP_URL?: string
}

/**
 * Pure: a server cart to a Checkout Session. One session per cart, server
 * values authoritative — every unit amount and quantity is the server cart's,
 * never a client echo. No payment_method_types anywhere: the Dashboard decides
 * which methods show. An empty cart is refused, because a session with no line
 * is a session that cannot be paid for.
 */
export const checkoutSessionOf = (cart: Cart, env: StripeEnv): Stripe.Checkout.SessionCreateParams => {
	if (cart.lines.length === 0) throw new Error('cart_empty')

	const appUrl = env.APP_URL ?? 'http://localhost:3000'

	return {
		mode: 'payment',
		client_reference_id: cart.id,
		line_items: cart.lines.map((line) => ({
			quantity: line.qty,
			price_data: {
				currency: line.price.currency,
				unit_amount: line.price.amount,
				product_data: { name: line.sku },
			},
		})),
		metadata: { integration_identifier: suffix() },
		success_url: `${appUrl}/?checkout=success`,
		cancel_url: `${appUrl}/?checkout=cancelled`,
	}
}

/** One StripeClient instance, created here; keys arrive by env. */
export const stripeCommerce = (env: StripeEnv): Commerce => {
	const key = env.STRIPE_SECRET_KEY
	if (key === undefined || key === '') throw new Error('stripe_key_missing')

	const stripe = new Stripe(key)
	const store = cartStore()

	return {
		publish: async (products: readonly Product[]) => project(store, products),

		open: async () => store.open(),

		setLine: async (id, sku, qty) => store.setLine(id, sku, qty),

		cart: async (id) => store.view(id),

		checkout: async (id: CartId): Promise<Handoff> => {
			const cart = store.view(id)
			const session = await stripe.checkout.sessions.create(checkoutSessionOf(cart, env))
			const url = session.url
			if (url === null || url === undefined) throw new Error('stripe_session_url_missing')
			return { url }
		},
	}
}
