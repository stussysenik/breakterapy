// The gate for face-system, minus the half that needs a served page. The token
// source, the emitted rule set and the refusals are provable with no surface
// and no browser; regions, rank monotonicity on a rendered page, fluid sampling
// and string legality are not, and are not asserted here.
//
// Dirty fixture names carry their own expectation, as drop and boundary
// fixtures do: dirty/face/<file>--<rule>.<ext> asserts the scan reports that
// rule in that file, and no other.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { BASE, FOLD, RANKS, STEPS, TONES, VIEWPORT, size, space, tone } from '../ds/scale.ts'
import { emit, rules, tokens } from '../ds/emit.ts'
import { TOKENS } from '../ds/rules.ts'
import { RULES, drifted, scan } from '../ds/lint.ts'
import { CHECKS, audit, expected, type Check, type Expectation } from '../ds/audit.ts'
import { INPUTS, absent, present } from '../ds/inputs.ts'
import { FIELDS, REGIONS, STATES, regionsOf, unbacked } from '../ds/regions.ts'
import { NAV } from '../ds/sections.ts'
import type { Box, Seen, SeenRegion, SeenSection } from '../ds/probe.ts'
import type { Shot } from '../ds/measure.ts'

const DIRTY = fileURLToPath(new URL('./dirty/face/', import.meta.url))
const CLEAN = fileURLToPath(new URL('./fixtures/face/', import.meta.url))
const RULESET = fileURLToPath(new URL('../ds/rules.ts', import.meta.url))

// --- Requirement: one lattice -----------------------------------------------

test('every space step is a multiple of the base', () => {
	for (const step of STEPS) {
		assert.equal(space(step) % BASE, 0, `step ${step} leaves the lattice`)
		assert.equal(space(step), step * BASE)
	}
	assert.equal(new Set(STEPS).size, STEPS.length, 'a step is declared twice')
})

// --- Requirement: hierarchy is declared and monotonic ------------------------

test('ranks descend, so index is hierarchy', () => {
	RANKS.forEach((rank, index) => {
		const next = RANKS[index + 1]
		if (next === undefined) return
		assert.ok(rank.min > next.min, `${rank.name} does not outrank ${next.name} at the narrow end`)
		assert.ok(rank.max > next.max, `${rank.name} does not outrank ${next.name} at the wide end`)
	})
	assert.equal(new Set(RANKS.map((r) => r.name)).size, RANKS.length)
})

// --- Requirement: fluid across the whole range -------------------------------

test('a fluid rank is continuous and meets both ends', () => {
	const CLAMP = /^clamp\((-?[\d.]+)px, (-?[\d.]+)px \+ (-?[\d.]+)vw, (-?[\d.]+)px\)$/

	for (const rank of RANKS) {
		const css = size(rank)

		if (rank.min === rank.max) {
			assert.equal(css, `${rank.min}px`, `${rank.name} is fixed and should emit one length`)
			continue
		}

		const parts = CLAMP.exec(css)
		assert.ok(parts, `${rank.name} does not emit a clamp: ${css}`)
		const [, low, intercept, slope, high] = parts.map(Number)
		assert.equal(low, rank.min)
		assert.equal(high, rank.max)

		// The middle term is the line through both ends. Evaluated at either end
		// it lands on the clamp bound, so no width can produce a step.
		const at = (w: number): number => (intercept ?? 0) + ((slope ?? 0) * w) / 100
		assert.ok(Math.abs(at(VIEWPORT.min) - rank.min) < 0.25, `${rank.name} steps at the narrow end`)
		assert.ok(Math.abs(at(VIEWPORT.max) - rank.max) < 0.25, `${rank.name} steps at the wide end`)
	}
})

// --- Requirement: the token source is the only origin of values --------------

test('surfaces are achromatic by construction', () => {
	for (const t of TONES) {
		assert.equal(tone(t), `oklch(${t.l} 0 0)`, `${t.name} carries chroma`)
	}
})

test('every utility resolves through a declared token', () => {
	const declared = new Set(tokens().map(([name]) => name))
	assert.deepEqual(declared, new Set(Object.keys(TOKENS)))

	for (const [utility, decls] of rules()) {
		for (const value of Object.values(decls)) {
			for (const match of value.matchAll(/var\((--[\w-]+)\)/g)) {
				assert.ok(declared.has(match[1] ?? ''), `${utility} reaches undeclared ${match[1]}`)
			}
			assert.doesNotMatch(value, /\d+px/, `${utility} restates a value instead of naming it`)
		}
	}

	const names = rules().map(([name]) => name)
	assert.equal(new Set(names).size, names.length, 'a utility is emitted twice')
})

