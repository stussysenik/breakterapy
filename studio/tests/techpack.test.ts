// The gate for techpack. A bundle is proven the way the drop gate proves a
// drop: one tree that packs, then the single input changed that each refusal is
// about. A bundle that failed for every reason at once would prove nothing
// about any of them.
//
// Provenance is proven against authored bundles rather than against composed
// ones. A bundle this file's own composer produced agrees with the composer by
// construction; a hand-authored one is the failure the gate exists to catch.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { digest } from '../schema/canon.ts'
import type { Drop } from '../schema/drop.ts'
import { parseDrop } from '../schema/parse.ts'
import { QUOTES } from '../cmd/gates.ts'
import {
	type Bundle,
	type FaultRule,
	type Sources,
	FAULTS,
	canonBundle,
	hashBundle,
	resolveBundle,
} from '../techpack/bundle.ts'
import { ORDERS, cleared, orders } from '../techpack/order.ts'
import { trace } from '../techpack/trace.ts'
import { pack } from '../techpack/pack.ts'

const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url))
const DIRTY = fileURLToPath(new URL('./dirty/pack/', import.meta.url))
const REPO = fileURLToPath(new URL('../../', import.meta.url))

const DROP = 'aw26-catharsis'

/** Every fault rule this file made fire. The closed set is asserted against it last. */
const fired = new Set<FaultRule>()

const note = (rules: readonly FaultRule[]): void => {
	for (const rule of rules) fired.add(rule)
}

/**
 * A repository holding one parseable drop, its garment, a matching quote and an
 * order record clearing 41 against a minimum of 40. Every refusal below is this
 * tree minus or plus one thing.
 */
const tree = (): string => {
	const root = mkdtempSync(join(tmpdir(), 'pack-'))
	cpSync(join(FIXTURES, 'garments'), join(root, 'garments'), { recursive: true })
	mkdirSync(join(root, 'drops'), { recursive: true })
	cpSync(join(FIXTURES, 'clean', `${DROP}.json`), join(root, 'drops', `${DROP}.json`))
	// The print master a drop's parse measures, resolved under this tree's root.
	mkdirSync(join(root, 'art'), { recursive: true })
	cpSync(join(REPO, 'art', 'catharsis-master.avif'), join(root, 'art', 'catharsis-master.avif'))
	cpSync(join(FIXTURES, 'orders.json'), join(root, ORDERS))
	cpSync(join(FIXTURES, 'makers.json'), join(root, QUOTES))
	return root
}

const parse = (root: string): Drop => {
	const input = JSON.parse(readFileSync(join(root, 'drops', `${DROP}.json`), 'utf8')) as unknown
	const parsed = parseDrop(input, { garments: join(root, 'garments'), root })
	assert.equal(parsed.ok, true, 'the fixture drop no longer parses')
	if (!parsed.ok) throw new Error('unreachable')
	return parsed.value
}

/** The clean bundle and the sources it was cut from, for the provenance cases. */
const composed = (root: string): { bundle: Bundle; sources: Sources } => {
	const packed = resolveBundle(root, parse(root), orders(root), {
		maker: 'fixture',
		unitCost: 2600,
		moq: 40,
		leadDays: 30,
	})
	assert.equal(packed.ok, true, 'the clean tree no longer composes')
	if (!packed.ok) throw new Error('unreachable')
	return { bundle: packed.value, sources: packed.sources }
}

const authored = (name: string): Bundle =>
	JSON.parse(readFileSync(join(DIRTY, name), 'utf8')) as Bundle

// --- Quantities ------------------------------------------------------------

