// The gate for drop-schema. Fixture names carry their own expectation:
// dirty/<path>--<rule>.json asserts a refusal at <path> naming <rule>.
// Nothing here restates a value the fixture already holds.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import sharp from 'sharp'

import { ACTIVITIES, SEASONS } from '../schema/enums.ts'
import { opening, seasonOf } from '../schema/season.ts'
import { RULES } from '../schema/refusal.ts'
import { GarmentSpec, resolveGarment } from '../schema/garment.ts'
import { parseDrop } from '../schema/parse.ts'
import { canon, hash } from '../schema/canon.ts'
import { avifSize } from '../schema/avif.ts'

const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url))
const GARMENTS = join(FIXTURES, 'garments')

const list = (dir: string): readonly string[] =>
	readdirSync(join(FIXTURES, dir))
		.filter((f) => f.endsWith('.json'))
		.sort()

const read = (dir: string, file: string): unknown =>
	JSON.parse(readFileSync(join(FIXTURES, dir, file), 'utf8'))

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const parse = (input: unknown) => parseDrop(input, { garments: GARMENTS, root: ROOT })

// dirty/make.shipBy--lead.json -> { path: 'make.shipBy', rule: 'lead' }
const expectation = (file: string) => {
	const [path, rule] = file.replace(/\.json$/, '').split('--')
	assert.ok(path && rule, `fixture name carries no expectation: ${file}`)
	return { path, rule }
}

test('every clean fixture parses', () => {
	const clean = list('clean')
	assert.ok(clean.length > 0, 'no clean fixtures')
	for (const file of clean) {
		const result = parse(read('clean', file))
		assert.equal(result.ok, true, `${file} refused: ${JSON.stringify(result.ok === false ? result.refusals : [])}`)
	}
})

test('every dirty fixture is refused at its named path with its named rule', () => {
	const dirty = list('dirty')
	assert.ok(dirty.length > 0, 'no dirty fixtures')
	for (const file of dirty) {
		const { path, rule } = expectation(file)
		const result = parse(read('dirty', file))

		assert.equal(result.ok, false, `${file} parsed, but must be refused`)
		if (result.ok) continue

		const hit = result.refusals.find((r) => r.path === path && r.rule === rule)
		assert.ok(
			hit,
			`${file} expected ${rule} at ${path}, got ${result.refusals.map((r) => `${r.rule}@${r.path}`).join(', ')}`,
		)
		assert.ok(hit.detail.length > 0, `${file} refusal carries no detail`)
	}
})

test('every rule the parser can emit ships a dirty fixture', () => {
	const covered = new Set(list('dirty').map((f) => expectation(f).rule))
	const uncovered = RULES.filter((r) => !covered.has(r))
	assert.deepEqual(uncovered, [], `rules with no dirty fixture: ${uncovered.join(', ')}`)
})

test('the container walk reports the same pixels as a decoder, on every fixture the tree holds', async () => {
	// Two routes to one number: the schema reads the container, sharp decodes
	// the image. A walk that drifted from reality would disagree with a decoder
	// that has no opinion of this repository.
	const avifs: string[] = []
	const walk = (dir: string): void => {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const path = join(dir, entry.name)
			if (entry.isDirectory()) walk(path)
			else if (entry.name.endsWith('.avif')) avifs.push(path)
		}
	}
	walk(GARMENTS)
	walk(join(ROOT, 'art'))

	assert.ok(avifs.length > 0, 'no avif fixtures found')
	for (const path of avifs) {
		const bytes = readFileSync(path)
		const read = avifSize(bytes)
		const decoded = await sharp(bytes).metadata()
		assert.ok(read, `${path} reads no pixels from the container`)
		if (decoded.width === undefined || decoded.height === undefined) {
			throw new Error(`${path} decodes no pixels`)
		}
		assert.deepEqual(read, [decoded.width, decoded.height], `${path} disagrees with a decoder`)
	}
})

test('every activity in the closed enum parses', () => {
	// Grows with the enum: adding `surf` extends acceptance and changes nothing else.
	const base = read('clean', 'aw26-catharsis.json') as Record<string, unknown>
	for (const activity of ACTIVITIES) {
		const result = parse({ ...base, activity })
		assert.equal(result.ok, true, `activity ${activity} refused`)
	}
})

