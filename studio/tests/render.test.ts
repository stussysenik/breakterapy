// The gate for render-pipeline, minus the half that needs Blender. Job
// resolution and the Python boundary are provable on any machine; frame
// determinism and goldens are not, and are not asserted here.
//
// Boundary fixture names carry their own expectation, as drop fixtures do:
// dirty/<file>--<breach>.py asserts the scan reports <breach> in that file.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isAbsolute, join } from 'node:path'

import { parseDrop, garmentOf } from '../schema/parse.ts'
import { DropShape } from '../schema/drop.ts'
import { BREACHES, scan } from '../render/boundary.ts'
import type { Garment } from '../schema/garment.ts'
import { CAMERAS, MATERIALS, canonJob, hashJob, resolveJob } from '../render/job.ts'

const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url))
const GARMENTS = join(FIXTURES, 'garments')
const DIRTY = fileURLToPath(new URL('./dirty/', import.meta.url))
const ENTRY = fileURLToPath(new URL('../render/', import.meta.url))

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const ROOTS = { root: '/repo', out: '/repo/bin/render' }

const fixture = () => {
	const input: unknown = JSON.parse(
		readFileSync(join(FIXTURES, 'clean', 'aw26-cargo.json'), 'utf8'),
	)
	const drop = parseDrop(input, { garments: GARMENTS, root: ROOT })
	assert.equal(drop.ok, true, 'the clean fixture no longer parses')
	const garment = garmentOf(drop.value, { garments: GARMENTS, root: ROOT })
	assert.equal(garment.ok, true, 'the fixture garment no longer resolves')
	return { drop: drop.value, garment: garment.value as Extract<Garment, { make: 'pattern' }> }
}

const job = () => {
	const { drop, garment } = fixture()
	return resolveJob(drop, garment, ROOTS)
}

// --- Requirement: the render job is flat and fully resolved -----------------

test('a job names one frame per colourway per camera', () => {
	const { drop } = fixture()
	const frames = job().frames

	assert.equal(frames.length, drop.colourways.length * CAMERAS.length)
	assert.equal(new Set(frames.map((f) => f.name)).size, frames.length)
	assert.equal(new Set(frames.map((f) => f.out)).size, frames.length)

	for (const colourway of drop.colourways) {
		for (const camera of CAMERAS) {
			const frame = frames.find((f) => f.name === `${colourway}-${camera.name}`)
			assert.ok(frame, `no frame for ${colourway}-${camera.name}`)
			assert.deepEqual(frame.camera, camera)
			assert.deepEqual(frame.material, MATERIALS[colourway])
		}
	}
})

test('every path in a job is absolute', () => {
	const resolved = job()
	const paths = [resolved.mesh, resolved.texture, ...resolved.frames.map((f) => f.out)]

	for (const path of paths) assert.ok(isAbsolute(path), `not absolute: ${path}`)
})

test('a job carries no drop vocabulary', () => {
	// Every key the closed drop declares, at every depth. A job that resolved a
	// drop field but kept its name has not left the drop's vocabulary.
	const vocabulary = new Set<string>()
	const collect = (shape: unknown): void => {
		if (shape === null || typeof shape !== 'object') return
		for (const [key, value] of Object.entries(shape as Record<string, unknown>)) {
			vocabulary.add(key)
			collect(value)
		}
	}
	collect(JSON.parse(readFileSync(join(FIXTURES, 'clean', 'aw26-catharsis.json'), 'utf8')))
	for (const key of Object.keys(DropShape.shape)) vocabulary.add(key)

	const keys = new Set<string>()
	const walk = (value: unknown): void => {
		if (Array.isArray(value)) return void value.forEach(walk)
		if (value === null || typeof value !== 'object') return
		for (const [key, inner] of Object.entries(value as Record<string, unknown>)) {
			keys.add(key)
			walk(inner)
		}
	}
	walk(job())

	const shared = [...keys].filter((key) => vocabulary.has(key))
	assert.deepEqual(shared, [], `job keys carry drop vocabulary: ${shared.join(', ')}`)
})

// --- Requirement: golden hashes catch regression (the job half) -------------

test('a job hashes the same twice and survives key order', () => {
	assert.equal(hashJob(job()), hashJob(job()))

	const reordered = JSON.parse(canonJob(job())) as ReturnType<typeof job>
	assert.equal(hashJob(reordered), hashJob(job()))
})

test('a changed input changes the job hash', () => {
	const { drop, garment } = fixture()
	const moved = { ...drop, art: { ...drop.art, place: { ...drop.art.place, x: 11 } } }

	assert.notEqual(hashJob(resolveJob(moved, garment, ROOTS)), hashJob(job()))
})

// --- Requirement: Blender consumes only the job ----------------------------

test('the entry script crosses no boundary', () => {
	assert.deepEqual(scan(ENTRY), [])
})

test('every breach has a dirty fixture that fires it', () => {
	const fixtures = readdirSync(DIRTY).filter((f) => f.endsWith('.py'))
	assert.ok(fixtures.length > 0, 'no dirty fixtures')

	const fired = new Set<string>()
	for (const file of fixtures) {
		const [name, breach] = file.replace(/\.py$/, '').split('--')
		assert.ok(name && breach, `fixture name carries no expectation: ${file}`)

		const violations = scan(DIRTY).filter((v) => v.file === file)
		assert.ok(violations.length > 0, `${file} was not refused`)
		for (const violation of violations) {
			assert.equal(violation.breach, breach, `${file} fired ${violation.breach}`)
			assert.ok(violation.detail.length > 0, `${file} names no read`)
			fired.add(violation.breach)
		}
	}

	assert.deepEqual([...fired].sort(), [...BREACHES].sort())
})
