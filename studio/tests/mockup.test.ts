// The gate for print-mockup. What is provable on any machine is asserted here:
// job resolution, the plate bounds refusal, composition determinism, the
// vocabulary boundary, the network scan — and, against the committed goldens
// of the fixture drop, that a fresh composition has not drifted.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, utimesSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { isAbsolute, join } from 'node:path'
import sharp from 'sharp'

import { parseDrop, garmentOf } from '../schema/parse.ts'
import { DropShape } from '../schema/drop.ts'
import { type Garment, resolveGarment } from '../schema/garment.ts'
import { RES, renderJobOrRefuse } from '../render/job.ts'
import { canonComposite, hashComposite, resolveComposite, runHash, type CompositeJob } from '../mockup/job.ts'
import { compose } from '../mockup/compose.ts'
import { framesGate } from '../cmd/gates.ts'
import { byName } from '../cmd/registry.ts'
import type { Ctx } from '../cmd/command.ts'

const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url))
const GARMENTS = join(FIXTURES, 'garments')
/** Repository root: where `art/` lives, as a drop's paths are written relative to it. */
const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const CLEAN = join(FIXTURES, 'clean', 'aw26-catharsis.json')

const DROP = 'aw26-catharsis'

const tmp = (name: string): string => mkdtempSync(join(tmpdir(), `mockup-${name}-`))
const roots = (out: string) => ({ root: ROOT, out })

const fixture = () => {
	const input: unknown = JSON.parse(readFileSync(CLEAN, 'utf8'))
	const drop = parseDrop(input, { garments: GARMENTS, root: ROOT })
	assert.equal(drop.ok, true, 'the clean fixture no longer parses')
	const garment = garmentOf(drop.value, { garments: GARMENTS, root: ROOT })
	assert.equal(garment.ok, true, 'the fixture garment no longer resolves')
	assert.equal(garment.value.make, 'blank', 'the clean fixture must name a blank')
	return { drop: drop.value, blank: garment.value as Extract<Garment, { make: 'blank' }> }
}

/** A repository holding the blank fixture and its artwork, for the command and gate shots. */
const tree = (withArt: boolean): Ctx => {
	const root = mkdtempSync(join(tmpdir(), 'mockup-tree-'))
	cpSync(GARMENTS, join(root, 'garments'), { recursive: true })
	mkdirSync(join(root, 'drops'), { recursive: true })
	cpSync(CLEAN, join(root, 'drops', `${DROP}.json`))
	// The print master, always: the fixture drop's parse measures it.
	mkdirSync(join(root, 'art'), { recursive: true })
	cpSync(join(ROOT, 'art', 'catharsis-master.avif'), join(root, 'art', 'catharsis-master.avif'))
	if (withArt) {
		cpSync(join(ROOT, 'art', 'catharsis.avif'), join(root, 'art', 'catharsis.avif'))
	}
	return { root }
}

// --- Requirement: a composite job is flat and fully resolved ----------------

test('a blank resolves to one composite job per plate, every path absolute', async () => {
	const { drop, blank } = fixture()
	const result = await resolveComposite(drop, blank, roots(tmp('resolve')))
	assert.equal(result.ok, true)
	if (!result.ok) return

	const jobs = result.value
	assert.equal(jobs.length, blank.plates.length)
	assert.equal(new Set(jobs.map((j) => j.out)).size, jobs.length, 'output names must be unique')

	for (const job of jobs) {
		assert.ok(isAbsolute(job.plate) && isAbsolute(job.img) && isAbsolute(job.out), 'a job path must be absolute')
		assert.deepEqual(job.res, RES, 'the output resolution must be the declared portrait 4:5')
		assert.ok(job.dest[2] > 0 && job.dest[3] > 0, 'the artwork must have extent')
		for (const entry of job.dest) {
			assert.ok(Number.isInteger(entry) && entry >= 0, `dest entry ${entry} must be a nonnegative integer`)
		}

		const meta = await sharp(job.plate).metadata()
		assert.ok(job.dest[0] + job.dest[2] <= (meta.width ?? 0), `${job.out} overflows the plate width`)
		assert.ok(job.dest[1] + job.dest[3] <= (meta.height ?? 0), `${job.out} overflows the plate height`)
	}
})

