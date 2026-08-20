// The judgments. Every one reads a measurement of a served page and nothing
// else — there is no rule here that a source file could satisfy without the
// browser agreeing.
//
// Structure only. Nothing below decides whether a surface looks like anything;
// see DOCS/DECISIONS.md, Parked.
import { FOLD, RANKS, VIEWPORT, space, type Rank } from './scale.ts'
import { editorial, regionsOf, voiceOf, type Surface } from './regions.ts'
import { NAV } from './sections.ts'
import type { Seen, SeenRegion } from './probe.ts'
import type { Shot } from './measure.ts'

export const CHECKS = [
	'region', // declared regions present exactly once, and no others
	'overlap', // two regions covering the same pixels
	'bounds', // a region wider or taller than the element holding it
	'loose', // text or pixels with no region above them
	'rows', // a region with zero rows carrying a sentence instead
	'fold', // a section opening, closing or following another off the fold
	'nav', // the rail not matching the declared page list, or the wrong current page
	'scroll', // interpolation on a chrome surface, absent from an editorial one, or a replaced scroller
	'rank', // a lower rank rendering larger than a higher one
	'fluid', // a computed size stepping off the clamp the scale declares
	'chrome', // a chrome string that is not a noun, a value or a command
	'prose', // an editorial element over the word ceiling
	'state', // a region rendering a state it does not declare, or none where it declares two
	'mesh', // a viewer showing a mesh the render job does not name
] as const

export type Check = (typeof CHECKS)[number]

export type Fault = {
	readonly check: Check
	readonly surface: Surface
	readonly width: number
	readonly detail: string
}

// --- String law ------------------------------------------------------------

const CEILING = 32
const COMMAND = 2
export const PROSE = 12

const SECOND = /\b(you|your|yours|we|our|ours|us)\b/i
const ROADMAP = /\b(yet|soon|coming|upcoming|planned|todo|wip)\b/i
/** A value states what is true now: a number, a date, a money amount, a pair. */
const VALUE = /[0-9·—–]/

const illegal = (text: string): string | undefined => {
	if (text.length > CEILING) return `${text.length} characters, over ${CEILING}`
	if (SECOND.test(text)) return 'second person'
	if (ROADMAP.test(text)) return 'roadmap state'
	const words = text.split(/\s+/).length
	if (words > COMMAND && !VALUE.test(text)) return `${words} words, neither value nor command`
	return undefined
}

// --- Geometry --------------------------------------------------------------

const overlapping = (a: SeenRegion, b: SeenRegion): boolean => {
	if (a.parent === b.name || b.parent === a.name) return false
	const x = Math.min(a.box.x + a.box.w, b.box.x + b.box.w) - Math.max(a.box.x, b.box.x)
	const y = Math.min(a.box.y + a.box.h, b.box.y + b.box.h) - Math.max(a.box.y, b.box.y)
	return x > 1 && y > 1
}

/** Sub-pixel layout rounding; anything above this is an escape, not a rounding. */
const SLACK = 1

const escaped = (region: SeenRegion): string | undefined => {
	const right = region.box.x + region.box.w - (region.within.x + region.within.w)
	const bottom = region.box.y + region.box.h - (region.within.y + region.within.h)
	if (right > SLACK) return `${right.toFixed(1)}px past its parent on x`
	if (bottom > SLACK) return `${bottom.toFixed(1)}px past its parent on y`
	return undefined
}

// --- Fluid -----------------------------------------------------------------

/** Two decimals, matching what `emit.ts` writes into the clamp. */
const fixed = (n: number): number => Math.round(n * 100) / 100

/** The size the emitted clamp resolves to at a width, in the browser's arithmetic. */
export const expected = (rank: Rank, width: number): number => {
	if (rank.min === rank.max) return rank.min
	const slope = (rank.max - rank.min) / (VIEWPORT.max - VIEWPORT.min)
	const vw = fixed(slope * 100) / 100
	const intercept = fixed(rank.min - slope * VIEWPORT.min)
	return Math.min(Math.max(rank.min, intercept + vw * width), rank.max)
}

/** Rasterised text rounds; a real discontinuity is whole pixels, not tenths. */
const DRIFT = 0.75

// --- The audit -------------------------------------------------------------

export type Expectation = {
	/** Digest of the mesh the render job names, when a product surface is shot. */
	readonly mesh?: string | undefined
}

const structure = (surface: Surface, seen: Seen): readonly string[] => {
	const declared = regionsOf(surface).map((region) => region.name)
	const counted = new Map<string, number>()
	for (const region of seen.regions) counted.set(region.name, (counted.get(region.name) ?? 0) + 1)

	const out: string[] = []
	for (const name of declared) {
		const times = counted.get(name) ?? 0
		if (times !== 1) out.push(`${name} appears ${times} times, declared once`)
	}
	for (const [name, times] of counted) {
		if (!declared.includes(name)) out.push(`${name} rendered ${times} times, never declared`)
	}
	return out
}

