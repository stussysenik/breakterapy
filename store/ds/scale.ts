// The typed scale. Every space, size, tone, radius and duration a surface can
// resolve originates here, and the utility vocabulary is emitted from it rather
// than authored beside it.
//
// Two axes, deliberately separate. Space sits on the 8px lattice — margin,
// padding, gap and control dimension are multiples of BASE. Type does not: a
// rank carries its own clamp range, so a size is chosen by hierarchy and
// resolved fluidly, never picked in pixels at a breakpoint.

export const BASE = 8

/** Space steps as multiples of BASE. The token name is the multiple. */
export const STEPS = [0, 1, 2, 3, 4, 6, 8, 12] as const
export type Step = (typeof STEPS)[number]

export const space = (step: Step): number => step * BASE

/** The width range surfaces resolve across. There is no breakpoint inside it. */
export const VIEWPORT = { min: 360, max: 1440 } as const

/**
 * The horizontal axis. One column count across the whole range, gutters drawn
 * from the lattice — a track narrows as the viewport does, and never jumps.
 */
export const COLUMNS = 12
export const GUTTER: Step = 2

/**
 * The vertical axis. One block step every section opens and closes on, so a
 * boundary is a declared value rather than the point a component happened to
 * stop. A full-bleed section declares itself flush and opens at zero, which is
 * the only other boundary the scale holds.
 */
export const FOLD: Step = 6

/** Aspect ratios a surface may declare. The frame ratio is the render's. */
export const RATIOS = [
	{ name: '45', w: 4, h: 5 },
	{ name: '11', w: 1, h: 1 },
	{ name: '169', w: 16, h: 9 },
] as const

export type RatioName = (typeof RATIOS)[number]['name']

/**
 * The two faces, as family names. Text is one variable file carrying both a
 * weight and a width axis, so a rank reaches its own cut without a second
 * download; numerals are monospaced, so a price that changes does not move the
 * column it sits in. See DOCS/DECISIONS.md D27.
 */
export const FACES = { text: 'Archivo', num: 'Plex' } as const

export type Rank = {
	readonly name: string
	/** Computed size at VIEWPORT.min, px. */
	readonly min: number
	/** Computed size at VIEWPORT.max, px. Equal to min means fixed. */
	readonly max: number
	/** `wght` axis, 100 to 900. */
	readonly wght: number
	/** `wdth` axis, 62 to 125. 100 is the normal cut. */
	readonly wdth: number
}

/**
 * Hierarchy, largest first. Index is rank: the monotonicity gate reads this
 * order and refuses a surface where a later rank renders larger than an
 * earlier one.
 *
 * A rank carries its cut, not only its size. The two faces separate along the
 * width axis rather than into two families: editorial ranks expand and gain
 * weight, chrome ranks narrow for density and gain weight back at the small
 * sizes where a normal cut goes thin. Monotonicity is asserted on size alone —
 * width and weight are free to move against it, and at `micro` they do.
 *
 * The three chrome ranks are fixed at the densities the working agreement
 * names. The three editorial ranks are fluid, and their numbers are proposed.
 * See DOCS/DECISIONS.md D21.
 */
export const RANKS = [
	{ name: 'display', min: 40, max: 96, wght: 700, wdth: 112 },
	{ name: 'title', min: 28, max: 48, wght: 600, wdth: 106 },
	{ name: 'sub', min: 18, max: 24, wght: 450, wdth: 100 },
	{ name: 'label', min: 14, max: 14, wght: 500, wdth: 100 },
	{ name: 'meta', min: 12, max: 12, wght: 450, wdth: 96 },
	{ name: 'micro', min: 11, max: 11, wght: 550, wdth: 94 },
] as const satisfies readonly Rank[]

export type RankName = (typeof RANKS)[number]['name']

/**
 * Achromatic surfaces. Lightness only — chroma and hue are zero by
 * construction, so a tone cannot acquire a colour cast the way a hex triplet
 * silently can. Proposed alongside the editorial ranks under D21.
 */
export type Tone = {
	readonly name: string
	/** OKLCH lightness, 0 to 1. */
	readonly l: number
}

export const TONES = [
	{ name: 'bg', l: 0.98 },
	{ name: 'panel', l: 0.95 },
	{ name: 'line', l: 0.88 },
	{ name: 'dim', l: 0.50 },
	{ name: 'fg', l: 0.08 },
] as const satisfies readonly Tone[]

export type ToneName = (typeof TONES)[number]['name']

export const RADII = [2, 4, 6] as const
export type Radius = (typeof RADII)[number]

/** One hairline, one weight. A second border width is a second lattice. */
export const HAIRLINE = 1

export const DURATIONS = [
	{ name: 'fast', ms: 120 },
	{ name: 'slow', ms: 200 },
] as const

export type DurationName = (typeof DURATIONS)[number]['name']

/** `oklch(L 0 0)` — the achromatic form, written from lightness alone. */
export const tone = (t: Tone): string => `oklch(${t.l} 0 0)`

/**
 * A rank as one CSS length. A fixed rank is its pixel size; a fluid rank is the
 * line through (VIEWPORT.min, rank.min) and (VIEWPORT.max, rank.max), clamped
 * at both ends — continuous across the whole range by construction.
 */
/**
 * A rank's cut, as one `font-variation-settings` value. The axes travel with
 * the size rather than beside it, so a surface that reaches a rank cannot get
 * the size without the weight and width that were chosen for it.
 */
export const axes = (rank: Rank): string => `"wght" ${rank.wght}, "wdth" ${rank.wdth}`

export const size = (rank: Rank): string => {
	if (rank.min === rank.max) return `${rank.min}px`
	const slope = (rank.max - rank.min) / (VIEWPORT.max - VIEWPORT.min)
	const intercept = rank.min - slope * VIEWPORT.min
	return `clamp(${rank.min}px, ${round(intercept)}px + ${round(slope * 100)}vw, ${rank.max}px)`
}

/** Two decimals, without a trailing zero. Emission is bytes, so it is fixed. */
const round = (n: number): string => String(Math.round(n * 100) / 100)
