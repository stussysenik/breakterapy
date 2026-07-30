import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Drop, DropShape } from '../../studio/schema/drop.ts'
import { parseDrop } from '../../studio/schema/parse.ts'

import { REFUSED, faults, pages } from '../ds/routes.ts'
import { REGIONS, SURFACES, editorial, unbacked } from '../ds/regions.ts'
import { SECTIONS } from '../ds/sections.ts'
import { BUDGET, over } from '../lib/budget.ts'
import { seasons } from '../lib/roll.ts'

const APP = fileURLToPath(new URL('../app/', import.meta.url))
const DIRTY = fileURLToPath(new URL('./dirty/app/', import.meta.url))
const STUDIO = fileURLToPath(new URL('../../studio/tests/fixtures/', import.meta.url))
const GARMENTS = join(STUDIO, 'garments')

// --- Requirement: the rail uses IntersectionObserver, not scroll listeners -----

test('rail.tsx uses IntersectionObserver and no scroll or wheel listeners', () => {
	const rail = fileURLToPath(new URL('../ui/rail.tsx', import.meta.url))
	const source = readFileSync(rail, 'utf8')
	assert.ok(source.includes('IntersectionObserver'), 'rail.tsx does not use IntersectionObserver')
	assert.ok(!source.includes("addEventListener('scroll"), 'rail.tsx uses scroll listener')
	assert.ok(!source.includes("addEventListener('wheel"), 'rail.tsx uses wheel listener')
})

// --- Requirement: three surfaces ---------------------------------------------

test('the tree holds exactly the three declared surfaces', () => {
	const held = pages(APP)
	assert.equal(held.length, SURFACES.length, `surfaces: ${held.join(' ')}`)
	assert.deepEqual(faults(APP), [])
})

test('a fourth surface is refused by name', () => {
	const found = faults(`${DIRTY}count`)
	assert.ok(found.some((fault) => fault.rule === 'count'))
	assert.ok(found.every((fault) => fault.rule === 'count'))
})

test('a refused surface is refused by name', () => {
	const found = faults(`${DIRTY}refused`)
	assert.ok(found.some((fault) => fault.rule === 'refused' && fault.detail.includes('about')))
})

test('every refused surface name is checked', () => {
	assert.ok(REFUSED.length > 0)
	for (const name of REFUSED) assert.equal(typeof name, 'string')
})

// --- Requirement: the section list is the single source of truth -------------

test('the section list is defined in sections.ts and nowhere else', () => {
	const store = fileURLToPath(new URL('..', import.meta.url))
	const sections = fileURLToPath(new URL('../ds/sections.ts', import.meta.url))
	const walk = (dir: string): string[] =>
		readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
			const path = join(dir, entry.name)
			if (
				entry.isDirectory() &&
				(entry.name === 'node_modules' || entry.name === 'tests' || entry.name.startsWith('.'))
			) {
				return []
			}
			if (entry.isDirectory()) return walk(path)
			return entry.isFile() && (entry.name.endsWith('.tsx') || entry.name.endsWith('.ts')) && path !== sections
				? [path]
				: []
		})

	const pattern = /\bSECTIONS\b\s*=\s*\[/
	const offenders = walk(store).filter((file) => pattern.test(readFileSync(file, 'utf8')))
	assert.deepEqual(offenders.map((f) => f.replace(store, '')), [], 'SECTIONS is redefined outside sections.ts')
})

// --- Requirement: surfaces are statically generated --------------------------

test('a surface authoring at request time is refused', () => {
	const found = faults(`${DIRTY}request`)
	assert.ok(found.some((fault) => fault.rule === 'request'))
})

// --- Requirement: structure derives from the schema --------------------------

test('every surface region names a field the drop holds', () => {
	assert.deepEqual(unbacked(), [])
})

test('only a declared house region may name no field', () => {
	for (const surface of SURFACES) {
		for (const region of REGIONS[surface]) {
			assert.ok(
				region.fields.length > 0 || region.house === true,
				`${surface}/${region.name} names no field and declares no house`,
			)
		}
	}
})

test('a region name is used once per surface', () => {
	for (const surface of SURFACES) {
		const names = [...REGIONS[surface]].map((region) => region.name)
		assert.equal(new Set(names).size, names.length, `${surface} declares a name twice`)
	}
})

// --- Requirement: deployment is one command with a measured budget -----------

test('every budget is a positive ceiling', () => {
	for (const [surface, ceiling] of Object.entries(BUDGET)) {
		assert.ok(ceiling.bytes > 0 && ceiling.requests > 0, `${surface} has no ceiling`)
		assert.deepEqual(over(surface, ceiling.bytes, ceiling.requests), [])
	}
})