test('quantities count cleared orders and nothing else', () => {
	const root = tree()
	const { bundle } = composed(root)

	const at = (size: string): number =>
		bundle.quantities.find((q) => q.size === size)?.value ?? -1

	// The record holds three cleared and two reserved at s, and one abandoned at xl.
	assert.equal(at('s'), 3)
	assert.equal(at('m'), 14)
	assert.equal(at('l'), 16)
	assert.equal(at('xl'), 8)

	// Twelve recorded, two reserved and one abandoned: nine buy fabric.
	assert.equal(cleared(orders(root), DROP).length, 9)
	rmSync(root, { recursive: true, force: true })
})

test('a run below the minimum refuses, reporting the shortfall per size', () => {
	const root = tree()
	cpSync(join(DIRTY, 'orders--short.json'), join(root, ORDERS))

	const packed = resolveBundle(root, parse(root), orders(root), {
		maker: 'fixture',
		unitCost: 2600,
		moq: 40,
		leadDays: 30,
	})
	assert.equal(packed.ok, false)
	if (packed.ok) return

	note(packed.faults.map((f) => f.rule))
	const short = packed.faults.find((f) => f.rule === 'short')
	assert.ok(short, 'a short run produced no shortfall')
	assert.match(short.detail, /28 of 40, short 12/)
	assert.match(short.detail, /s 3, m 8, l 12, xl 5/)
	rmSync(root, { recursive: true, force: true })
})

// --- Composition -----------------------------------------------------------

test('an absent pattern export refuses, naming the artifact', () => {
	const root = tree()
	const file = join(root, 'drops', `${DROP}.json`)
	const data = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>
	writeFileSync(file, JSON.stringify({ ...data, garment: 'cargo', art: { ...data.art as Record<string, unknown>, place: { x: 10, y: 10, w: 180, h: 240 } } }))
	const drop = parse(root)
	rmSync(join(root, 'garments', 'cargo', 'pattern.dxf'))

	const packed = resolveBundle(root, drop, orders(root), {
		maker: 'fixture',
		unitCost: 2600,
		moq: 40,
		leadDays: 30,
	})
	assert.equal(packed.ok, false)
	if (packed.ok) return

	note(packed.faults.map((f) => f.rule))
	assert.equal(packed.faults.length, 1)
	assert.equal(packed.faults[0]?.rule, 'artifact')
	assert.match(String(packed.faults[0]?.detail), /pattern\.dxf/)
	rmSync(root, { recursive: true, force: true })
})

test('a run with no recorded maker terms refuses', () => {
	const root = tree()
	rmSync(join(root, QUOTES))

	const result = pack(root, DROP)
	assert.equal(result.ok, false)
	if (result.ok) return

	note(result.faults.map((f) => f.rule))
	assert.equal(result.faults[0]?.rule, 'terms')
	assert.match(String(result.faults[0]?.detail), /fixture/)
	rmSync(root, { recursive: true, force: true })
})

test('the bundle carries every field the maker produces from', () => {
	const root = tree()
	const file = join(root, 'drops', `${DROP}.json`)
	const data = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>
	writeFileSync(file, JSON.stringify({ ...data, garment: 'cargo', art: { ...data.art as Record<string, unknown>, place: { x: 10, y: 10, w: 180, h: 240 } } }))
	const { bundle } = composed(root)

	assert.ok('pattern' in bundle, 'cargo is cut from a pattern and the bundle states one')
	if ('pattern' in bundle) assert.equal(bundle.pattern.value, 'garments/cargo/pattern.dxf')
	assert.deepEqual(bundle.printable.value, { w: 200, h: 260 })
	assert.equal(bundle.fit.value.silhouette, 'bottom')
	assert.equal(bundle.fit.value.rows.length, 4)
	assert.deepEqual([...bundle.materials.value], ['bone', 'ink'])
	assert.equal(bundle.shipBy.value, '2026-11-15')
	assert.equal(bundle.terms.value.moq, 40)
	rmSync(root, { recursive: true, force: true })
})

