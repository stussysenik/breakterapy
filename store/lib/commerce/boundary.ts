// Three refusals a type system cannot make. A vendor import outside the
// boundary compiles fine; a card-accepting field renders fine; a surface
// importing an implementation instead of the interface compiles and runs. All
// three are read out of the source text instead.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

export const BREACHES = ['vendor', 'card', 'impl'] as const
export type Breach = (typeof BREACHES)[number]

export type Violation = {
	readonly file: string
	readonly line: number
	readonly breach: Breach
	readonly detail: string
}

/** Where vendor types are allowed to exist. */
const BOUNDARY = 'lib/commerce'

/** The one file outside the boundary that may name an implementation. */
const PICKER = 'lib/backend.ts'

/** The patterns below are text that matches the patterns below. Only this file is exempt. */
const SELF = 'lib/commerce/boundary.ts'

const VENDOR = /from\s+['"]((?:@shopify\/|shopify-|@stripe\/|stripe)[^'"]*)['"]/
const CARD = /\b(card[\s_-]?number|cc[\s_-]?number|cvv|cvc|credit[\s_-]?card)\b/i
const IMPL = /from\s+['"][^'"]*commerce\/((?:fixture|stripe)[^'"]*)['"]/

const within = (rel: string, dir: string): boolean => rel === dir || rel.startsWith(`${dir}/`)

/** Tests are not a served surface, so they hold the dirty fixtures these rules must reject. */
const sources = (dir: string): readonly string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) {
			return entry.name === 'node_modules' || entry.name === 'tests' ? [] : sources(path)
		}
		return /\.tsx?$/.test(entry.name) ? [path] : []
	})

export const scan = (root: string): readonly Violation[] =>
	sources(root).flatMap((path) => {
		const file = relative(root, path).split(sep).join('/')

		return readFileSync(path, 'utf8')
			.split('\n')
			.flatMap((text, index): Violation[] => {
				const line = index + 1
				const out: Violation[] = []

				const vendor = VENDOR.exec(text)
				if (vendor && !within(file, BOUNDARY)) {
					out.push({ file, line, breach: 'vendor', detail: vendor[1] ?? 'vendor package' })
				}

				const card = CARD.exec(text)
				if (card && file !== SELF) {
					out.push({ file, line, breach: 'card', detail: card[0] })
				}

				const impl = IMPL.exec(text)
				if (impl && !within(file, BOUNDARY) && file !== PICKER) {
					out.push({ file, line, breach: 'impl', detail: impl[1] ?? 'implementation' })
				}

				return out
			})
	})
