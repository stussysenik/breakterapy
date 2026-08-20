// The gate for agent-legibility, minus the half that needs a served page. The
// drop under test is the one studio already holds — a second copy here would be
// the exact defect this capability exists to refuse.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

import { parseDrop } from '../../studio/schema/parse.ts'
import type { Drop } from '../../studio/schema/drop.ts'

import type { Shot } from '../ds/measure.ts'
import type { SeenString } from '../ds/probe.ts'

import { AVAILABILITY, decimal, graph, iso, ldOf, serialize } from '../agent/data.ts'
import { STATE, drift, entries, xml } from '../agent/feed.ts'
import { FIELDS, graphOf, mismatches } from '../agent/parity.ts'
import { FAULTS, scan } from '../agent/source.ts'
import { skuOf } from '../lib/commerce/catalog.ts'
import { TERMS, obligationsOf } from '../lib/commerce/obligations.ts'
import { money } from '../lib/show.ts'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const STORE = join(ROOT, 'store')
const DIRTY = join(STORE, 'tests/dirty/agent')
const STUDIO = join(ROOT, 'studio/tests/fixtures')
const CLEAN = join(STUDIO, 'clean/aw26-catharsis.json')

const parse = (mutate: (input: Record<string, unknown>) => void = () => {}): Drop => {
	const input = JSON.parse(readFileSync(CLEAN, 'utf8')) as Record<string, unknown>
	mutate(input)
	const parsed = parseDrop(input, { garments: join(STUDIO, 'garments'), root: ROOT })
	assert.equal(parsed.ok, true, 'the clean drop no longer parses')
	if (!parsed.ok) throw new Error('unreachable')
	return parsed.value
}

const drop = parse()

const colourway = drop.colourways[0]
assert.ok(colourway, 'the fixture declares no colourway')

/** A day inside the window, and a day past it. Neither is read from the clock. */
const OPEN = drop.window.opens
const SHUT = '2099-01-01'

const ld = ldOf(drop, colourway, OPEN)

// --- Requirement: structured data is emitted from the drop --------------------

test('every emitted value traces to a drop field', () => {
	assert.equal(ld.name.includes(drop.id), true)
	assert.equal(ld.description, drop.story)
	assert.equal(ld.category, drop.activity)
	assert.equal(ld.color, colourway)
	assert.deepEqual(ld.size, drop.sizes)
	assert.equal(ld['@id'].endsWith(`/${drop.id}/${colourway}`), true)
})

test('an offer exists for every size, priced from the drop', () => {
	assert.equal(ld.offers.length, drop.sizes.length)

	const terms = obligationsOf(drop)
	for (const size of drop.sizes) {
		const sku = skuOf(drop, colourway, size)
		const offer = ld.offers.find((held) => held.sku === sku)
		assert.ok(offer, `no offer for ${sku}`)
		assert.equal(offer.price, decimal(drop.price))
		assert.equal(offer.priceCurrency, iso(drop.price))
		assert.equal(offer.priceValidUntil, drop.window.closes)
		assert.equal(offer.availabilityStarts, terms.shipBy)
	}
})

test('the graph covers every colourway the drop declares', () => {
	const held = graph([drop], OPEN)
	assert.equal(held.length, drop.colourways.length)
	assert.deepEqual(
		held.map((product) => product.color),
		[...drop.colourways],
	)
})

test('a closed window is emitted as a closed run', () => {
	assert.equal(ld.offers[0]?.availability, AVAILABILITY.open)
	assert.equal(ldOf(drop, colourway, SHUT).offers[0]?.availability, AVAILABILITY.closed)
})

test('the serialized graph cannot close the element that carries it', () => {
	assert.equal(serialize(ld).includes('<'), false)
	assert.deepEqual(graphOf(`<script type="application/ld+json">${serialize(ld)}</script>`), ld)
})

// --- Requirement: the feed derives from the same source ------------------------

test('the feed holds one item per purchasable variant', () => {
	const held = entries([drop], OPEN)
	assert.equal(held.length, drop.colourways.length * drop.sizes.length)

	for (const entry of held) {
		assert.equal(entry.price, `${decimal(drop.price)} ${iso(drop.price)}`)
		assert.equal(entry.ships, drop.make.shipBy)
		assert.equal(entry.state, STATE.open)
	}
})

test('the feed is byte-identical across regeneration', () => {
	assert.equal(xml(entries([drop], OPEN)), xml(entries([drop], OPEN)))
})

test('a closed window is fed as a closed run', () => {
	assert.equal(entries([drop], SHUT).every((entry) => entry.state === STATE.closed), true)
})

test('a drop whose price changed produces a feed carrying the new price', () => {
	const repriced = parse((input) => {
		input['price'] = { ...(input['price'] as object), amount: 7900 }
	})
	assert.notEqual(repriced.price.amount, drop.price.amount, 'the fixture already priced 7900')

	const fresh = xml(entries([repriced], OPEN))
	assert.equal(fresh.includes(decimal(repriced.price)), true)
	assert.equal(fresh.includes(`${decimal(drop.price)} ${iso(drop.price)}`), false)
})