test('a plate rectangle beyond its own pixels is refused', async () => {
	const { drop, blank } = fixture()
	const broken: Extract<Garment, { make: 'blank' }> = {
		...blank,
		plates: blank.plates.map((p) => ({ ...p, area: { x: 250, y: 0, w: 100, h: 100 } })),
	}
	const result = await resolveComposite(drop, broken, roots(tmp('bounds')))
	assert.equal(result.ok, false, 'an oversized plate rectangle must be refused')
	if (result.ok) return

	const hit = result.refusals.find((r) => r.rule === 'conflict')
	assert.ok(hit, 'the refusal must name rule conflict')
	assert.ok(hit.detail.includes('[250, 0, 100, 100]'), 'the detail must report the located rectangle')
	assert.ok(hit.detail.includes('300') && hit.detail.includes('400'), 'the detail must report the plate dimensions')
})

// --- Requirement: composition is deterministic ------------------------------

test('the same job composes twice to identical bytes', async () => {
	const { drop, blank } = fixture()
	const a = await resolveComposite(drop, blank, roots(tmp('twice-a')))
	const b = await resolveComposite(drop, blank, roots(tmp('twice-b')))
	assert.equal(a.ok && b.ok, true)
	if (!a.ok || !b.ok) return

	for (const job of a.value) await compose(job)
	for (const job of b.value) await compose(job)

	for (const [left, right] of a.value.map((job, i) => [job, b.value[i]] as const)) {
		assert.ok(right, 'job sets must resolve identically')
		const l = readFileSync(left.out)
		const r = readFileSync(right.out)
		assert.ok(l.equals(r), `${left.out} differs between runs`)
	}

	assert.equal(runHash(a.value.map((j) => j.out)), runHash(b.value.map((j) => j.out)), 'run hashes differ')
})

test('composition pins its thread count and stays byte-identical', async () => {
	const { drop, blank } = fixture()
	const a = await resolveComposite(drop, blank, roots(tmp('conc-a')))
	const b = await resolveComposite(drop, blank, roots(tmp('conc-b')))
	assert.equal(a.ok && b.ok, true)
	if (!a.ok || !b.ok) return

	// Without the pin, libvips' tiled encode differs between concurrency levels
	// (probe: the same pipeline at 1 and 4 produced different bytes), so this
	// shot witnesses the pin — it fails the moment the pin is removed.
	sharp.concurrency(4)
	for (const job of a.value) await compose(job)
	assert.equal(sharp.concurrency(), 1, 'composition must pin concurrency to one')
	for (const job of b.value) await compose(job)

	for (const [left, right] of a.value.map((job, i) => [job, b.value[i]] as const)) {
		assert.ok(right, 'job sets must resolve identically')
		const l = readFileSync(left.out)
		const r = readFileSync(right.out)
		assert.ok(l.equals(r), `${left.out} differs across thread counts`)
	}
})

test('composition is byte-identical across environment thread counts', () => {
	const script = `
		import { mkdtempSync, readFileSync } from 'node:fs'
		import { tmpdir } from 'node:os'
		import { join } from 'node:path'
		import { compose } from './studio/mockup/compose.ts'
		import { resolveComposite, runHash } from './studio/mockup/job.ts'
		import { garmentOf, parseDrop } from './studio/schema/parse.ts'
		const FIXTURES = 'studio/tests/fixtures/'
		const input = JSON.parse(readFileSync(join(FIXTURES, 'clean', 'aw26-catharsis.json'), 'utf8'))
		const drop = parseDrop(input, { garments: join(FIXTURES, 'garments'), root: process.cwd() })
		if (!drop.ok) throw new Error('fixture refused')
		const garment = garmentOf(drop.value, { garments: join(FIXTURES, 'garments'), root: process.cwd() })
		if (!garment.ok || garment.value.make !== 'blank') throw new Error('blank refused')
		const out = mkdtempSync(join(tmpdir(), 'mockup-env-'))
		const jobs = await resolveComposite(drop.value, garment.value, { root: process.cwd(), out })
		if (!jobs.ok) throw new Error(JSON.stringify(jobs.refusals))
		for (const job of jobs.value) await compose(job)
		console.log(runHash(jobs.value.map((job) => job.out)))
	`
	const run = (concurrency: string): string =>
		execFileSync(process.execPath, ['--input-type=module', '-e', script], {
			cwd: ROOT,
			env: { ...process.env, VIPS_CONCURRENCY: concurrency },
		})
			.toString()
			.trim()

	// sharp does not read SHARP_CONCURRENCY (probe: default 8, unchanged); the
	// variable libvips honours is VIPS_CONCURRENCY. The pin in compose() makes
	// both runs identical; remove the pin and the probe shows 1 and 4 diverge.
	assert.equal(run('1'), run('4'), 'environment thread count changed the outputs')
})