test('a blank garment states the supplier and sku, and no pattern path', () => {
	// The single changed input is the garment. Same drop, same orders, same quote:
	// only the making method moves, so what the bundle states about it is isolated.
	const root = tree()
	const file = join(root, 'drops', `${DROP}.json`)
	const authored = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>
	writeFileSync(file, JSON.stringify({ ...authored, garment: 'hoodie' }))

	const { bundle, sources } = composed(root)

	assert.ok(!('pattern' in bundle), 'a blank has no pattern export to state')
	assert.ok('blank' in bundle, 'a blank states what the maker buys')
	if ('blank' in bundle) {
		assert.deepEqual(bundle.blank.value, { supplier: 'fixture', sku: 'HW-400-BONE' })
		assert.equal(bundle.blank.from, 'garment.blank')
	}
	assert.deepEqual(trace(bundle, sources), [], 'a blank bundle traces to its sources')
	rmSync(root, { recursive: true, force: true })
})

// --- Provenance ------------------------------------------------------------

test('a composed bundle traces every field to its source', () => {
	const root = tree()
	const { bundle, sources } = composed(root)
	assert.deepEqual(trace(bundle, sources), [])
	rmSync(root, { recursive: true, force: true })
})

test('a hand-authored value names a source that holds something else', () => {
	const root = tree()
	const file = join(root, 'drops', `${DROP}.json`)
	const data = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>
	writeFileSync(file, JSON.stringify({ ...data, garment: 'cargo', art: { ...data.art as Record<string, unknown>, place: { x: 10, y: 10, w: 180, h: 240 } } }))
	const { sources } = composed(root)

	const faults = trace(authored('shipBy--source.json'), sources)
	note(faults.map((f) => f.rule))
	assert.equal(faults.length, 1)
	assert.equal(faults[0]?.field, 'shipBy')
	assert.match(String(faults[0]?.detail), /drop\.make\.shipBy holds "2026-11-15"/)
	rmSync(root, { recursive: true, force: true })
})

test('a quantity counting an unpaid reservation names the order it counted', () => {
	const root = tree()
	const { sources } = composed(root)

	const faults = trace(authored('quantities--source.json'), sources)
	note(faults.map((f) => f.rule))
	assert.ok(faults.some((f) => /names order o4, which is reserved/.test(f.detail)))
	assert.ok(faults.some((f) => /states 4; the orders it names total 3/.test(f.detail)))
	rmSync(root, { recursive: true, force: true })
})

test('a quantity omitting a cleared order is caught', () => {
	const root = tree()
	const { bundle, sources } = composed(root)

	const thinned: Bundle = {
		...bundle,
		quantities: bundle.quantities.map((q) => (q.size === 'm' ? { ...q, value: 8, from: ['o6'] } : q)),
	}
	const faults = trace(thinned, sources)
	note(faults.map((f) => f.rule))
	assert.ok(faults.some((f) => /omits cleared o7/.test(f.detail)))
	rmSync(root, { recursive: true, force: true })
})

test('a size the drop runs and the bundle skips is caught', () => {
	const root = tree()
	const { bundle, sources } = composed(root)

	const faults = trace({ ...bundle, quantities: bundle.quantities.filter((q) => q.size !== 'xl') }, sources)
	note(faults.map((f) => f.rule))
	assert.ok(faults.some((f) => /the drop runs xl and the bundle states no quantity/.test(f.detail)))
	rmSync(root, { recursive: true, force: true })
})

// --- Determinism -----------------------------------------------------------

test('a regenerated bundle is byte-identical and its hash is equal', () => {
	const root = tree()

	const first = pack(root, DROP)
	const bytes = readFileSync(join(root, 'bin/pack', DROP, 'bundle.json'), 'utf8')
	rmSync(join(root, 'bin'), { recursive: true, force: true })
	const second = pack(root, DROP)

	assert.equal(first.ok, true)
	assert.equal(second.ok, true)
	if (!first.ok || !second.ok) return

	assert.equal(canonBundle(first.bundle), canonBundle(second.bundle))
	assert.equal(first.hash, second.hash)
	assert.equal(bytes, readFileSync(join(root, 'bin/pack', DROP, 'bundle.json'), 'utf8'))
	rmSync(root, { recursive: true, force: true })
})

