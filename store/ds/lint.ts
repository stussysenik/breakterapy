// Raw values are refused where they would reach the served page. A surface is
// a `.tsx` or `.css` file; a `.ts` module is not scanned, because a number
// there is data rather than a declaration.
//
// Three rules, one per way the scale can be bypassed: a colour written as a
// hex triplet, a space or control dimension off the lattice, and a type size
// not drawn from a rank. Each names the file, the line and the literal, so the
// refusal is actionable without opening the file.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { BASE, RANKS } from './scale.ts'
import { emit } from './emit.ts'

export const RULES = ['hex', 'lattice', 'rank', 'fold'] as const
export type Rule = (typeof RULES)[number]

export type Violation = {
	readonly file: string
	readonly line: number
	readonly rule: Rule
	readonly detail: string
}

const SURFACE = /\.(?:tsx|css)$/
/**
 * Records and build output, not surfaces. A scan that walks them measures the
 * wrong thing: the bundler downlevels a tone to a hex fallback, and refusing
 * its own output would refuse a value the scale did author.
 */
const UNSCANNED = new Set(['node_modules', 'tests', 'bin', 'public'])

/** Build output, whichever directory a gate builds into — see `store/next.config.ts`. */
const OUTPUT = /^\.next/

const HEX = /#[0-9a-fA-F]{3,8}\b/g

/**
 * The lattice governs space and control dimension. Radius and border width are
 * their own tokens, so `border-width` and `border-radius` are not matched — the
 * lookbehind stops a property root from matching inside a longer name.
 */
const LATTICE =
	/(?<![\w-])((?:min-|max-)?(?:margin|padding|gap|inline-size|block-size|width|height|inset|top|right|bottom|left))[\w-]*\s*:\s*['"]?(-?\d+(?:\.\d+)?)px/g

const RANKED = /(?<![\w-])font-?[sS]ize\s*:\s*['"]?([^;'"\n}]+)/g

/**
 * A rank, or the one keyword that introduces no size at all. `inherit` takes
 * whatever rank an ancestor already resolved, so it cannot bypass the scale.
 */
const LEGAL = new Set([...RANKS.map((rank) => `var(--t-${rank.name})`), 'inherit'])

/**
 * A section declares its own boundary, so block spacing on one is refused: the
 * fold is reached by name or not at all. Matched over the whole file rather
 * than line by line, because a JSX tag wraps.
 */
const SECTION = /<Section\b[^>]*>/gs
const BLOCK = /(?<![\w-])(?:p|m|py|my)-\d+|(?:padding|margin)-block/

const opened = (file: string, text: string): readonly Violation[] => {
	const out: Violation[] = []
	for (const match of text.matchAll(SECTION)) {
		const held = BLOCK.exec(match[0])
		if (held === null) continue
		out.push({
			file,
			line: text.slice(0, match.index).split('\n').length,
			rule: 'fold',
			detail: `a section opens on ${held[0]}, not the fold`,
		})
	}
	return out
}

const walk = (dir: string): readonly string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) {
			return UNSCANNED.has(entry.name) || OUTPUT.test(entry.name) ? [] : walk(path)
		}
		return entry.isFile() && SURFACE.test(entry.name) ? [path] : []
	})

const nearest = (px: number): string => {
	const below = Math.floor(px / BASE) * BASE
	return `${below} or ${below + BASE}`
}

const violations = (file: string, text: string): readonly Violation[] =>
	text.split('\n').flatMap((line, index): Violation[] => {
		const at = index + 1
		const out: Violation[] = []

		for (const match of line.matchAll(HEX)) {
			out.push({ file, line: at, rule: 'hex', detail: match[0] })
		}

		for (const match of line.matchAll(LATTICE)) {
			const px = Number(match[2])
			if (px % BASE !== 0) {
				out.push({
					file,
					line: at,
					rule: 'lattice',
					detail: `${match[1]} of ${px}px is off the ${BASE}px lattice; nearest are ${nearest(px)}`,
				})
			}
		}

		for (const match of line.matchAll(RANKED)) {
			const value = (match[1] ?? '').trim()
			if (!LEGAL.has(value)) {
				out.push({ file, line: at, rule: 'rank', detail: `${value} is not a rank` })
			}
		}

		return out
	})

export const scan = (dir: string): readonly Violation[] =>
	walk(dir).flatMap((path) => {
		const file = relative(dir, path)
		const text = readFileSync(path, 'utf8')
		return [...violations(file, text), ...opened(file, text)]
	})

/** The committed rule set is a projection of the scale, or it is stale. */
export const drifted = (committed: string): boolean => committed !== emit()

const RULESET = fileURLToPath(new URL('./rules.ts', import.meta.url))

const report = (dir: string): number => {
	const stale = drifted(readFileSync(RULESET, 'utf8'))
	if (stale) console.error('rules.ts differs from a fresh emission of scale.ts')

	const found = scan(dir)
	for (const v of found) console.error(`${v.file}:${v.line} ${v.rule} ${v.detail}`)

	if (stale || found.length > 0) return 1
	console.log(`${walk(dir).length} surfaces clean, rule set matches source`)
	return 0
}

if (process.argv[1] !== undefined && process.argv[1].endsWith('lint.ts')) {
	process.exitCode = report(process.argv[2] ?? 'store')
}