const hierarchy = (seen: Seen): readonly string[] => {
	const sizes = new Map<number, number[]>()
	for (const held of seen.ranks) {
		sizes.set(held.rank, [...(sizes.get(held.rank) ?? []), held.size])
	}

	const out: string[] = []
	const ranked = [...sizes.keys()].sort((a, b) => a - b)
	for (const high of ranked) {
		for (const low of ranked) {
			if (low <= high) continue
			const floor = Math.min(...(sizes.get(high) ?? []))
			const ceiling = Math.max(...(sizes.get(low) ?? []))
			if (ceiling > floor) {
				out.push(
					`${RANKS[low]?.name} at ${ceiling}px over ${RANKS[high]?.name} at ${floor}px`,
				)
			}
		}
	}
	return out
}

const fluid = (seen: Seen): readonly string[] =>
	seen.ranks.flatMap((held): string[] => {
		const rank = RANKS[held.rank]
		if (rank === undefined) return [`rank ${held.rank} is not on the scale`]
		const want = expected(rank, seen.width)
		return Math.abs(held.size - want) > DRIFT
			? [`${rank.name} computed ${held.size}px, clamp resolves ${want.toFixed(2)}px`]
			: []
	})

const voices = (seen: Seen): { readonly chrome: readonly string[]; readonly prose: readonly string[] } => {
	const chrome: string[] = []
	const prose: string[] = []

	for (const held of seen.strings) {
		if (!held.ranked) {
			chrome.push(`${held.region}: "${held.text}" carries no rank`)
			continue
		}
		if (voiceOf(held.region) === 'chrome') {
			const why = illegal(held.text)
			if (why !== undefined) chrome.push(`${held.region}: "${held.text}" — ${why}`)
			continue
		}
		if (held.words > PROSE) prose.push(`${held.region}: ${held.words} words, over ${PROSE}`)
	}

	return { chrome, prose }
}

/**
 * Section boundaries. Three ways one can leave the fold, and the first two are
 * checked against different sources on purpose: the attribute is what the
 * surface authored, the computed padding is what the browser resolved, so a
 * `fold` class that never applied is a fault rather than a flush section.
 *
 * The third is the space between sections. Sections abut, so the only vertical
 * space at a boundary is the fold each side declares; a margin between two of
 * them is an undeclared boundary even though both paddings are legal.
 */
const folds = (seen: Seen): readonly string[] => {
	const declared = space(FOLD)
	const out: string[] = []

	for (const section of seen.sections) {
		if (section.declared !== 0 && section.declared !== declared) {
			out.push(`${section.name} declares ${section.declared}px, the fold is ${declared}px`)
			continue
		}
		if (Math.abs(section.opens - section.declared) > SLACK) {
			out.push(`${section.name} opens at ${section.opens}px, declares ${section.declared}px`)
		}
		if (Math.abs(section.closes - section.declared) > SLACK) {
			out.push(`${section.name} closes at ${section.closes}px, declares ${section.declared}px`)
		}
	}

	const ordered = [...seen.sections].sort((a, b) => a.box.y - b.box.y)
	ordered.forEach((section, index) => {
		const above = ordered[index - 1]
		if (above === undefined) return
		const gap = section.box.y - (above.box.y + above.box.h)
		if (Math.abs(gap) > SLACK) {
			out.push(`${section.name} opens ${gap.toFixed(1)}px after ${above.name}, off every fold`)
		}
	})

	return out
}

/**
 * The rail. The served rows are read off the document on one side and the
 * declared list computed inside the gate on the other — a check routed through
 * the rail would agree with it however it was weakened (L8).
 *
 * The landing names no current page, because the mark links home and the
 * landing is not a row; every other surface carrying the rail names exactly
 * one, and it must be declared.
 */
const navigates = (surface: Surface, seen: Seen): readonly string[] => {
	if (surface === 'cart') return []
	const out: string[] = []
	if (seen.nav.pages.length !== NAV.length || seen.nav.pages.some((name, i) => name !== NAV[i])) {
		out.push(`rail serves ${seen.nav.pages.join(' ')}; the declaration is ${NAV.join(' ')}`)
	}
	if (seen.nav.current.length > 1) {
		out.push(`${seen.nav.current.join(' and ')} carry aria-current; the pathname names one`)
	}
	if (surface !== 'one' && seen.nav.current.length !== 1) {
		out.push(`${surface} marks ${seen.nav.current.length} rows current; the pathname names one`)
	}
	if (surface === 'one' && seen.nav.current.length !== 0) {
		out.push(`the landing marks ${seen.nav.current.join(' ')} current; the mark links home`)
	}
	for (const name of seen.nav.current) {
		if (!(NAV as readonly string[]).includes(name)) {
			out.push(`${name} is current but is not a declared page`)
		}
	}
	return out
}

