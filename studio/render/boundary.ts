// The carve-out is only safe if it is measured. Blender's API is Python, which
// D1 forbids everywhere else, so the entry script is held to two refusals a
// type system cannot make: it reads no project path, and it imports nothing
// that would let it compute what the job already resolved.
//
// String literals carry the first rule and import lines the second, so the
// scan reads source text. Comments are not scanned for paths — only literals
// are, because a comment cannot open a file.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const BREACHES = ['project', 'import'] as const
export type Breach = (typeof BREACHES)[number]

export type Violation = {
	readonly file: string
	readonly line: number
	readonly breach: Breach
	readonly detail: string
}

/** Directories that hold the project's own records. The job names none of them. */
const PROJECT = /(?:^|\/)(?:drops|garments|art|studio|store|openspec|DOCS|tasks)\//

/** Blender, and the standard library needed to read one file and write frames. */
const IMPORTS = new Set(['bpy', 'sys', 'json', 'mathutils'])

const STRING = /'([^']*)'|"([^"]*)"/g
const IMPORT = /^\s*(?:import|from)\s+([A-Za-z_][\w.]*)/

const scanned = (dir: string): readonly string[] =>
	readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
		entry.isFile() && entry.name.endsWith('.py') ? [entry.name] : [],
	)

export const scan = (dir: string): readonly Violation[] =>
	scanned(dir).flatMap((file) =>
		readFileSync(join(dir, file), 'utf8')
			.split('\n')
			.flatMap((text, index): Violation[] => {
				const line = index + 1
				const out: Violation[] = []

				for (const match of text.matchAll(STRING)) {
					const literal = match[1] ?? match[2] ?? ''
					if (PROJECT.test(literal)) {
						out.push({ file, line, breach: 'project', detail: literal })
					}
				}

				const imported = IMPORT.exec(text)?.[1]?.split('.')[0]
				if (imported !== undefined && !IMPORTS.has(imported)) {
					out.push({ file, line, breach: 'import', detail: imported })
				}

				return out
			}),
	)