test('a surface over its budget is refused, reporting the difference', () => {
	const ceiling = BUDGET.one
	const found = over('one', ceiling.bytes + 1000, ceiling.requests + 3)
	assert.equal(found.length, 2)
	assert.ok(found[0]?.includes('by 1000B'), `${found[0]}`)
	assert.ok(found[1]?.includes('by 3'), `${found[1]}`)
})

test('a surface with no recorded budget is not judged', () => {
	assert.deepEqual(over('cart', 9_000_000, 900), [])
})

// --- Requirement: scroll is interpolated on editorial surfaces only ----------

test('a surface is editorial when it holds an editorial region', () => {
	assert.equal(editorial('one'), true)
	assert.equal(editorial('product'), true)
	assert.equal(editorial('cart'), false, 'the cart holds an editorial region')

	for (const surface of SURFACES) {
		assert.equal(
			editorial(surface),
			REGIONS[surface].some((region) => region.voice === 'editorial'),
		)
	}
})

test('interpolation is mounted on the editorial surfaces and on no other', () => {
	const mounts = (path: string): boolean => readFileSync(join(APP, path), 'utf8').includes('<Scroll />')
	assert.ok(mounts('page.tsx'), 'the one surface interpolates nothing')
	assert.ok(mounts('[drop]/[colourway]/page.tsx'), 'the product surface interpolates nothing')
	assert.ok(!mounts('cart/page.tsx'), 'the cart interpolates scroll')
})

test('interpolation takes nothing native away', () => {
	const source = readFileSync(join(APP, '../ui/scroll.tsx'), 'utf8')

	assert.ok(source.includes("addEventListener('wheel'"), 'nothing is interpolated')
	for (const taken of [
		"addEventListener('key",
		'scrollbarWidth',
		'scrollBehavior',
		'style.overflow',
		'tabIndex',
		'overflow:',
	]) {
		assert.ok(!source.includes(taken), `interpolation reaches ${taken}`)
	}
	assert.ok(source.includes('prefers-reduced-motion'), 'interpolation ignores reduced motion')
	assert.ok(source.includes('return null'), 'interpolation renders an element')
})

// --- Requirement: the roll is indexed by season ------------------------------

const autumn: Drop = (() => {
	const input = JSON.parse(readFileSync(join(STUDIO, 'clean/aw26-catharsis.json'), 'utf8'))
	const parsed = parseDrop(input, { garments: GARMENTS })
	assert.equal(parsed.ok, true, 'the clean drop no longer parses')
	if (!parsed.ok) throw new Error('unreachable')
	return parsed.value
})()

const moved = (over: Partial<DropShape>): Drop => {
	const parsed = parseDrop({ ...autumn, ...over }, { garments: GARMENTS })
	assert.equal(parsed.ok, true, `the moved drop refused: ${JSON.stringify(parsed.ok ? [] : parsed.refusals)}`)
	if (!parsed.ok) throw new Error('unreachable')
	return parsed.value
}

const spring = moved({
	id: 'ss27-relapse',
	window: { opens: '2027-03-01', closes: '2027-03-15' },
	make: { ...autumn.make, shipBy: '2027-04-20' },
})

test('the roll groups by season, newest first', () => {
	const groups = seasons([{ drop: autumn }, { drop: spring }], '2026-09-20')
	assert.deepEqual(
		groups.map((group) => group.season.name),
		['ss27', 'aw26'],
	)
	assert.deepEqual(
		groups.map((group) => group.releases.length),
		[1, 1],
	)
})

test('one season is one group, whatever the roll order', () => {
	const second = moved({ id: 'aw26-stray' })
	const groups = seasons([{ drop: second }, { drop: spring }, { drop: autumn }], '2026-09-20')
	assert.equal(groups.length, 2)
	assert.deepEqual(
		groups[1]?.releases.map((entry) => entry.drop.id),
		['aw26-stray', 'aw26-catharsis'],
	)
})

test('a season every window has passed states closed, and stays in the roll', () => {
	const past = seasons([{ drop: autumn }], '2026-10-01')
	assert.equal(past[0]?.closed, true)
	assert.equal(past.length, 1, 'a closed season left the roll')

	assert.equal(seasons([{ drop: autumn }], autumn.window.closes)[0]?.closed, false)
})

test('a season is closed only when every window in it has passed', () => {
	const groups = seasons([{ drop: autumn }, { drop: spring }], '2026-10-01')
	assert.deepEqual(
		groups.map((group) => group.closed),
		[false, true],
	)
})

test('a drop whose id names no season never reaches a group', () => {
	const result = parseDrop({ ...autumn, id: 'winter26-relapse' }, { garments: GARMENTS })
	assert.equal(result.ok, false, 'an id with no season stamp parsed')
	if (result.ok) return
	assert.ok(
		result.refusals.some((refusal) => refusal.path === 'id'),
		`refused elsewhere: ${result.refusals.map((r) => `${r.rule}@${r.path}`).join(', ')}`,
	)
})