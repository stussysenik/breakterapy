// A surface is a composition of named regions. Nothing here is decoration: the
// layout gate measures the served page against this table, the structure gate
// checks every field named below still exists on the drop schema, and the
// string gate reads a region's voice to decide which rules a string owes.
//
// Two consequences follow from declaring it once, in TypeScript, rather than
// in each page. A region cannot appear on a surface without being named here,
// and a field cannot be renamed on the schema without this table failing to
// resolve — so the page structure is a projection of the drop, not a copy of it.
import { DropShape } from '../../studio/schema/drop.ts'

/**
 * Which standard a string inside this region is judged by. Chrome is a noun, a
 * value or a two-word command. Editorial carries brand voice and is bounded by
 * a word ceiling instead — see CLAUDE.md, The Two Faces.
 */
export type Voice = 'chrome' | 'editorial'

export const SURFACES = ['one', 'drop', 'seasons', 'artifacts', 'product', 'cart'] as const
export type Surface = (typeof SURFACES)[number]

/**
 * The states of the garment region. A mesh when the resolved garment has one on
 * disk, the placement otherwise — the printable area at its true ratio with the
 * artwork placement inside it. The second is what a drop without a mesh
 * correctly shows, so it is a state the region renders and never an absence.
 */
export const STATES = ['mesh', 'placement'] as const
export type State = (typeof STATES)[number]

export type Region = {
	readonly name: string
	readonly voice: Voice
	/** Dotted drop-schema paths this region renders. Empty only where `house` is declared. */
	readonly fields: readonly string[]
	/**
	 * The states this region can render, when it has more than one. A region
	 * declaring states must render one of them; a region declaring none must
	 * render no state at all.
	 */
	readonly states?: readonly string[]
	/**
	 * House identity rather than a projection of a drop. The only regions
	 * permitted to name no field, declared here so the exception is one list a
	 * reviewer can read rather than a second set the gates disagree about.
	 */
	readonly house?: true
}

/**
 * Present on every surface. The shell is empty — the mark is a section on the
 * `one` surface, and the bag is rendered in the rail. Neither needs a region
 * declaration on every surface.
 */
export const SHELL = [] as const satisfies readonly Region[]

export const REGIONS: Readonly<Record<Surface, readonly Region[]>> = {
	one: [
		{ name: 'rail', voice: 'chrome', fields: [], house: true },
		{ name: 'loading', voice: 'editorial', fields: [], house: true },
		{ name: 'mark', voice: 'chrome', fields: [], house: true },
		{ name: 'held', voice: 'editorial', fields: ['id', 'activity', 'art.src', 'window.opens', 'window.closes', 'price.amount'] },
	],
	drop: [
		{ name: 'rail', voice: 'chrome', fields: [], house: true },
		{ name: 'title', voice: 'editorial', fields: ['id', 'activity'] },
		{ name: 'art', voice: 'editorial', fields: ['art.src', 'art.place'] },
		{ name: 'story', voice: 'editorial', fields: ['story'] },
		{ name: 'window', voice: 'chrome', fields: ['window.opens', 'window.closes'] },
		{ name: 'run', voice: 'chrome', fields: ['colourways', 'sizes'] },
		{ name: 'price', voice: 'chrome', fields: ['price.amount', 'price.currency'] },
	],
	seasons: [
		{ name: 'rail', voice: 'chrome', fields: [], house: true },
		{ name: 'roll', voice: 'editorial', fields: ['id', 'art.src', 'window.opens', 'window.closes'] },
	],
	artifacts: [
		{ name: 'rail', voice: 'chrome', fields: [], house: true },
		{ name: 'artifacts', voice: 'editorial', fields: ['art.src', 'id', 'activity'] },
	],
	product: [
		{ name: 'rail', voice: 'chrome', fields: [], house: true },
		{
			name: 'viewer',
			voice: 'editorial',
			fields: ['garment', 'art.src', 'art.place'],
			states: STATES,
		},
		{ name: 'stills', voice: 'editorial', fields: ['art.src', 'colourways'] },
		{ name: 'title', voice: 'chrome', fields: ['id', 'garment'] },
		{ name: 'select', voice: 'chrome', fields: ['sizes', 'colourways'] },
		{ name: 'fit', voice: 'chrome', fields: ['garment'] },
		{ name: 'price', voice: 'chrome', fields: ['price.amount', 'price.currency'] },
		{ name: 'terms', voice: 'chrome', fields: ['make.shipBy'] },
	],
	cart: [
		{ name: 'lines', voice: 'chrome', fields: ['id', 'colourways', 'sizes', 'price.amount'] },
		{ name: 'total', voice: 'chrome', fields: ['price.amount', 'price.currency'] },
		{ name: 'checkout', voice: 'chrome', fields: ['make.shipBy'] },
	],
}

/** Shell first, then the surface's own. The order a page declares them in. */
export const regionsOf = (surface: Surface): readonly Region[] => [...SHELL, ...REGIONS[surface]]

/**
 * A surface is editorial when it holds an editorial region, and chrome when it
 * holds none. Interpolated scroll reads this rather than a second list: a
 * surface changes class by gaining or losing a region, never by being named.
 */
export const editorial = (surface: Surface): boolean =>
	REGIONS[surface].some((region) => region.voice === 'editorial')

export const voiceOf = (name: string): Voice | undefined =>
	[...SHELL, ...SURFACES.flatMap((s) => REGIONS[s])].find((r) => r.name === name)?.voice

// --- Backing fields --------------------------------------------------------

type Node = { readonly shape?: Readonly<Record<string, unknown>>; readonly element?: unknown }

/**
 * Every dotted path the closed drop type holds. An array contributes its own
 * path and its element's shape under the same prefix, because a region renders
 * the collection, never one index of it.
 */
const walk = (node: unknown, prefix: string, out: string[]): void => {
	if (prefix !== '') out.push(prefix)
	const n = node as Node
	if (n.shape !== undefined) {
		for (const [key, child] of Object.entries(n.shape)) {
			walk(child, prefix === '' ? key : `${prefix}.${key}`, out)
		}
		return
	}
	if (n.element !== undefined) walk(n.element, prefix, out)
}

export const FIELDS: ReadonlySet<string> = (() => {
	const out: string[] = []
	walk(DropShape, '', out)
	return new Set(out)
})()

export type Unbacked = {
	readonly surface: Surface
	readonly region: string
	/** The named field with nothing behind it, or `-` when none was named. */
	readonly field: string
}

/**
 * Regions with no field behind them. A surface region naming zero fields is as
 * unbacked as one naming a path the schema does not hold — both mean structure
 * arrived from somewhere other than the data.
 *
 * A region declaring `house` is exempt, because it renders identity rather than
 * a drop. The exemption is read off the region itself so this check and the
 * shell check cannot hold different lists — see the storefront ambiguity note
 * in `tasks/state.md`.
 */
export const unbacked = (): readonly Unbacked[] =>
	SURFACES.flatMap((surface) =>
		REGIONS[surface].flatMap((region): Unbacked[] => {
			if (region.house) return []
			if (region.fields.length === 0) return [{ surface, region: region.name, field: '-' }]
			return region.fields
				.filter((field) => !FIELDS.has(field))
				.map((field) => ({ surface, region: region.name, field }))
		}),
	)
