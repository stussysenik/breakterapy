// The gate for commerce-adapter. The drop under test is the one studio already
// holds — a second copy of it here would be a second source of truth.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

import { parseDrop } from '../../studio/schema/parse.ts'
import type { Drop } from '../../studio/schema/drop.ts'

import type { Shot } from '../ds/measure.ts'
import type { SeenString } from '../ds/probe.ts'

import type { Commerce } from '../lib/commerce/adapter.ts'
import { BREACHES, scan } from '../lib/commerce/boundary.ts'
import { productOf, reconcile, skuOf } from '../lib/commerce/catalog.ts'
import { fixtureCommerce } from '../lib/commerce/fixture.ts'
import { DUTIES, TERMS, obligationsOf, unstated, type Duty } from '../lib/commerce/obligations.ts'
import type { CartId, Sku, VendorVariant } from '../lib/commerce/types.ts'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const STORE = join(ROOT, 'store')
const DIRTY = join(STORE, 'tests/dirty')
const STUDIO = join(ROOT, 'studio/tests/fixtures')

const drop: Drop = (() => {
	const input = JSON.parse(readFileSync(join(STUDIO, 'clean/aw26-catharsis.json'), 'utf8'))
	const parsed = parseDrop(input, { garments: join(STUDIO, 'garments'), root: ROOT })
	assert.equal(parsed.ok, true, 'the clean drop no longer parses')
	if (!parsed.ok) throw new Error('unreachable')
	return parsed.value
})()

const product = productOf(drop)

// dirty/surface--vendor.ts -> breach 'vendor'
const expectation = (file: string): string => {
	const rule = file.replace(/\.(ts|json)$/, '').split('--')[1]
	assert.ok(rule, `fixture name carries no expectation: ${file}`)
	return rule
}

const dirty = (extension: string): readonly string[] =>
	readdirSync(DIRTY)
		.filter((f) => f.endsWith(extension))
		.sort()

// --- projection -------------------------------------------------------------

test('a variant exists for every colourway and size the drop declares', () => {
	assert.equal(product.variants.length, drop.colourways.length * drop.sizes.length)

	for (const colourway of drop.colourways) {
		for (const size of drop.sizes) {
			const sku = skuOf(drop, colourway, size)
			const variant = product.variants.find((v) => v.sku === sku)
			assert.ok(variant, `no variant for ${sku}`)
			assert.deepEqual(variant.price, drop.price, `${sku} is not priced from the drop`)
		}
	}
})

test('every projected field traces to the drop', () => {
	assert.equal(product.handle, drop.id)
	assert.equal(product.activity, drop.activity)
	assert.equal(product.garment, drop.garment)
	assert.equal(product.art, drop.art.src)
	assert.equal(product.story, drop.story)
	assert.deepEqual(product.window, drop.window)
})

test('the projection is deterministic', () => {
	assert.equal(JSON.stringify(productOf(drop)), JSON.stringify(productOf(drop)))
})

// --- one-way ----------------------------------------------------------------

test('a drifted vendor price is corrected, not adopted', () => {
	const [file] = dirty('.json')
	assert.ok(file, 'no drift fixture')
	assert.equal(expectation(file), 'drift')

	const held = JSON.parse(readFileSync(join(DIRTY, file), 'utf8')) as readonly VendorVariant[]
	const corrections = reconcile([product], held)

	const priced = corrections.find((c) => c.kind === 'price')
	assert.ok(priced, 'the drifted price was adopted')
	assert.deepEqual(priced.drop, drop.price, 'the correction carries the vendor value, not the drop')
	assert.notDeepEqual(priced.vendor, drop.price)

	const stale = corrections.find((c) => c.kind === 'stale')
	assert.ok(stale, 'a vendor sku absent from the drop was left standing')
})

test('a vendor holding what the drop holds needs no correction', () => {
	const held = product.variants.map(({ sku, price }) => ({ sku, price }))
	assert.deepEqual(reconcile([product], held), [])
})

