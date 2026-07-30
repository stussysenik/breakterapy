// Three refusals a type system cannot make. A command taking an argument that
// skips refusal compiles fine; a shopping tool registered here compiles fine; a
// direct write call reaching past the bounded writer compiles fine. All three
// are read out of the source text instead.
//
// Comment lines are not scanned. A comment cannot take an argument, register a
// tool or open a file, and the rules below are words this file's own prose has
// to be able to use.
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

export const BREACHES = ['bypass', 'shop', 'write'] as const
export type Breach = (typeof BREACHES)[number]

export type Violation = {
	readonly file: string
	readonly line: number
	readonly breach: Breach
	readonly detail: string
}

/** The one file that may call a write. Everything else routes through it. */
const WRITER = 'write.ts'

/** This file carries every pattern below as a literal, so it scans everything but itself. */
const SELF = 'boundary.ts'

/**
 * An argument, a name or an environment read that would let a caller reach an
 * effect with a gate unrun. There is no legitimate use inside a command.
 */
const BYPASS = /\b(force|skip|bypass|ungated|nogate|override|process\.env)\b/i

/** Shopping. The commerce backend's own agent surface owns every one of these. */
const SHOP = /\b(cart|checkout|basket|addToBag|product[_.]?search)\b/i

/** Anything that puts bytes on disk without passing the bound. */
const WRITES = /\b(writeFileSync|appendFileSync|mkdirSync|rmSync|renameSync|cpSync|createWriteStream)\b/

const comment = (text: string): boolean => /^\s*(?:\/\/|\/\*|\*)/.test(text)

const sources = (dir: string): readonly string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : sources(path)
		return /\.tsx?$/.test(entry.name) ? [path] : []
	})

export const scan = (root: string): readonly Violation[] =>
	sources(root).flatMap((path) => {
		const file = relative(root, path).split(sep).join('/')
		const base = file.split('/').at(-1) ?? file
		if (base === SELF) return []

		return readFileSync(path, 'utf8')
			.split('\n')
			.flatMap((text, index): Violation[] => {
				if (comment(text)) return []
				const line = index + 1
				const out: Violation[] = []

				const bypass = BYPASS.exec(text)
				if (bypass) {
					out.push({ file, line, breach: 'bypass', detail: `${bypass[0]} would reach an effect with a gate unrun` })
				}

				const shop = SHOP.exec(text)
				if (shop) {
					out.push({
						file,
						line,
						breach: 'shop',
						detail: `${shop[0]} — the commerce backend's agent surface already owns it`,
					})
				}

				const writes = WRITES.exec(text)
				if (writes && base !== WRITER) {
					out.push({ file, line, breach: 'write', detail: `${writes[0]} reaches past the bounded writer` })
				}

				return out
			})
	})
