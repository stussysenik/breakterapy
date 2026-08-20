// The gate for studio-authoring. Parity is proven by calling one command
// through both doors and comparing the lines, not by two schemas agreeing —
// a shape check passes while the effects differ.
//
// Refusals are proven the same way the drop gate proves its own: a tree that
// passes, then the single input removed that the refusal is about. A publish
// that failed for every reason at once would prove nothing about frames.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { BREACHES, scan } from '../cmd/boundary.ts'
import { COMMANDS, type Command, type CommandName, type Ctx } from '../cmd/command.ts'
import { QUOTES, resolveDrop } from '../cmd/gates.ts'
import { BOUNDS, write } from '../cmd/write.ts'
import { byName } from '../cmd/registry.ts'
import { flags, run, verbs } from '../cmd/cli.ts'
import { call, toolName, tools } from '../mcp/server.ts'
import type { Garment } from '../schema/garment.ts'
import { resolveJob } from '../render/job.ts'

const FIXTURES = fileURLToPath(new URL('./fixtures/', import.meta.url))
const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const DIRTY = fileURLToPath(new URL('./dirty/cmd/', import.meta.url))
const CMD = fileURLToPath(new URL('../cmd/', import.meta.url))
const MCP = fileURLToPath(new URL('../mcp/', import.meta.url))

const DROP = 'aw26-cargo'

/** The maker terms the clean fixture's make block states. A drift here is the quote gate's subject. */
const QUOTE = { maker: 'fixture', unitCost: 5200, moq: 40, leadDays: 30 } as const

/**
 * A repository holding one parseable drop, its garment, and a matching quote.
 * Every refusal below is this tree minus one thing.
 */
const tree = (): Ctx => {
	const root = mkdtempSync(join(tmpdir(), 'studio-'))
	cpSync(join(FIXTURES, 'garments'), join(root, 'garments'), { recursive: true })
	mkdirSync(join(root, 'drops'), { recursive: true })
	cpSync(join(FIXTURES, 'clean', `${DROP}.json`), join(root, 'drops', `${DROP}.json`))
	// The print master the fixture drop's parse measures, under this tree's root.
	mkdirSync(join(root, 'art'), { recursive: true })
	cpSync(join(ROOT, 'art', 'catharsis-master.avif'), join(root, 'art', 'catharsis-master.avif'))
	writeFileSync(join(root, QUOTES), JSON.stringify([QUOTE]))
	return { root }
}

const command = (name: CommandName): Command => {
	const found = byName.get(name)
	assert.ok(found, `no command named ${name}`)
	return found
}

/** Put a file where every frame the job names is expected. Freshness, not content, is what the gate reads. */
const render = async (ctx: Ctx): Promise<void> => {
	const resolved = await resolveDrop(ctx, DROP)
	assert.equal(resolved.ok, true, 'the tree no longer resolves')
	if (!resolved.ok) return

	const garment = resolved.garment as Extract<Garment, { make: 'pattern' }>
	const job = resolveJob(resolved.drop, garment, { root: ctx.root, out: join(ctx.root, 'bin/render') })
	for (const frame of job.frames) {
		mkdirSync(dirname(frame.out), { recursive: true })
		writeFileSync(frame.out, '')
	}
}

// --- Requirement: one registry yields both surfaces -------------------------

test('every command is on both surfaces with identical arguments', () => {
	const mcp = new Map(tools().map((tool) => [tool.name, tool]))
	const cli = new Map(verbs().map((verb) => [toolName(verb.name as CommandName), verb]))

	assert.equal(mcp.size, COMMANDS.length, 'the MCP surface publishes a different command set')
	assert.deepEqual([...mcp.keys()].sort(), [...cli.keys()].sort())

	for (const [name, tool] of mcp) {
		const verb = cli.get(name)
		assert.ok(verb, `${name} is on MCP only`)
		assert.deepEqual(tool.inputSchema, verb.args, `${name} arguments differ by surface`)
		assert.equal(tool.description, verb.about, `${name} describes itself differently by surface`)
	}
})