test('publication overwrites the vendor and reports the correction', async () => {
	const commerce = fixtureCommerce()

	const first = await commerce.publish([product])
	assert.equal(first.published.length, product.variants.length)
	assert.deepEqual(first.corrections, [], 'an empty vendor cannot be in drift')

	const cheaper = {
		...product,
		variants: product.variants.map((v) => ({ ...v, price: { ...v.price, amount: 7900 } })),
	}
	const second = await commerce.publish([cheaper])
	assert.ok(
		second.corrections.some((c) => c.kind === 'price'),
		'a vendor value differing from the drop went unreported',
	)

	const third = await commerce.publish([cheaper])
	assert.deepEqual(third.corrections, [], 'republishing the same drop reported a correction')
})

// --- obligations ------------------------------------------------------------

test('pre-order obligations derive from the drop', () => {
	const obligations = obligationsOf(drop)
	assert.equal(obligations.shipBy, drop.make.shipBy)
	assert.equal(obligations.withdrawalDays, TERMS.withdrawalDays)
	assert.equal(obligations.capture, TERMS.capture)
	assert.deepEqual(product.obligations, obligations, 'the product states different terms')
})

// --- obligations at the point of sale ----------------------------------------

// A measured point of sale, as a served page reports one: `Value` renders a
// label and a value as two elements, so each obligation arrives as two strings
// in the region that holds it.
const said = (text: string): SeenString => ({
	region: 'terms',
	text,
	words: text.split(/\s+/).length,
	ranked: true,
})

const sale = (strings: readonly SeenString[], surface: Shot['surface'] = 'product'): Shot => ({
	surface,
	path: `/${drop.id}`,
	seen: {
		width: 1200,
		regions: [],
		sections: [],
		nav: { pages: [], current: [] },
		scroll: { mode: 'on', html: 'visible', body: 'visible' },
		ranks: [],
		strings: [...strings],
		loose: [],
	},
	weight: 0,
	requests: 0,
})

const STATED: readonly SeenString[] = [
	said('ship by'),
	said(drop.make.shipBy),
	said('withdrawal'),
	said(`${TERMS.withdrawalDays} days`),
	said('capture'),
	said(TERMS.capture),
]

test('a point of sale stating both obligations is refused by nothing', () => {
	assert.deepEqual(unstated(sale(STATED), obligationsOf(drop)), [])
})

test('a surface that is not a point of sale carries no obligation', () => {
	assert.deepEqual(unstated(sale([], 'one'), obligationsOf(drop)), [])
})

// One defect each: the date stripped, the date drifted off the drop, and the
// withdrawal right gone.
const WEAKENINGS: readonly (readonly [Duty, readonly SeenString[]])[] = [
	['shipBy', STATED.filter((string) => string.text !== drop.make.shipBy)],
	['shipBy', STATED.map((string) => (string.text === drop.make.shipBy ? said('2027-01-01') : string))],
	['withdrawal', STATED.filter((string) => !/withdrawal|days/.test(string.text))],
]

test('a point of sale missing an obligation is refused, naming both', () => {
	const terms = obligationsOf(drop)

	for (const [duty, strings] of WEAKENINGS) {
		const found = unstated(sale(strings), terms)
		assert.equal(found.length, 1, `${duty} fired ${found.map((f) => f.duty).join(', ') || 'nothing'}`)

		const [fault] = found
		assert.ok(fault)
		assert.equal(fault.duty, duty)
		assert.equal(fault.surface, 'product')
		assert.equal(fault.region, 'terms')

		const owed = duty === 'shipBy' ? terms.shipBy : String(terms.withdrawalDays)
		assert.ok(fault.detail.includes(owed), `the fault does not name what is owed: ${fault.detail}`)
	}
})

test('every duty ships a weakening the audit refuses', () => {
	const covered = new Set(WEAKENINGS.map(([duty]) => duty))
	assert.deepEqual(
		DUTIES.filter((duty) => !covered.has(duty)),
		[],
		'a duty the audit can report ships no weakening',
	)
})

// --- cart -------------------------------------------------------------------