test('emission is deterministic', () => {
	assert.equal(emit(), emit())
})

test('the committed rule set matches the source', () => {
	assert.equal(drifted(readFileSync(RULESET, 'utf8')), false, 'rules.ts is stale; re-emit it')
})

test('a renamed token is detected as drift', () => {
	assert.equal(drifted(emit().replace('--s-1', '--s-one')), true)
})

// --- Requirement: raw values are refused -------------------------------------

const fixtures = (dir: string): readonly string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isFile() ? [entry.name] : []))

test('each dirty fixture fires exactly the rule it names', () => {
	const found = scan(DIRTY)

	for (const file of fixtures(DIRTY)) {
		const named = file.split('--')[1]?.replace(/\.\w+$/, '')
		const hits = found.filter((v) => v.file === file)

		assert.ok(hits.length > 0, `${file} is refused by nothing`)
		for (const hit of hits) {
			assert.equal(hit.rule, named, `${file} fired ${hit.rule} as well`)
			assert.ok(hit.line > 0 && hit.detail.length > 0, `${file} refusal names nothing`)
		}
	}
})

test('every rule ships a fixture that fires it', () => {
	const fired = new Set(scan(DIRTY).map((v) => v.rule))
	for (const rule of RULES) {
		assert.ok(fired.has(rule), `no dirty fixture fires ${rule}`)
	}
})

test('a legal surface is refused by nothing', () => {
	assert.deepEqual(scan(CLEAN), [])
})

// --- The measured gates ------------------------------------------------------
//
// A dirty fixture for a measured gate is a measurement, not a file: what the
// layout, rank, fluid and string gates read is what a browser computed, so the
// thing to weaken is that reading. Each fixture below is a clean measurement of
// the drop surface with one property broken.
//
// `rank` and `fluid` are not independent on a well-formed page — an element
// rendering at another rank's size is off its own clamp by construction — so
// the rank fixture is asserted to fire rank, not to fire nothing else.

const WIDTH = VIEWPORT.min
const FRAME: Box = { x: 0, y: 0, w: WIDTH, h: 4000 }

const held = (name: string, at: number, rows = 1, chars = 4): SeenRegion => ({
	name,
	box: { x: 0, y: at * 40, w: WIDTH, h: 24 },
	parent: null,
	within: FRAME,
	mesh: null,
	state: null,
	rows,
	chars,
})

/** A section that opens and closes on the fold it declares. */
const section = (name: string, y: number, h: number, declared = space(FOLD)): SeenSection => ({
	name,
	declared,
	opens: declared,
	closes: declared,
	box: { x: 0, y, w: WIDTH, h },
})

const SH = 800

const clean = (): Seen => ({
	width: WIDTH,
	regions: regionsOf('one').map((region, at) => held(region.name, at)),
	sections: [
		section('loading', 0, SH, 0),
		section('mark', SH, SH),
		section('held', SH * 2, SH),
	],
	nav: { pages: [...NAV], current: [] },
	scroll: { mode: 'on', html: 'visible', body: 'visible' },
	ranks: RANKS.map((rank, index) => ({
		rank: index,
		size: expected(rank, WIDTH),
		region: 'title',
		text: rank.name,
	})),
	strings: [
		{ region: 'window', text: '2026-09-15', words: 1, ranked: true },
		{ region: 'price', text: 'price', words: 1, ranked: true },
		{ region: 'story', text: 'The floor is where the day gets processed.', words: 8, ranked: true },
	],
	loose: [],
})

const shot = (seen: Seen): Shot[] => [
	{ surface: 'one', path: '/', seen, weight: 0, requests: 0 },
]

const fired = (seen: Seen, want: Expectation = {}): readonly Check[] =>
	audit(shot(seen), want).map((fault) => fault.check)

test('a clean measurement is refused by nothing', () => {
	assert.deepEqual(audit(shot(clean())), [])
})