test('a reordered order record produces the same bytes', () => {
	const root = tree()
	const first = composed(root)

	const record = [...orders(root)].reverse()
	writeFileSync(join(root, ORDERS), JSON.stringify(record))
	const second = composed(root)

	assert.equal(canonBundle(first.bundle), canonBundle(second.bundle))
	rmSync(root, { recursive: true, force: true })
})

test('the recorded hash is the digest of the bundle bytes as written', () => {
	const root = tree()
	const result = pack(root, DROP)
	assert.equal(result.ok, true)
	if (!result.ok) return

	const bytes = readFileSync(join(root, 'bin/pack', DROP, 'bundle.json'), 'utf8')
	const sum = readFileSync(join(root, 'bin/pack', DROP, 'bundle.sha256'), 'utf8')

	assert.equal(digest(bytes), result.hash)
	assert.equal(sum, `${hashBundle(result.bundle)}  bundle.json\n`)
	assert.deepEqual([...result.wrote], ['bin/pack/aw26-catharsis/bundle.json', 'bin/pack/aw26-catharsis/bundle.sha256'])
	rmSync(root, { recursive: true, force: true })
})

test('a bundle carries no path from the machine that produced it', () => {
	const root = tree()
	const { bundle } = composed(root)
	assert.equal(canonBundle(bundle).includes(root), false)
	rmSync(root, { recursive: true, force: true })
})

// --- Art ------------------------------------------------------------------

test('a bundle carries the master and its dpi, and never the screen encode', () => {
	const root = tree()
	const { bundle } = composed(root)

	const bytes = canonBundle(bundle)
	assert.ok(bytes.includes('art/catharsis-master.avif'), 'the bundle does not carry the master')
	assert.ok(bytes.includes('"dpi"'), 'the bundle does not state a dpi')
	assert.ok(!bytes.includes('art/catharsis.avif'), 'the screen encode appears in the bundle')
	assert.ok(!bytes.includes('"src"'), 'the bundle carries a screen field')

	// The stated dpi is what the master itself clears at the placement width.
	assert.equal(bundle.art.dpi.value, Math.round((3000 / (240 / 25.4)) * 10) / 10)
	rmSync(root, { recursive: true, force: true })
})

test('a bundle carrying the screen encode is refused, naming the field', () => {
	const root = tree()
	const { sources } = composed(root)

	const faults = trace(authored('screen-encode.json'), sources)
	note(faults.map((f) => f.rule))
	assert.ok(faults.some((f) => f.field === 'art.src' && /is not a print artifact/.test(f.detail)))
	assert.ok(faults.some((f) => f.field === 'art.master' && /no print master/.test(f.detail)))
	assert.ok(faults.some((f) => f.field === 'art.dpi' && /no dpi/.test(f.detail)))
	rmSync(root, { recursive: true, force: true })
})

// --- The closed set --------------------------------------------------------

test('every dirty fixture is refused', () => {
	const fixtures = readdirSync(DIRTY).filter((f) => f.endsWith('.json'))
	assert.ok(fixtures.length > 0, 'no dirty fixtures')

	for (const name of fixtures) {
		const root = tree()
		if (name.startsWith('orders')) {
			cpSync(join(DIRTY, name), join(root, ORDERS))
			assert.equal(pack(root, DROP).ok, false, `${name} produced a bundle`)
		} else {
			const { sources } = composed(root)
			assert.ok(trace(authored(name), sources).length > 0, `${name} traced clean`)
		}
		rmSync(root, { recursive: true, force: true })
	}
})

test('every fault rule has a case that fires it', () => {
	assert.deepEqual([...fired].sort(), [...FAULTS].sort())
})