// --- Requirement: the job carries no drop or garment vocabulary -------------

test('a composite job carries no drop or garment vocabulary', async () => {
	const { drop, blank } = fixture()
	const result = await resolveComposite(drop, blank, roots(tmp('vocab')))
	assert.equal(result.ok, true)
	if (!result.ok) return

	const vocabulary = new Set<string>()
	const collect = (value: unknown): void => {
		if (value === null || typeof value !== 'object') return
		if (Array.isArray(value)) return void value.forEach(collect)
		for (const [key, inner] of Object.entries(value as Record<string, unknown>)) {
			vocabulary.add(key)
			collect(inner)
		}
	}
	collect(JSON.parse(readFileSync(CLEAN, 'utf8')))
	for (const key of Object.keys(DropShape.shape)) vocabulary.add(key)
	for (const id of ['boxytee', 'cargo']) {
		collect(JSON.parse(readFileSync(join(GARMENTS, id, 'spec.json'), 'utf8')))
		const resolved = resolveGarment(GARMENTS, id)
		assert.equal(resolved.ok, true, `${id} no longer resolves`)
		if (resolved.ok) collect(resolved.value)
	}

	const keys = new Set<string>()
	for (const job of result.value) {
		for (const key of Object.keys(job)) keys.add(key)
	}
	const shared = [...keys].filter((key) => vocabulary.has(key))
	assert.deepEqual(shared, [], `job keys carry drop or garment vocabulary: ${shared.join(', ')}`)
})

// --- Requirement: composition requires no foreign runtime and no network -----

test('composition reaches no network', () => {
	const dir = fileURLToPath(new URL('../mockup/', import.meta.url))
	const files = readdirSync(dir).filter((f) => f.endsWith('.ts'))
	assert.ok(files.length > 0, 'no mockup sources to scan')
	for (const file of files) {
		const source = readFileSync(join(dir, file), 'utf8')
		for (const token of ['fetch(', 'http', 'net.', 'dns.']) {
			assert.ok(!source.includes(token), `${file} reaches the network: ${token}`)
		}
	}
})

// --- Requirement: goldens catch regression (the job half) -------------------

test('a job set hashes the same twice and survives key order', async () => {
	const { drop, blank } = fixture()
	const result = await resolveComposite(drop, blank, roots(tmp('hash')))
	assert.equal(result.ok, true)
	if (!result.ok) return

	const jobs = result.value
	assert.equal(hashComposite(jobs), hashComposite(jobs))

	const reordered = JSON.parse(canonComposite(jobs)) as readonly CompositeJob[]
	assert.equal(hashComposite(reordered), hashComposite(jobs))
})

// --- Requirement: a fresh composition matches its committed goldens ----------

	test('a fresh composition matches its committed goldens, name by name', async () => {
	const { drop, blank } = fixture()
	const result = await resolveComposite(drop, blank, roots(tmp('golden')))
	assert.equal(result.ok, true)
	if (!result.ok) return

	for (const job of result.value) await compose(job)

	const goldens = JSON.parse(
		readFileSync(join(FIXTURES, 'goldens', 'aw26-catharsis.json'), 'utf8'),
	) as Record<string, string>

	for (const job of result.value) {
		const name = job.out.split('/').pop() ?? ''
		const golden = goldens[name]
		assert.ok(golden, `no golden committed for ${name}`)
		const freshHash = runHash([job.out])
		assert.equal(freshHash, golden, `${name} differs: fresh ${freshHash} vs golden ${golden}`)
	}
})