const stocked = async (): Promise<{ commerce: Commerce; id: CartId; sku: Sku }> => {
	const commerce = fixtureCommerce()
	await commerce.publish([product])
	const [sku] = product.variants
	assert.ok(sku)
	return { commerce, id: (await commerce.open()).id, sku: sku.sku }
}

test('the cart total is computed from server lines', async () => {
	const { commerce, id, sku } = await stocked()

	const empty = await commerce.cart(id)
	assert.deepEqual(empty.lines, [])
	assert.equal(empty.total.amount, 0)

	const two = await commerce.setLine(id, sku, 2)
	assert.equal(two.total.amount, drop.price.amount * 2)
	assert.equal(two.total.currency, drop.price.currency)
})

test('a client quantity the server disagrees with is replaced', async () => {
	const { commerce, id, sku } = await stocked()

	const asked = 99
	const cart = await commerce.setLine(id, sku, asked)
	const [line] = cart.lines
	assert.ok(line)

	assert.notEqual(line.qty, asked, 'the client quantity survived the server')
	assert.equal(cart.total.amount, line.price.amount * line.qty, 'the total is not the server lines')

	const fetched = await commerce.cart(id)
	assert.deepEqual(fetched, cart, 'a later read disagrees with the mutation that returned it')
})

test('the cart states the obligations of its lines, and none when it has none', async () => {
	const { commerce, id, sku } = await stocked()

	assert.equal((await commerce.cart(id)).terms, undefined, 'an empty cart states a ship-by')

	const cart = await commerce.setLine(id, sku, 1)
	assert.deepEqual(cart.terms, obligationsOf(drop), 'the cart states terms the drop does not')

	const emptied = await commerce.setLine(id, sku, 0)
	assert.equal(emptied.terms, undefined, 'the terms outlived the last line')
})

// --- checkout ---------------------------------------------------------------

test('checkout is a handoff carrying nothing but a destination', async () => {
	const { commerce, id, sku } = await stocked()
	await commerce.setLine(id, sku, 1)

	const handoff = await commerce.checkout(id)
	assert.deepEqual(Object.keys(handoff), ['url'])
	assert.ok(handoff.url.length > 0)
})

// --- boundary ---------------------------------------------------------------

test('no vendor import and no card field on any served surface', () => {
	assert.deepEqual(
		scan(STORE),
		[],
		'the storefront holds a vendor import or a card field outside the boundary',
	)
})

test('every breach ships a dirty fixture the scan rejects', () => {
	const found = scan(DIRTY)
	assert.ok(found.length > 0, 'the dirty fixtures are no longer rejected')

	for (const file of dirty('.ts')) {
		const breach = expectation(file)
		const hit = found.find((v) => v.file === file && v.breach === breach)
		assert.ok(
			hit,
			`${file} expected ${breach}, got ${found.map((v) => `${v.breach}@${v.file}`).join(', ')}`,
		)
		assert.ok(hit.detail.length > 0, `${file} violation carries no detail`)
	}

	const covered = new Set(dirty('.ts').map(expectation))
	assert.deepEqual(
		BREACHES.filter((b) => !covered.has(b)),
		[],
		'a breach the scan can emit ships no fixture',
	)
})

// --- swap proof -------------------------------------------------------------

test('one file names an implementation, so the swap is one line', () => {
	// The scan above proves no other file outside the boundary names one. This
	// proves the exemption is used rather than vacuous: the choice lives here.
	const picker = readFileSync(join(STORE, 'lib/backend.ts'), 'utf8')
	assert.match(picker, /from '\.\/commerce\/fixture\.ts'/, 'backend.ts names no implementation')
})

test('a flow written against the interface runs on an implementation it never named', async () => {
	// Storefront-shaped: it knows Commerce and nothing about who implements it.
	const buy = async (commerce: Commerce, sku: Sku): Promise<string> => {
		await commerce.publish([product])
		const cart = await commerce.setLine((await commerce.open()).id, sku, 1)
		return (await commerce.checkout(cart.id)).url
	}

	const [variant] = product.variants
	assert.ok(variant)
	assert.ok((await buy(fixtureCommerce(), variant.sku)).length > 0)
})