test('a command called through either door reports the same lines', async () => {
	const ctx = tree()

	const cli = await run(['drop.gate', '--drop', DROP], ctx)
	const mcp = await call({ name: toolName('drop.gate'), arguments: { drop: DROP } }, ctx) as {
		readonly content: readonly { readonly text: string }[]
	}

	assert.equal(mcp.content[0]?.text, cli.out)
	assert.match(cli.out, /gates/)
})

test('the CLI coerces by the declared type and refuses an undeclared flag', async () => {
	const ctx = tree()
	const parsed = flags(command('maker.quote'), [
		'--maker', 'atelier', '--unitCost', '2600', '--moq', '40', '--leadDays', '30',
	])

	assert.equal(parsed.ok, true)
	if (parsed.ok) assert.deepEqual(parsed.args, { maker: 'atelier', unitCost: 2600, moq: 40, leadDays: 30 })

	const undeclared = await run(['maker.quote', '--maker', 'atelier', '--unitCost', '2600', '--moq', '40', '--leadDays', '30', '--now', 'true'], ctx)
	assert.equal(undeclared.code, 1)
	assert.match(undeclared.out, /now/)

	const unknown = await run(['drop.sell'], ctx)
	assert.equal(unknown.code, 2)
	assert.match(unknown.out, /no verb drop\.sell/)
})

// --- Requirement: no path skips the gates -----------------------------------

test('the command surface crosses no boundary', () => {
	for (const dir of [CMD, MCP]) assert.deepEqual(scan(dir), [], `${dir} crosses a boundary`)
})

test('every breach has a dirty fixture that fires it', () => {
	const fixtures = readdirSync(DIRTY).filter((file) => file.endsWith('.ts'))
	assert.ok(fixtures.length > 0, 'no dirty fixtures')

	const fired = new Set<string>()
	for (const file of fixtures) {
		const [name, breach] = file.replace(/\.ts$/, '').split('--')
		assert.ok(name && breach, `fixture name carries no expectation: ${file}`)

		const violations = scan(DIRTY).filter((violation) => violation.file === file)
		assert.ok(violations.length > 0, `${file} was not refused`)
		for (const violation of violations) {
			assert.equal(violation.breach, breach, `${file} fired ${violation.breach}`)
			assert.ok(violation.detail.length > 0, `${file} names no read`)
			fired.add(violation.breach)
		}
	}

	assert.deepEqual([...fired].sort(), [...BREACHES].sort())
})

test('an argument that does not parse refuses before any effect', async () => {
	const ctx = tree()
	const result = await command('drop.create').run({ file: join(FIXTURES, 'clean', `${DROP}.json`), now: true }, ctx)

	assert.equal(result.ok, false)
	if (result.ok) return
	assert.ok(result.report.every((r) => r.gate === 'args'), 'a later gate ran')
	assert.equal(existsSync(join(ctx.root, 'drops', `${DROP}.json`)), true, 'the tree lost its drop')
})

// --- Requirement: publication refuses on any failing gate -------------------

test('publication proceeds once every gate passes', async () => {
	const ctx = tree()
	await render(ctx)

	const result = await command('drop.publish').run({ drop: DROP }, ctx)
	assert.equal(result.ok, true, result.ok ? '' : result.report.map((r) => `${r.gate}: ${r.detail}`).join('; '))
	if (!result.ok) return

	assert.deepEqual(result.wrote, [`bin/publish/${DROP}.json`])
	assert.ok(result.report.every((r) => r.ok))
})