// --- Requirement: the command images a blank along the composite route --------

test('drop.render composes a blank into one still per plate', async () => {
	const ctx = tree(true)
	const result = await byName.get('drop.render')!.run({ drop: DROP }, ctx)
	assert.equal(result.ok, true, result.ok ? '' : result.report.map((r) => `${r.gate}: ${r.detail}`).join('; '))
	if (!result.ok) return

	assert.equal(result.wrote.filter((p) => p.endsWith('.avif')).length, 4, 'the stills are not named in the wrote list')
	assert.ok(result.note.includes('stills'), 'the note does not say what it composed')
})

test('a missing artwork refuses the render, naming the file', async () => {
	const ctx = tree(false)
	const result = await byName.get('drop.render')!.run({ drop: DROP }, ctx)
	assert.equal(result.ok, false, 'render proceeded without its artwork')
	if (result.ok) return

	const frames = result.report.find((r) => r.gate === 'frames')
	assert.ok(frames && !frames.ok, 'the refusal does not name the frames gate')
	assert.match(frames.detail, /composition failed/)
	assert.match(frames.detail, /catharsis/, 'the refusal does not name the missing file')
})

// --- Requirement: a still older than its artwork counts as absent ------------

test('the frames gate refuses publication while a still is older than its artwork', async () => {
	const ctx = tree(true)
	const composed = await byName.get('drop.render')!.run({ drop: DROP }, ctx)
	assert.equal(composed.ok, true)
	if (!composed.ok) return

	// The artwork edited and the stills left as they were: two seconds in the
	// future, so the mtime ordering cannot race the clock.
	const future = new Date(Date.now() + 2000)
	utimesSync(join(ctx.root, 'art', 'catharsis.avif'), future, future)

	const { drop, blank } = fixture()
	const report = await framesGate(ctx, drop, blank)
	assert.equal(report.ok, false, 'a stale still passed the frames gate')
	if (report.ok) return

	assert.match(report.detail, /stale:/, 'the gate does not call the fault stale')
	assert.match(report.detail, /bone-/, 'the refusal does not name the unimaged colourway')
})

// --- Requirement: the imaging route is selected exactly once -----------------

test('a blank forced onto the render route is refused by name of the route', async () => {
	const { drop, blank } = fixture()
	const forced = renderJobOrRefuse(drop, blank, { root: ROOT, out: join(ROOT, 'bin/render') })
	assert.equal(forced.ok, false, 'the render route accepted a blank')
	if (forced.ok) return

	assert.match(forced.reason, /render/, 'the refusal does not name the forced route')
	assert.doesNotMatch(forced.reason, /mesh|model/, 'the refusal blames the absent mesh instead of the route')
})

test('the imaging route is selected only in route.ts, by garment.make', () => {
	// A route selection is a make comparison outside the one selector. `schema`
	// defines the field, `render/` holds its own job precondition and `techpack`
	// reads make to reach a garment's variant fields — none of them choose an
	// imaging route, so none are scanned.
	const scanned: readonly [string, string | null][] = [
		[fileURLToPath(new URL('../cmd/', import.meta.url)), null],
		[fileURLToPath(new URL('../mockup/', import.meta.url)), 'route.ts'],
	]

	const selectors: string[] = []
	for (const [dir, skip] of scanned) {
		for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== skip)) {
			const source = readFileSync(join(dir, file), 'utf8')
			if (source.match(/\.make\s*===|\.make\s*!==|switch\s*\([^)]*\.make\s*\)/)) selectors.push(file)
		}
	}
	assert.deepEqual(selectors, [], `a route selection reads make outside route.ts: ${selectors.join(', ')}`)
})