/**
 * Scroll. Interpolation belongs to editorial surfaces and to no other, and the
 * document remains the scroller everywhere: an element that hides its own
 * overflow has taken the scrollbar and the keyboard with it, whatever it put in
 * their place.
 */
const TAKEN = new Set(['hidden', 'clip'])

const scrolls = (surface: Surface, seen: Seen): readonly string[] => {
	const out: string[] = []
	const wanted = editorial(surface)
	const { mode, html, body } = seen.scroll

	if (wanted && mode === null) out.push(`${surface} is editorial and interpolates nothing`)
	if (!wanted && mode !== null) out.push(`${surface} is chrome and interpolates scroll as ${mode}`)

	for (const [where, value] of [
		['html', html],
		['body', body],
	] as const) {
		if (TAKEN.has(value)) out.push(`${where} overflow is ${value}, so the document is not the scroller`)
	}

	return out
}

/**
 * Declared states. A region with more than one renders exactly one of them, and
 * a region with none renders no state — so a state cannot arrive on a surface
 * without being declared, and a declared state cannot go unrendered and read as
 * an empty region.
 */
const states = (surface: Surface, seen: Seen): readonly string[] => {
	const declared = new Map(regionsOf(surface).map((region) => [region.name, region.states]))
	const out: string[] = []

	for (const region of seen.regions) {
		const held = declared.get(region.name)
		if (held === undefined) {
			if (region.state !== null) out.push(`${region.name} renders state ${region.state}, declares none`)
			continue
		}
		if (region.state === null) {
			out.push(`${region.name} renders no state, declares ${held.join(' and ')}`)
			continue
		}
		if (!held.includes(region.state)) {
			out.push(`${region.name} renders state ${region.state}, declares ${held.join(' and ')}`)
			continue
		}

		// The state is resolved from disk, so it agrees with the mesh the region
		// carries: the digest is present exactly when the file is. A state chosen
		// rather than resolved disagrees with one of the two.
		if (region.state === 'mesh' && region.mesh === null) {
			out.push(`${region.name} renders the mesh state with no mesh behind it`)
		}
		if (region.state === 'placement' && region.mesh !== null) {
			out.push(`${region.name} renders the placement state over mesh ${region.mesh.slice(0, 12)}`)
		}
	}

	return out
}

const empty = (seen: Seen): readonly string[] =>
	seen.regions
		.filter((region) => region.rows === 0 && region.chars > 0)
		.map((region) => `${region.name} renders no rows and ${region.chars} characters`)

export const audit = (shots: readonly Shot[], want: Expectation = {}): readonly Fault[] => {
	const faults: Fault[] = []
	const widest = Math.max(...shots.map((shot) => shot.seen.width))

	for (const shot of shots) {
		const { surface, seen } = shot
		const at = (check: Check, detail: string) =>
			faults.push({ check, surface, width: seen.width, detail })

		// Region identity is a property of the surface, not of a width.
		if (seen.width === widest) for (const detail of structure(surface, seen)) at('region', detail)

		for (const region of seen.regions) {
			for (const other of seen.regions) {
				if (region === other) continue
				if (overlapping(region, other) && region.name < other.name) {
					at('overlap', `${region.name} and ${other.name} cover the same pixels`)
				}
			}
			const past = escaped(region)
			if (past !== undefined) at('bounds', `${region.name} ${past}`)
		}

		for (const held of seen.loose) at('loose', `"${held}" sits outside every region`)
		for (const detail of empty(seen)) at('rows', detail)
		for (const detail of folds(seen)) at('fold', detail)
		for (const detail of navigates(surface, seen)) at('nav', detail)
		for (const detail of scrolls(surface, seen)) at('scroll', detail)
		for (const detail of states(surface, seen)) at('state', detail)
		for (const detail of hierarchy(seen)) at('rank', detail)
		for (const detail of fluid(seen)) at('fluid', detail)

		const { chrome, prose } = voices(seen)
		for (const detail of chrome) at('chrome', detail)
		for (const detail of prose) at('prose', detail)

		if (want.mesh !== undefined) {
			for (const region of seen.regions) {
				if (region.mesh !== null && region.mesh !== want.mesh) {
					at('mesh', `${region.name} shows ${region.mesh}, the job names ${want.mesh}`)
				}
			}
		}
	}

	return faults
}