test('a blank resolves with no pattern export, and states what the maker buys', () => {
	const garment = resolveGarment(GARMENTS, 'hoodie')
	assert.equal(garment.ok, true, 'a sourced blank has no pattern and must still resolve')
	if (!garment.ok) return

	assert.equal(garment.value.make, 'blank')
	assert.ok(!('pattern' in garment.value), 'a blank carries no derived pattern path')
	if (garment.value.make === 'blank') {
		assert.equal(garment.value.blank.supplier, 'fixture')
	}
})

test('a bottom declares waist, inseam and rise, and refuses a sleeve', () => {
	const garment = resolveGarment(GARMENTS, 'cargo')
	assert.equal(garment.ok, true)
	if (!garment.ok) return
	assert.equal(garment.value.fit.silhouette, 'bottom')

	// The row is closed for its silhouette: a sleeve on a bottom is refused at the
	// boundary rather than carried to a surface that would not render it.
	const spec = JSON.parse(
		readFileSync(join(GARMENTS, 'cargo', 'spec.json'), 'utf8'),
	) as { fit: { silhouette: string; rows: readonly Record<string, unknown>[] } }
	const first = spec.fit.rows[0]
	assert.ok(first, 'the cargo fixture states no rows')

	const sleeved = GarmentSpec.safeParse({
		...spec,
		fit: { ...spec.fit, rows: [{ ...first, sleeve: 200 }, ...spec.fit.rows.slice(1)] },
	})
	assert.equal(sleeved.success, false, 'a bottom row carrying a sleeve must be refused')
})

test('a drop states its season, and the century comes from the window', () => {
	for (const file of list('clean')) {
		const result = parse(read('clean', file))
		assert.equal(result.ok, true, `${file} refused`)
		if (!result.ok) continue

		// The fixture's own name carries the stamp, so the derivation is compared to
		// the id rather than to a year restated here.
		const stamp = file.split('-')[0] ?? ''
		const season = seasonOf(result.value)
		assert.equal(season.name, stamp, `${file} derived ${season.name}`)
		assert.equal(String(season.year).length, 4, `${file} year ${season.year} is not four digits`)
		assert.equal(String(season.year).slice(2), stamp.slice(2), `${file} year lost the stamp`)
	}
})

test('the code set is chronological, so a descending key is newest first', () => {
	assert.ok(SEASONS.indexOf('ss') < SEASONS.indexOf('aw'), 'aw does not follow ss inside a year')
	assert.deepEqual([...opening('ss', 2026)], [2026], 'a spring season carries into a second year')
	assert.deepEqual([...opening('aw', 2026)], [2026, 2027], 'an autumn season does not carry')
})

test('serialization is key-order independent and round-trips over every clean fixture', () => {
	for (const file of list('clean')) {
		const base = read('clean', file) as Record<string, unknown>
		const shuffled = Object.fromEntries(Object.entries(base).reverse())

		const a = parse(base)
		const b = parse(shuffled)
		assert.equal(a.ok && b.ok, true, `${file} did not parse in both key orders`)
		if (!a.ok || !b.ok) continue

		assert.equal(canon(a.value), canon(b.value), `${file}: key order changed the bytes`)
		assert.equal(hash(a.value), hash(b.value), `${file}: key order changed the hash`)

		const round = parse(JSON.parse(canon(a.value)))
		assert.equal(round.ok, true, `${file}: canonical bytes did not round-trip`)
		if (round.ok) assert.equal(canon(round.value), canon(a.value), `${file}: round-trip lost information`)
	}
})

test('a different drop hashes differently', () => {
	const base = read('clean', 'aw26-catharsis.json') as Record<string, unknown>
	const a = parse(base)
	const b = parse({ ...base, price: { amount: 9900, currency: 'eur' } })
	assert.equal(a.ok && b.ok, true)
	if (a.ok && b.ok) assert.notEqual(hash(a.value), hash(b.value))
})
