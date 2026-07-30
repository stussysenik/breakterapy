// What the app directory is allowed to contain. Three refusals, all read out of
// the tree rather than out of a list someone kept up to date: the surface count,
// the named absences, and any surface that authors at request time.
//
// A route handler under `api/` is not a surface. It serves a file the drop
// already names and renders nothing, so it is counted separately and is not
// bound by the four.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { SURFACES } from './regions.ts'

export const REFUSED = ['about', 'manifesto', 'blog', 'newsletter', 'cookies'] as const

const PAGE = 'page.tsx'
const API = 'api'

/** Every page route in the tree, as a path. `/` for the root surface. */
export const pages = (app: string): readonly string[] => {
	const walk = (dir: string, at: string): string[] =>
		readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
			if (entry.isDirectory()) {
				return entry.name === API ? [] : walk(join(dir, entry.name), `${at}/${entry.name}`)
			}
			return entry.name === PAGE ? [at === '' ? '/' : at] : []
		})

	return walk(app, '').sort()
}

export type Fault = { readonly rule: 'count' | 'refused' | 'request'; readonly detail: string }

/** A surface count other than the four this specification names. */
const counted = (app: string): readonly Fault[] => {
	const held = pages(app)
	return held.length === SURFACES.length
		? []
		: [{ rule: 'count', detail: `${held.length} surfaces: ${held.join(' ')}` }]
}

const named = (app: string): readonly Fault[] =>
	pages(app).flatMap((route) =>
		REFUSED.filter((refused) => route.includes(refused)).map((refused) => ({
			rule: 'refused' as const,
			detail: `${route} is a ${refused} surface`,
		})),
	)

/** Request-time authoring: a surface that opted out of static generation. */
const authored = (app: string): readonly Fault[] => {
	const walk = (dir: string): string[] =>
		readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
			const path = join(dir, entry.name)
			if (entry.isDirectory()) return entry.name === API ? [] : walk(path)
			return entry.name === PAGE ? [path] : []
		})

	return walk(app).flatMap((path): Fault[] => {
		const source = readFileSync(path, 'utf8')
		if (!source.includes("dynamic = 'force-static'")) {
			return [{ rule: 'request', detail: `${path} does not declare force-static` }]
		}
		const dynamic = /\b(cookies|headers|draftMode)\s*\(/.exec(source)
		return dynamic === null ? [] : [{ rule: 'request', detail: `${path} reads ${dynamic[1]}()` }]
	})
}

export const faults = (app: string): readonly Fault[] => [
	...counted(app),
	...named(app),
	...authored(app),
]