const WEAKENINGS: readonly (readonly [Check, () => Seen, Expectation])[] = [
	[
		'region',
		() => ({ ...clean(), regions: clean().regions.slice(1) }),
		{},
	],
	[
		'overlap',
		() => {
			const regions = clean().regions.map((region) => ({ ...region }))
			const second = regions[1]
			const first = regions[0]
			if (first !== undefined && second !== undefined) second.box = { ...first.box }
			return { ...clean(), regions }
		},
		{},
	],
	[
		'bounds',
		() => {
			const regions = clean().regions.map((region) => ({ ...region }))
			const first = regions[0]
			if (first !== undefined) first.box = { ...first.box, w: WIDTH + 24 }
			return { ...clean(), regions }
		},
		{},
	],
	['loose', () => ({ ...clean(), loose: ['praha'] }), {}],
	[
		'rows',
		() => {
			const regions = clean().regions.map((region) => ({ ...region }))
			const first = regions[0]
			if (first !== undefined) {
				first.rows = 0
				first.chars = 12
			}
			return { ...clean(), regions }
		},
		{},
	],
	[
		'rank',
		() => {
			const ranks = clean().ranks.map((entry) => ({ ...entry }))
			const low = ranks[RANKS.length - 1]
			if (low !== undefined) low.size = expected(RANKS[0], WIDTH)
			return { ...clean(), ranks }
		},
		{},
	],
	[
		'fluid',
		() => {
			const ranks = clean().ranks.map((entry) => ({ ...entry }))
			const first = ranks[0]
			if (first !== undefined) first.size = first.size + 3
			return { ...clean(), ranks }
		},
		{},
	],
	[
		'chrome',
		() => ({
			...clean(),
			strings: [
				...clean().strings,
				{ region: 'window', text: 'Choose your size', words: 3, ranked: true },
			],
		}),
		{},
	],
	[
		'prose',
		() => ({
			...clean(),
			strings: [
				...clean().strings,
				{
					region: 'story',
					text: 'breaking is a practice that carries the day out of the body and onto the floor where it can finally be looked at',
					words: 23,
					ranked: true,
				},
			],
		}),
		{},
	],
	[
		'fold',
		() => ({ ...clean(), sections: [{ ...section('drop', 0, FRAME.h), opens: space(1) }] }),
		{},
	],
	[
		'scroll',
		() => ({ ...clean(), scroll: { ...clean().scroll, mode: null } }),
		{},
	],
	[
		'state',
		() => {
			const regions = clean().regions.map((region) => ({ ...region }))
			const first = regions[0]
			if (first !== undefined) first.state = 'mesh'
			return { ...clean(), regions }
		},
		{},
	],
	[
		'mesh',
		() => {
			const regions = clean().regions.map((region) => ({ ...region }))
			const first = regions[0]
			if (first !== undefined) first.mesh = 'a'.repeat(64)
			return { ...clean(), regions }
		},
		{ mesh: 'b'.repeat(64) },
	],
	[
		'nav',
		() => ({ ...clean(), nav: { pages: [...NAV], current: ['seasons'] } }),
		{},
	],
	[
		'nav',
		() => ({ ...clean(), nav: { pages: NAV.filter((name) => name !== 'seasons'), current: [] } }),
		{},
	],
	[
		'nav',
		() => ({ ...clean(), nav: { pages: [...NAV], current: NAV.slice(0, 2) } }),
		{},
	],
	[
		'region',
		() => {
			const regions = clean().regions.map((region) => ({ ...region }))
			const first = regions[0]
			if (first !== undefined) regions.push({ ...first, name: 'story', parent: 'root' })
			return { ...clean(), regions }
		},
		{},
	],
]

test('each weakening fires the gate it weakens', () => {
	for (const [check, weaken, want] of WEAKENINGS) {
		assert.ok(fired(weaken(), want).includes(check), `${check} passed a measurement that breaks it`)
	}
})

test('every measured check ships a weakening', () => {
	const covered = new Set(WEAKENINGS.map(([check]) => check))
	for (const check of CHECKS) assert.ok(covered.has(check), `no weakening fires ${check}`)
})

test('an empty surface with a sentence is refused, with or without a rank', () => {
	const seen = clean()
	const regions = seen.regions.map((region) => ({ ...region }))
	const first = regions[0]
	assert.ok(first !== undefined)
	first.rows = 0
	first.chars = 'No drops yet'.length
	assert.ok(fired({ ...seen, regions }).includes('rows'))

	const ranked = fired({
		...seen,
		strings: [...seen.strings, { region: 'window', text: 'No drops yet', words: 3, ranked: true }],
	})
	assert.ok(ranked.includes('chrome'), 'roadmap state passed as a chrome string')
})

// --- Requirement: a fold is a declared value ---------------------------------

test('a section leaves the fold three ways, and each names the section', () => {
	const base = clean()

	const declared = fired({ ...base, sections: [section('drop', 0, 400, space(4))] })
	assert.ok(declared.includes('fold'), 'a section declared a boundary the scale does not hold')

	// The attribute and the computed padding come from different sources, so a
	// fold that never reached the page is a fault rather than a flush section.
	const unapplied = fired({ ...base, sections: [{ ...section('drop', 0, 400), opens: 0 }] })
	assert.ok(unapplied.includes('fold'), 'a fold that never applied passed')

	const spaced = fired({ ...base, sections: [section('a', 0, 400), section('b', 480, 400)] })
	assert.ok(spaced.includes('fold'), 'undeclared space between two sections passed')

	const abutting = fired({ ...base, sections: [section('a', 0, 400), section('b', 400, 400)] })
	assert.ok(!abutting.includes('fold'), 'two abutting sections were refused')

	const flush = fired({ ...base, sections: [section('splash', 0, 400, 0)] })
	assert.ok(!flush.includes('fold'), 'a flush section was refused')
})

