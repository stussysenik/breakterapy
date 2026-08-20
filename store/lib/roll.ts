// The roll: what `drops/` holds, through the parse boundary, in one place.
// Every surface reads from here, so a drop that cannot parse takes the build
// down rather than reaching a page — refusal, never a warning, and never a
// surface rendering half a drop.
//
// The two roots are read from the environment so a review server can run
// against the fixtures while `drops/` and `garments/` wait on an approved price
// and a CLO export. Neither default is a fixture path.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

import type { Drop } from '../../studio/schema/drop.ts'
import type { Garment } from '../../studio/schema/garment.ts'
import { garmentOf, parseDrop } from '../../studio/schema/parse.ts'
import { hash } from '../../studio/schema/canon.ts'
import { seasonOf, type Season } from '../../studio/schema/season.ts'
import { resolveJob, type RenderJob } from '../../studio/render/job.ts'

/**
 * The repository root. Read from the process rather than from this module's
 * own location: the bundler rewrites a server module's path, and a root that
 * moved with the build output would resolve a drop to nothing.
 */
export const ROOT = resolve(process.env.ROOT ?? process.cwd())

const dir = (name: string, fallback: string): string =>
	resolve(ROOT, process.env[name] ?? fallback)

export const ROOTS = {
	drops: dir('DROPS', 'drops'),
	garments: dir('GARMENTS', 'garments'),
	out: dir('OUT', 'bin/frames'),
} as const

/** A drop and everything derived from it. Resolved once, read by four surfaces. */
export type Release = {
	readonly drop: Drop
	readonly garment: Garment
	/** Canonical content hash. The revalidation key and the render cache key. */
	readonly hash: string
	/** Only set for pattern garments. Blank garments have no render job. */
	readonly job: RenderJob | undefined
}

const load = (path: string): Release => {
	const parsed = parseDrop(JSON.parse(readFileSync(path, 'utf8')), { garments: ROOTS.garments, root: ROOT })
	if (!parsed.ok) {
		const lines = parsed.refusals.map((r) => `${r.path} ${r.rule} ${r.detail}`).join('\n')
		throw new Error(`${path} refused\n${lines}`)
	}
	const drop = parsed.value
	const garment = garmentOf(drop, { garments: ROOTS.garments, root: ROOT })
	if (!garment.ok) throw new Error(`${path} garment refused`)
	return {
		drop,
		garment: garment.value,
		hash: hash(drop),
		job: garment.value.make === 'pattern' ? resolveJob(drop, garment.value, { root: ROOT, out: ROOTS.out }) : undefined,
	}
}

/** Every release, newest window first. An empty directory is an empty roll. */
export const roll = (): readonly Release[] => {
	if (!existsSync(ROOTS.drops)) return []
	return readdirSync(ROOTS.drops)
		.filter((name) => name.endsWith('.json'))
		.map((name) => load(join(ROOTS.drops, name)))
		.sort((a, b) => b.drop.window.opens.localeCompare(a.drop.window.opens))
}

export const release = (id: string): Release | undefined =>
	roll().find((entry) => entry.drop.id === id)

/**
 * The drop this store is about. Open is the definition the rest of the tree
 * already holds — `seasons` closes a season when every window has closed, and
 * `availabilityOf` sells a drop as a pre-order for as long as its window
 * stands — so a drop is the held one until it closes, not once it opens. The
 * roll is sorted newest-window-first, so the first match is the newest.
 */
export const held = (entries: readonly Release[], on: string): Release | undefined =>
	entries.find((entry) => on <= entry.drop.window.closes)

/**
 * One season of the roll. A season a drop has stated, the releases that stated
 * it, and whether every one of their windows has passed — a house that has
 * shipped keeps its past, so a closed season is a state, never an omission.
 */
export type Group<T> = {
	readonly season: Season
	readonly closed: boolean
	readonly releases: readonly T[]
}

/**
 * The roll grouped by season, newest first, order inside a group preserved.
 * Generic over the carrier: the index groups resolved releases, and a unit shot
 * groups parsed drops without a garment, a mesh or a render job behind them.
 */
export const seasons = <T extends { readonly drop: Drop }>(
	entries: readonly T[],
	on: string,
): readonly Group<T>[] => {
	const held = new Map<number, { readonly season: Season; readonly releases: T[] }>()
	for (const entry of entries) {
		const season = seasonOf(entry.drop)
		const group = held.get(season.key) ?? { season, releases: [] }
		group.releases.push(entry)
		held.set(season.key, group)
	}

	return [...held.values()]
		.sort((a, b) => b.season.key - a.season.key)
		.map((group) => ({
			season: group.season,
			// ISO dates compare as strings, so no date is constructed to answer this.
			closed: group.releases.every((entry) => entry.drop.window.closes < on),
			releases: group.releases,
		}))
}

/**
 * The digest of the mesh bytes the viewer is served. The identity gate reads
 * this off the served page and compares it to the same file's digest, so a
 * viewer showing a different garment than the render cannot pass unnoticed.
 */
export const meshOf = (entry: Release): string | undefined =>
	entry.job && existsSync(entry.job.mesh)
		? createHash('sha256').update(readFileSync(entry.job.mesh)).digest('hex')
		: undefined
