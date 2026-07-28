// The gate for drop-schema. Fixture names carry their own expectation:
// dirty/<path>--<rule>.json asserts a refusal at <path> naming <rule>.
// Nothing here restates a value the fixture already holds.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

import { ACTIVITIES } from '../schema/enums.ts'
import { RULES } from '../schema/refusal.ts'
import { parseDrop } from '../schema/parse.ts'
import { canon, hash } from '../schema/canon.ts'

const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url))
const GARMENTS = join(FIXTURES, 'garments')

const list = (dir: string): readonly string[] =>
	readdirSync(join(FIXTURES, dir))
		.filter((f) => f.endsWith('.json'))
		.sort()

const read = (dir: string, file: string): unknown =>
	JSON.parse(readFileSync(join(FIXTURES, dir, file), 'utf8'))

const parse = (input: unknown) => parseDrop(input, { garments: GARMENTS })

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

test('every activity in the closed enum parses', () => {
	// Grows with the enum: adding `surf` extends acceptance and changes nothing else.
	const base = read('clean', 'aw26-catharsis.json') as Record<string, unknown>
	for (const activity of ACTIVITIES) {
		const result = parse({ ...base, activity })
		assert.equal(result.ok, true, `activity ${activity} refused`)
	}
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