test('a stale feed is refused, reporting both values', () => {
	const before = xml(entries([drop], OPEN))
	const after = xml(entries([drop], SHUT))

	assert.deepEqual(drift(before, before), [])

	const found = drift(before, after)
	assert.equal(found.length, 1)
	const line = found[0] ?? ''
	assert.equal(line.includes(STATE.open), true, line)
	assert.equal(line.includes(STATE.closed), true, line)
})

// --- Requirement: structured data and surface agree ---------------------------

// A measured product surface, as a served page reports one: `Value` renders a
// label and a value as two elements, and the selection renders one command per
// size, so each arrives as its own string in the region that holds it.
const seen = (region: string, text: string): SeenString => ({
	region,
	text,
	words: text.split(/\s+/).length,
	ranked: true,
})

const RENDERED: readonly SeenString[] = [
	seen('price', 'price'),
	seen('price', money(drop.price)),
	...drop.sizes.map((size) => seen('select', size)),
	seen('select', 'add'),
	seen('terms', 'ship by'),
	seen('terms', drop.make.shipBy),
	seen('terms', 'withdrawal'),
	seen('terms', `${TERMS.withdrawalDays} days`),
]

const shot = (strings: readonly SeenString[]): Shot => ({
	surface: 'product',
	path: `/${drop.id}/${colourway}`,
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

test('a surface rendering what the graph emits is refused by nothing', () => {
	assert.deepEqual(mismatches(drop, ld, shot(RENDERED), OPEN), [])
})

test('every field the specification names is compared', () => {
	assert.deepEqual([...FIELDS], ['price', 'availability', 'sizes', 'shipBy'])
})

test('a price the surface does not render is refused, reporting both', () => {
	const drifted = { ...ld, offers: ld.offers.map((offer) => ({ ...offer, price: '79.00' })) }

	const found = mismatches(drop, drifted, shot(RENDERED), OPEN)
	const fault = found.find((mismatch) => mismatch.field === 'price')
	assert.ok(fault, 'a drifted price went unreported')
	assert.equal(fault.emitted.includes('79.00'), true)
	assert.equal(fault.rendered.includes(money(drop.price)), true)
})

test('a surface rendering a price the drop does not hold is refused', () => {
	const surface = shot(RENDERED.filter((string) => string.text !== money(drop.price)))
	const found = mismatches(drop, ld, surface, OPEN)
	assert.equal(
		found.some((mismatch) => mismatch.field === 'price'),
		true,
		'a region that stopped printing the price went unreported',
	)
})

test('a size set the surface does not offer is refused, reporting both', () => {
	const short = drop.sizes.slice(0, 1)
	const found = mismatches(drop, { ...ld, size: short }, shot(RENDERED), OPEN)
	const fault = found.find((mismatch) => mismatch.field === 'sizes')
	assert.ok(fault, 'a short size set went unreported')
	assert.equal(fault.emitted, short.join(' '))
	assert.equal(fault.rendered.split(' ').length, drop.sizes.length)
})

test('a ship-by the surface does not state is refused, reporting both', () => {
	const drifted = {
		...ld,
		offers: ld.offers.map((offer) => ({ ...offer, availabilityStarts: '2027-01-01' })),
	}
	const found = mismatches(drop, drifted, shot(RENDERED), OPEN)
	const fault = found.find((mismatch) => mismatch.field === 'shipBy')
	assert.ok(fault, 'a drifted ship-by went unreported')
	assert.equal(fault.emitted, '2027-01-01')
	assert.equal(fault.rendered.includes(drop.make.shipBy), true)
})

test('a closed window still advertising availability is refused, naming the window', () => {
	const shut = ldOf(drop, colourway, SHUT)
	assert.equal(shut.offers[0]?.availability, AVAILABILITY.closed, 'the emission is not closed')

	const advertising = {
		...shut,
		offers: shut.offers.map((offer) => ({ ...offer, availability: AVAILABILITY.open })),
	}
	const found = mismatches(drop, advertising, shot(RENDERED), SHUT)
	const fault = found.find((mismatch) => mismatch.field === 'availability')
	assert.ok(fault, 'a closed run advertising availability went unreported')
	assert.equal(fault.emitted, AVAILABILITY.open)
	assert.equal(fault.rendered.includes(drop.window.closes), true)
})

test('a document carrying no graph reads as none', () => {
	assert.equal(graphOf('<html><body></body></html>'), undefined)
})

// --- Requirement: one source of truth, and no shopping ------------------------

test('the storefront authors no structured data outside the emission module', () => {
	assert.deepEqual(scan(STORE), [])
})

// dirty/agent/ui/surface--authored.tsx -> fault 'authored'
const expectation = (file: string): string => {
	const rule = file.replace(/\.tsx?$/, '').split('--')[1]
	assert.ok(rule, `fixture name carries no expectation: ${file}`)
	return rule
}

test('each dirty fixture is refused by the fault its name carries', () => {
	const found = scan(DIRTY)
	assert.equal(found.length > 0, true, 'no dirty fixture was refused')

	for (const violation of found) {
		assert.equal(violation.fault, expectation(violation.file), violation.file)
	}

	for (const fault of FAULTS) {
		assert.equal(
			found.some((violation) => violation.fault === fault),
			true,
			`nothing exercises the ${fault} refusal`,
		)
	}
})