test('a section reaches its boundary by name, and any other block value is refused', () => {
	const found = scan(DIRTY).filter((violation) => violation.rule === 'fold')
	assert.ok(found.length > 0, 'a section opened off the fold reached a surface')
	for (const hit of found) assert.ok(hit.detail.includes('not the fold'), hit.detail)
})

// --- Requirement: scroll is interpolated on editorial surfaces only ----------

test('interpolation is judged by the surface class, and the scroller must stay the document', () => {
	const base = clean()
	const cart = (seen: Seen): readonly Check[] =>
		audit([{ surface: 'cart', path: '/cart', seen, weight: 0, requests: 0 }]).map((fault) => fault.check)

	assert.ok(
		fired({ ...base, scroll: { ...base.scroll, mode: null } }).includes('scroll'),
		'an editorial surface interpolating nothing passed',
	)
	assert.ok(
		cart({ ...base, scroll: { ...base.scroll, mode: 'on' } }).includes('scroll'),
		'a chrome surface interpolating scroll passed',
	)
	assert.deepEqual(cart({ ...base, scroll: { ...base.scroll, mode: null } }).includes('scroll'), false)

	// A replaced scrollbar takes the keyboard with it, whatever it puts back.
	for (const taken of ['hidden', 'clip']) {
		assert.ok(
			fired({ ...base, scroll: { ...base.scroll, html: taken } }).includes('scroll'),
			`html overflow ${taken} passed`,
		)
		assert.ok(
			fired({ ...base, scroll: { ...base.scroll, body: taken } }).includes('scroll'),
			`body overflow ${taken} passed`,
		)
	}
})

// --- Requirement: the garment region has two declared states -----------------

test('the garment region renders one declared state, and neither is an absence', () => {
	const viewer = REGIONS.product.find((region) => region.name === 'viewer')
	assert.ok(viewer !== undefined, 'the product surface declares no garment region')
	assert.deepEqual(viewer.states, STATES)
	assert.ok((viewer.states?.length ?? 0) > 1, 'a state is a choice between at least two')

	// Both states are measured the same way: the region is present, carries a
	// declared state, and is backed by fields the drop holds. The placement state
	// is a state the gate asserts, not an emptiness it tolerates.
	const product = (state: string | null, mesh: string | null = null): readonly Check[] => {
		const regions = regionsOf('product').map((region, at) => ({
			...held(region.name, at),
			state: region.name === 'viewer' ? state : null,
			mesh: region.name === 'viewer' ? mesh : null,
		}))
		const seen: Seen = { ...clean(), regions, sections: [section('product', 0, FRAME.h)] }
		return audit([{ surface: 'product', path: '/p', seen, weight: 0, requests: 0 }]).map((f) => f.check)
	}

	const digest = 'a'.repeat(64)
	assert.ok(!product('placement').includes('state'), 'the placement state was refused')
	assert.ok(!product('mesh', digest).includes('state'), 'the mesh state was refused')
	assert.ok(product(null).includes('state'), 'a garment region rendering no state passed')
	assert.ok(product('stills').includes('state'), 'an undeclared state passed')

	// The state is resolved, never chosen: it agrees with the mesh on disk.
	assert.ok(product('mesh').includes('state'), 'the mesh state passed with no mesh behind it')
	assert.ok(product('placement', digest).includes('state'), 'the placement state passed over a mesh')
	assert.deepEqual(unbacked(), [], 'a state added a field the drop does not hold')
})

// --- Requirement: declared visual inputs are required, never defaulted --------

test('an absent input is named, and nothing stands in for it', () => {
	const nowhere = fileURLToPath(new URL('./fixtures/face/', import.meta.url))
	const missing = absent(nowhere)
	assert.equal(missing.length, INPUTS.length, 'an input resolved where no artifact exists')
	for (const input of missing) {
		assert.ok(input.path.length > 0 && input.decision.length > 0, `${input.name} names nothing`)
	}
	assert.deepEqual(present(nowhere), [])
})

// --- Requirement: structure derives from the schema --------------------------

test('every surface region is backed by a drop field', () => {
	assert.deepEqual(unbacked(), [])
})

test('a region naming an absent field is unbacked', () => {
	assert.ok(FIELDS.has('window.opens'))
	assert.equal(FIELDS.has('window.reopens'), false)
})
