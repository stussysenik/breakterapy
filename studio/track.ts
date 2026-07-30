// Records derivation. Task counts live in `openspec/changes/*/tasks.md`;
// `tasks/state.md` renders them. Nothing here is typed twice, so nothing here
// can go stale unnoticed.
//
//   --check    prove the rendering matches the source, and the blocked cell parses
//   --write    rewrite the derived cells and the recorded date
//   --next     the first unblocked open task per eligible change
//   --stop     handoff verdict, as hook JSON on stdout
//   --archive  archive every change whose tasks are all done
//
// D1: TypeScript computes, sh orchestrates. `--state` and `--changes` point the
// derivation at a fixture, which is how the gate proves it can fail.

import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

type Task = { n: string; text: string }
type Change = { id: string; done: number; total: number; open: Task[]; archived: boolean }
type Row = { id: string; wave: number; tasks: string; deps: string[] }

const MODES = ['--check', '--write', '--next', '--stop', '--archive'] as const
type Mode = (typeof MODES)[number]

const ROOT = join(import.meta.dirname, '..')
// Directories whose changes a session line has to account for. Timestamps are not
// the signal — formatters and gate runs move them — so the question asked is
// whether git sees changed content.
const SOURCE = ['studio', 'store', 'openspec', 'drops', 'garments', 'art', 'DOCS']
const IGNORED = new Set(['node_modules', 'bin', '.next', '.git', 'archive'])

const today = (): string => new Date().toLocaleDateString('en-CA')

const flag = (name: string): string | undefined => {
	const i = process.argv.indexOf(name)
	return i > 0 ? process.argv[i + 1] : undefined
}

const mode: Mode = (MODES.find((m) => process.argv.includes(m)) ?? '--check')
const statePath = flag('--state') ?? join(ROOT, 'tasks/state.md')
const changesDir = flag('--changes') ?? join(ROOT, 'openspec/changes')

// Archived changes stay on the board — completed work is still recorded work, so
// archiving a change must not subtract it from the totals.
function readChanges(dir: string): Change[] {
	const archive = join(dir, 'archive')
	const dirs = readdirSync(dir, { withFileTypes: true })
		.filter((e) => e.isDirectory() && !IGNORED.has(e.name))
		.map((e) => ({ path: join(dir, e.name), name: e.name, archived: false }))

	if (existsSync(archive))
		for (const e of readdirSync(archive, { withFileTypes: true }))
			if (e.isDirectory()) dirs.push({ path: join(archive, e.name), name: e.name, archived: true })

	return dirs.map(({ path: base, name, archived }) => {
		const id = name.replace(/^\d{4}-\d{2}-\d{2}-/, '')
		const path = join(base, 'tasks.md')
		const lines = existsSync(path) ? readFileSync(path, 'utf8').split('\n') : []
		const open: Task[] = []
		let done = 0
		let total = 0
		for (const line of lines) {
			const m = /^- \[([ x])\] (\d+\.\d+) (.+)$/.exec(line)
			if (!m) continue
			total += 1
			if (m[1] === 'x') done += 1
			else open.push({ n: m[2]!, text: m[3]! })
		}
		return { id, done, total, open, archived }
	}).sort((a, b) => a.id.localeCompare(b.id))
}

// The wave table is the contract: one row per change, `Tasks` derived, `Depends on`
// naming change ids in prose.
function readRows(state: string, ids: readonly string[]): Row[] {
	const rows: Row[] = []
	for (const line of state.split('\n')) {
		const cells = line.split('|').map((c) => c.trim())
		if (cells.length < 7) continue
		const wave = Number(cells[1])
		const id = cells[2]?.replace(/`/g, '')
		if (!Number.isInteger(wave) || !id || !ids.includes(id)) continue
		const deps = (cells[5] ?? '').split(/[^a-z]+/).filter((w) => ids.includes(w))
		rows.push({ id, wave, tasks: cells[4] ?? '', deps })
	}
	return rows
}

// `Blocked` is authored judgment, not derivation, so it is parsed rather than
// written. Each `·` segment opens with a backticked owner, or inherits the last
// one; tokens are `1.2` or `3.x`.
function readBlocked(state: string, ids: readonly string[]): { blocked: Map<string, string[]>; bad: string[] } {
	const blocked = new Map<string, string[]>()
	const bad: string[] = []
	const row = /^\| Blocked \| (.*?) \|$/m.exec(state)
	if (!row) return { blocked, bad: ['no Blocked row'] }

	let owner: string | undefined
	for (const segment of row[1]!.split('·')) {
		const firstToken = segment.search(/\b\d+\.(?:\d+|x)\b/)
		const named = [...segment.matchAll(/`([a-z]+)`/g)]
		const leading = named.find((m) => firstToken < 0 || m.index < firstToken)
		if (leading) owner = leading[1]
		if (owner && !ids.includes(owner)) bad.push(`unknown change \`${owner}\``)
		const tokens = segment.match(/\b\d+\.(?:\d+|x)\b/g) ?? []
		if (tokens.length === 0) continue
		if (!owner) {
			bad.push(`segment names no change: ${segment.trim()}`)
			continue
		}
		blocked.set(owner, [...(blocked.get(owner) ?? []), ...tokens])
	}
	return { blocked, bad }
}

