// The gate for commerce 2.1-2.3: the server cart maps to one Checkout Session,
// server values authoritative, handoff only. Pure — no network, no account,
// no paid plan. The fixture supplies the cart state, so every CartId is
// minted rather than fabricated.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

import type { Drop } from '../../studio/schema/drop.ts'
import { parseDrop } from '../../studio/schema/parse.ts'

import { checkoutSessionOf, type StripeEnv } from '../lib/commerce/stripe.ts'
import type { Commerce } from '../lib/commerce/adapter.ts'
import { fixtureCommerce } from '../lib/commerce/fixture.ts'
import { productOf } from '../lib/commerce/catalog.ts'
import type { Cart, CartId, Sku } from '../lib/commerce/types.ts'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const STUDIO = join(ROOT, 'studio/tests/fixtures')

const ENV: StripeEnv = { APP_URL: 'https://store.example' }

const drop: Drop = (() => {
	const input = JSON.parse(readFileSync(join(STUDIO, 'clean/aw26-catharsis.json'), 'utf8'))
	const parsed = parseDrop(input, { garments: join(STUDIO, 'garments'), root: ROOT })
	assert.equal(parsed.ok, true, 'the clean drop no longer parses')
	if (!parsed.ok) throw new Error('unreachable')
	return parsed.value
})()

const product = productOf(drop)

const stocked = async (): Promise<{ commerce: Commerce; id: CartId; sku: Sku }> => {
	const commerce = fixtureCommerce()
	await commerce.publish([product])
	const [sku] = product.variants
	assert.ok(sku)
	return { commerce, id: (await commerce.open()).id, sku: sku.sku }
}

const session = async (commerce: Commerce, id: CartId, sku: Sku, qty: number): Promise<Cart> =>
	commerce.setLine(id, sku, qty)

test('one Checkout Session per cart, line items from the server cart', async () => {
	const { commerce, id, sku } = await stocked()
	const cart = await session(commerce, id, sku, 2)

	const params = checkoutSessionOf(cart, ENV)
	assert.equal(params.mode, 'payment')
	assert.equal(params.line_items?.length, cart.lines.length, 'a line maps to more than one item')

	const [item] = params.line_items ?? []
	assert.ok(item)
	assert.equal(item.quantity, 2)
	assert.equal(item.price_data?.unit_amount, cart.lines[0]?.price.amount, 'the amount is not the server cart')
	assert.equal(item.price_data?.currency, cart.lines[0]?.price.currency, 'the currency is not the server cart')
})

test('a client quantity the server disagrees with never reaches the session', async () => {
	const { commerce, id, sku } = await stocked()
	const cart = await session(commerce, id, sku, 99)

	const params = checkoutSessionOf(cart, ENV)
	const [item] = params.line_items ?? []
	assert.ok(item)
	assert.notEqual(item.quantity, 99, 'the client quantity survived the server')
	assert.equal(item.quantity, cart.lines[0]?.qty, 'the session disagrees with the server cart')
})

test('no payment_method_types anywhere in the session', async () => {
	const { commerce, id, sku } = await stocked()
	const cart = await session(commerce, id, sku, 1)

	const params = checkoutSessionOf(cart, ENV)
	assert.equal('payment_method_types' in params, false, 'payment methods were pinned by the call')
})

test('every session carries the integration identifier and the cart id', async () => {
	const { commerce, id, sku } = await stocked()
	const cart = await session(commerce, id, sku, 1)

	const params = checkoutSessionOf(cart, ENV)
	assert.equal(params.client_reference_id, cart.id)
	assert.match(String(params.metadata?.integration_identifier ?? ''), /^[a-z]{8}$/, 'identifier is not 8 letters')
})

test('the handoff URLs derive from the app url, never a hardcoded host', async () => {
	const { commerce, id, sku } = await stocked()
	const cart = await session(commerce, id, sku, 1)

	const params = checkoutSessionOf(cart, ENV)
	assert.equal(params.success_url, 'https://store.example/?checkout=success')
	assert.equal(params.cancel_url, 'https://store.example/?checkout=cancelled')
})

test('an empty cart is refused, not handed off', async () => {
	const { commerce, id } = await stocked()
	const empty = await commerce.cart(id)

	assert.throws(() => checkoutSessionOf(empty, ENV), /cart_empty/, 'an empty cart reached Stripe')
})
