// The half of the render gate that needs Blender. Everything here runs the
// real binary against real fixtures, because every defect this file exists to
// catch was invisible to a scan: a texture Blender cannot decode loads without
// raising, an export with no geometry imports without complaint, and both
// produced a transparent frame that every other gate called a render.
//
// The fixtures are the instrument, not the product. `tri.glb` is a UV-mapped
// plane and `mark.png` a small figure with alpha — enough to prove the pipeline
// writes pixels and repeats itself. A garment mesh proves the garment, and
// there is not one yet.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { argv, blender } from '../render/blender.ts'
import { hashFrame } from '../render/hash.ts'

const ENTRY = fileURLToPath(new URL('../render/frame.py', import.meta.url))
const RENDER = fileURLToPath(new URL('./fixtures/render/', import.meta.url))
const GARMENTS = fileURLToPath(new URL('./fixtures/garments/', import.meta.url))

const MESH = join(RENDER, 'tri.glb')
const TEXTURE = join(RENDER, 'mark.png')
/** An export that carries no geometry. It imports cleanly; that is the defect. */
const EMPTY = join(GARMENTS, 'cargo', 'model.glb')
/** The store's encode. Blender has no AVIF decoder, and says so by loading 0x0. */
const AVIF = fileURLToPath(new URL('../../art/cargo.avif', import.meta.url))

const BLENDER = blender()

// Fixture resolution, not the house constants: the gate proves the pipeline
// repeats, and 256 samples at 2048x2560 buys no extra proof for four minutes.
const job = (out: string, mesh: string, texture: string) => ({
	mesh,
	texture,
	decal: [0, 0, 1, 1],
	res: [512, 640],
	samples: 64,
	seed: 0,
	frames: [
		{
			name: 'ink-front',
			out: join(out, 'ink-front.png'),
			camera: { name: 'front', loc: [0, -2.2, 1.1], aim: [0, 0, 1.0], lens: 85 },
			material: { name: 'ink', base: [0.05, 0.05, 0.06], rough: 0.64 },
		},
	],
})

type Run = { readonly code: number; readonly text: string; readonly out: string }

const render = (mesh: string, texture: string): Run => {
	const out = mkdtempSync(join(tmpdir(), 'render-'))
	const file = join(out, 'job.json')
	writeFileSync(file, JSON.stringify(job(out, mesh, texture)))

	try {
		execFileSync(BLENDER!, argv(ENTRY, file), { stdio: 'pipe' })
		return { code: 0, text: '', out }
	} catch (error) {
		const failure = error as { status?: number; stderr?: Buffer; stdout?: Buffer }
		return {
			code: failure.status ?? 1,
			text: `${failure.stderr ?? ''}${failure.stdout ?? ''}`,
			out,
		}
	}
}

const frame = (run: Run): Buffer => readFileSync(join(run.out, 'ink-front.png'))

// --- Requirement: Blender is resolved from disk, never assumed on PATH ------

test('blender resolves to a file that exists', () => {
	assert.ok(BLENDER, 'no blender on disk: install it, or add its path to CANDIDATES')
})

// --- Requirement: an input that cannot be read is refused by name -----------

test('an export with no geometry is refused, naming the file', { skip: !BLENDER }, () => {
	const run = render(EMPTY, TEXTURE)

	assert.notEqual(run.code, 0, 'an empty mesh rendered without complaint')
	assert.match(run.text, /refused: no geometry/)
	assert.ok(run.text.includes(EMPTY), 'the refusal does not name the file')
})

test('a texture blender cannot decode is refused, naming the file', { skip: !BLENDER }, () => {
	const run = render(MESH, AVIF)

	assert.notEqual(run.code, 0, 'an unreadable texture rendered without complaint')
	assert.match(run.text, /refused: unreadable texture/)
	assert.ok(run.text.includes(AVIF), 'the refusal does not name the file')
})

// --- Requirement: a resolvable job writes pixels ----------------------------

test('a job that resolves writes the frame it names', { skip: !BLENDER }, () => {
	const run = render(MESH, TEXTURE)

	assert.equal(run.code, 0, run.text)
	assert.ok(frame(run).length > 0, 'the frame is empty')
})

// --- Requirement: same job bytes, same frame --------------------------------

test('two runs of one job agree on every pixel', { skip: !BLENDER }, () => {
	// Deliberately not a file hash. Two identical renders differ in their PNG
	// text chunks, and asserting on the file would fail for a difference no
	// pixel carries. Weakening `hashFrame` to hash the whole file is what
	// proves this assertion is reading the picture and not the provenance.
	assert.equal(hashFrame(frame(render(MESH, TEXTURE))), hashFrame(frame(render(MESH, TEXTURE))))
})