const isBlocked = (n: string, patterns: readonly string[]): boolean =>
	patterns.some((p) => (p.endsWith('.x') ? n.startsWith(p.slice(0, -1)) : p === n))

// Changed source with no line dated today means the next session inherits work
// nothing accounts for. One line clears it for the day.
function unlogged(): boolean {
	const changed = execFileSync('git', ['status', '--porcelain', '--', ...SOURCE], { cwd: ROOT, encoding: 'utf8' })
	if (changed.trim() === '') return false
	return !readFileSync(join(ROOT, 'tasks/session.log'), 'utf8').includes(`\n${today()}`)
}

// Every fact the modes below render, derived once.
const changes = readChanges(changesDir)
const state = readFileSync(statePath, 'utf8')
const ids = changes.map((c) => c.id)
const rows = readRows(state, ids)
const byId = new Map(changes.map((c) => [c.id, c]))
const { blocked, bad } = readBlocked(state, ids)
const done = changes.reduce((n, c) => n + c.done, 0)
const total = changes.reduce((n, c) => n + c.total, 0)
const archivable = changes.filter((c) => c.total > 0 && c.done === c.total && !c.archived)

function drift(): string[] {
	const out = [...bad]
	for (const c of changes) if (c.total === 0) out.push(`${c.id} has no tasks`)
	for (const id of ids) if (!rows.some((r) => r.id === id)) out.push(`${id} missing from the wave table`)

	for (const row of rows) {
		const c = byId.get(row.id)!
		if (row.tasks !== `${c.done}/${c.total}`) out.push(`${row.id} reads ${row.tasks}, source says ${c.done}/${c.total}`)
	}

	const stated = /^(\d+) tasks total\.$/m.exec(state)
	if (!stated) out.push('no task total')
	else if (Number(stated[1]) !== total) out.push(`total reads ${stated[1]}, source says ${total}`)

	const header = /^\| Change \| `([a-z]+)` (\d+)\/(\d+)/m.exec(state)
	if (header) {
		const c = byId.get(header[1]!)
		if (!c) out.push(`Change row names unknown change \`${header[1]}\``)
		else if (Number(header[2]) !== c.done || Number(header[3]) !== c.total)
			out.push(`Change row reads ${header[2]}/${header[3]}, source says ${c.done}/${c.total}`)
	}
	return out
}

// A change is eligible when nothing it depends on still owes it work. A dependency
// whose every open task is named in `Blocked` owes nothing that can be produced now,
// so holding its dependents behind it stalls the board on an input outside the tree.
// A complete change has no open tasks at all, so this subsumes done === total.
function eligible(): { id: string; task: Task }[] {
	const settled = new Set(
		changes.filter((c) => c.total > 0 && !c.open.some((t) => !isBlocked(t.n, blocked.get(c.id) ?? []))).map((c) => c.id),
	)
	const out: { id: string; task: Task }[] = []
	for (const row of [...rows].sort((a, b) => a.wave - b.wave)) {
		if (!row.deps.every((d) => settled.has(d))) continue
		const task = byId.get(row.id)!.open.find((t) => !isBlocked(t.n, blocked.get(row.id) ?? []))
		if (task) out.push({ id: row.id, task })
	}
	return out
}

