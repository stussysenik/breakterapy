// Two refusals a type system cannot make. Structured data authored anywhere but
// this module compiles fine and is a second source of truth; a shopping
// capability implemented here compiles fine and duplicates one the storefront
// already provides. Both are read out of the source text instead.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

export const FAULTS = ['authored', 'shopping'] as const
export type Fault = (typeof FAULTS)[number]

export type Violation = {
	readonly file: string
	readonly line: number
	readonly fault: Fault
	readonly detail: string
}

/** Where the vocabulary is allowed to exist, relative to the scanned root. */
const BOUNDARY = 'agent'

/** This file holds the patterns, so it matches them. */
const SELF = 'agent/source.ts'

/** The media type, the vocabulary's namespace, and its type key. */
const AUTHORED = /(application\/ld\+json|schema\.org|['"]@type['"])/

/**
 * The four capabilities the storefront's own surfaces own. Naming one inside
 * this module is the boundary breach, whether it is an export or a comment —
 * a rule with a carve-out for prose is a rule that is argued with.
 */
const SHOPPING = /\b(search|cart|checkout|basket)\b/i

/** Build output and records are not source. Tests hold the fixtures these rules reject. */
const UNSCANNED = new Set(['node_modules', 'tests', 'bin', '.next', 'public'])

const within = (file: string, dir: string): boolean =>
	file === dir || file.startsWith(`${dir}/`)

const sources = (dir: string): readonly string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) return UNSCANNED.has(entry.name) ? [] : sources(path)
		return /\.tsx?$/.test(entry.name) ? [path] : []
	})

export const scan = (root: string): readonly Violation[] =>
	sources(root).flatMap((path) => {
		const file = relative(root, path).split(sep).join('/')
		if (file === SELF) return []

		return readFileSync(path, 'utf8')
			.split('\n')
			.flatMap((text, index): Violation[] => {
				const line = index + 1

				const authored = AUTHORED.exec(text)
				if (authored && !within(file, BOUNDARY)) {
					return [{ file, line, fault: 'authored', detail: authored[1] ?? 'vocabulary' }]
				}

				const shopping = SHOPPING.exec(text)
				if (shopping && within(file, BOUNDARY)) {
					return [{ file, line, fault: 'shopping', detail: shopping[1] ?? 'shopping' }]
				}

				return []
			})
	})