test('publication refuses while a colourway is unrendered, naming the gate and the colourway', async () => {
	const ctx = tree()
	await render(ctx)
	const resolved = await resolveDrop(ctx, DROP)
	assert.equal(resolved.ok, true)
	if (!resolved.ok) return

	// One colourway's frames removed. Everything the passing case had is still here.
	const garment = resolved.garment as Extract<Garment, { make: 'pattern' }>
	const job = resolveJob(resolved.drop, garment, { root: ctx.root, out: join(ctx.root, 'bin/render') })
	for (const frame of job.frames.filter((f) => f.name.startsWith('ink-'))) rmSync(frame.out)

	const result = await command('drop.publish').run({ drop: DROP }, ctx)
	assert.equal(result.ok, false, 'publication proceeded with a colourway unrendered')
	if (result.ok) return

	const frames = result.report.find((r) => r.gate === 'frames')
	assert.ok(frames && !frames.ok, 'the frames gate did not fail')
	assert.match(frames.detail, /unrendered/)
	assert.match(frames.detail, /ink-/)
	assert.doesNotMatch(frames.detail, /bone-/, 'the refusal names a colourway that is rendered')
	assert.equal(existsSync(join(ctx.root, 'bin/publish', `${DROP}.json`)), false, 'refused publication still wrote')
})

test('publication refuses while the maker terms are unquoted', async () => {
	const ctx = tree()
	await render(ctx)
	rmSync(join(ctx.root, QUOTES))

	const result = await command('drop.publish').run({ drop: DROP }, ctx)
	assert.equal(result.ok, false)
	if (result.ok) return

	const quote = result.report.find((r) => r.gate === 'quote')
	assert.ok(quote && !quote.ok)
	assert.match(quote.detail, new RegExp(QUOTE.maker))
	assert.equal(existsSync(join(ctx.root, 'bin/publish', `${DROP}.json`)), false)
})

test('a drifted make block is named field by field', async () => {
	const ctx = tree()
	await render(ctx)
	writeFileSync(join(ctx.root, QUOTES), JSON.stringify([{ ...QUOTE, unitCost: 2700 }]))

	const result = await command('drop.publish').run({ drop: DROP }, ctx)
	assert.equal(result.ok, false)
	if (result.ok) return

	const quote = result.report.find((r) => r.gate === 'quote')
	assert.ok(quote && !quote.ok)
	assert.match(quote.detail, /make\.unitCost states 5200/)
	assert.match(quote.detail, /quoted 2700/)
})

// --- Requirement: commands are bounded in what they write -------------------

test('a command may not write outside its bounds', () => {
	const ctx = tree()

	for (const rel of ['DOCS/DECISIONS.md', 'openspec/specs/drop-schema/spec.md', 'CLAUDE.md', 'tasks/state.md', '../escape.json', 'drops/../DOCS/note.md']) {
		const attempt = write(ctx.root, rel, 'authored by a command')
		assert.equal(attempt.ok, false, `${rel} was written`)
		if (attempt.ok) continue
		assert.ok(attempt.detail.includes(rel), `${rel} refusal does not name the path`)
		for (const bound of BOUNDS) assert.ok(attempt.detail.includes(`${bound}/`), 'the refusal names no bound')
	}

	assert.equal(existsSync(join(ctx.root, 'DOCS')), false, 'a refused write still made a directory')

	for (const rel of ['drops/draft.json', 'garments/boxytee/note.json', 'bin/render/job.json']) {
		assert.equal(write(ctx.root, rel, '{}').ok, true, `${rel} was refused`)
	}
})

// --- Requirement: maker quotation records rather than decides ---------------

test('a recorded quote replaces the maker’s terms and marks no selection', async () => {
	const ctx = tree()

	for (const unitCost of [2600, 2700]) {
		const result = await command('maker.quote').run({ maker: 'atelier', unitCost, moq: 40, leadDays: 30 }, ctx)
		assert.equal(result.ok, true)
	}

	const recorded = JSON.parse(readFileSync(join(ctx.root, QUOTES), 'utf8')) as readonly Record<string, unknown>[]
	const atelier = recorded.filter((q) => q.maker === 'atelier')

	assert.equal(atelier.length, 1, 'a second quote from one maker accumulated')
	assert.equal(atelier[0]?.unitCost, 2700)
	assert.equal(recorded.length, 2, 'recording a quote dropped another maker')

	const fields = new Set(recorded.flatMap((q) => Object.keys(q)))
	assert.deepEqual([...fields].sort(), ['leadDays', 'maker', 'moq', 'unitCost'], 'a quote carries a field beyond terms')
})