function write(): string[] {
	let next = state
	const changed: string[] = []
	for (const row of rows) {
		const c = byId.get(row.id)!
		const fresh = `${c.done}/${c.total}`
		if (row.tasks === fresh) continue
		next = next.replace(
			new RegExp(`^(\\| ${row.wave} \\| \`${row.id}\` \\|[^|]*\\| )${row.tasks.replace('/', '\\/')}( \\|)`, 'm'),
			`$1${fresh}$2`,
		)
		changed.push(`${row.id} ${row.tasks} -> ${fresh}`)
	}

	next = next.replace(/^(\| Change \| `([a-z]+)` )(\d+\/\d+)/m, (all, head: string, id: string, count: string) => {
		const c = byId.get(id)
		if (!c || count === `${c.done}/${c.total}`) return all
		changed.push(`Change row ${count} -> ${c.done}/${c.total}`)
		return `${head}${c.done}/${c.total}`
	})

	next = next.replace(/^(\d+) tasks total\.$/m, (all, count: string) => {
		if (Number(count) === total) return all
		changed.push(`total ${count} -> ${total}`)
		return `${total} tasks total.`
	})

	if (changed.length > 0) {
		next = next.replace(/^(\| Recorded \| )\d{4}-\d{2}-\d{2}( \|)$/m, `$1${today()}$2`)
		writeFileSync(statePath, next)
	}
	return changed
}

function emitState(statePath: string): void {
	const next: { id: string; n: string; text: string }[] = []
	for (const row of rows) {
		const ch = byId.get(row.id)
		if (!ch) continue
		const t = ch.open.find((o) => !isBlocked(o.n, blocked.get(row.id) ?? []))
		if (t) next.push({ id: row.id, n: t.n, text: t.text })
	}

	const gates: Record<string, string> = {}
	const gateMatch = state.matchAll(/^\| `([a-z_]+)` \| (.+?) \|$/gm)
	for (const m of gateMatch) { if (m[1] && m[2]) gates[m[1]] = m[2] }

	const json = {
		wave: rows.reduce((max, r) => Math.max(max, r.wave), 0),
		change: next[0]?.id ?? null,
		task: next[0] ? `${next[0].n} ${next[0].text}` : null,
		gates,
		blocked: bad.length > 0 || blocked.size > 0,
		blocked_reason: bad.length > 0 ? bad.join('; ') : null,
		next: next.map((n) => `${n.id} ${n.n} ${n.text}`),
		changes: changes.map((ch) => ({
			id: ch.id,
			done: ch.done,
			total: ch.total,
			archived: ch.archived,
		})),
		updated: today(),
	}

	const jsonPath = join(ROOT, 'tasks/state.json')
	writeFileSync(jsonPath, JSON.stringify(json, null, 2) + '\n')
}

switch (mode) {
	case '--check': {
		const found = drift()
		if (found.length > 0) {
			for (const line of found) console.error(`  ${line}`)
			process.exit(1)
		}
		const ready = archivable.length > 0 ? `, ${archivable.length} archivable` : ''
		console.log(`${changes.length} changes, ${done}/${total} tasks, state matches${ready}`)
		break
	}

	case '--write': {
		const changed = write()
		emitState(statePath)
		for (const line of changed) console.log(`  ${line}`)
		break
	}

	case '--next': {
		const open = eligible()
		if (open.length === 0) console.log('    none unblocked')
		for (const { id, task } of open) console.log(`    ${id.padEnd(10)} ${task.n} ${task.text}`)
		for (const c of archivable) console.log(`    ${c.id.padEnd(10)} complete — archive`)
		break
	}

	case '--archive': {
		for (const c of archivable) execFileSync('openspec', ['archive', c.id, '-y'], { cwd: ROOT, stdio: 'inherit' })
		console.log(archivable.length === 0 ? 'nothing complete' : `${archivable.length} archived`)
		break
	}

	case '--stop': {
		const input = readFileSync(0, 'utf8')
		if (input.includes('"stop_hook_active":true')) break

		const reasons = drift().map((d) => `state drift: ${d}`)
		if (unlogged())
			reasons.push(
				`source changed and tasks/session.log carries no ${today()} line — append one: date, role, what changed, what it proved`,
			)
		for (const c of archivable) reasons.push(`${c.id} is ${c.done}/${c.total} — run studio/track.ts --archive`)

		if (reasons.length > 0) console.log(JSON.stringify({ decision: 'block', reason: reasons.join('\n') }))
		break
	}
}
