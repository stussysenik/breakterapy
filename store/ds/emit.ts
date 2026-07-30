// The utility vocabulary is emitted, never authored. A rule exists because a
// token exists, so the set is closed by construction rather than by discipline:
// there is no place to write a utility that resolves to a value the scale does
// not hold.
//
// Two layers, on purpose. TOKENS are the custom properties a stylesheet may
// reference by name; RULES are the utilities, and every one of them resolves
// through a token rather than restating its value. A surface therefore reaches
// the same number by either path.
//
// Two kinds of rule, and only two. A value rule exists because a token exists,
// so it cannot resolve to a number the scale does not hold. A structural rule
// carries no value at all — it is a keyword, a fraction of a declared column
// count, or a ratio — so there is nothing in it for the lattice to govern.
import {
	COLUMNS,
	DURATIONS,
	FACES,
	FOLD,
	GUTTER,
	HAIRLINE,
	RADII,
	RANKS,
	RATIOS,
	STEPS,
	TONES,
	axes,
	size,
	space,
	tone,
} from './scale.ts'

export type Decls = Readonly<Record<string, string>>

/** Custom property name to value, in emission order. */
export const tokens = (): readonly (readonly [string, string])[] => [
	...STEPS.map((step) => [`--s-${step}`, `${space(step)}px`] as const),
	// The fold by role, resolving through the step it is. One number, two names:
	// a section reaches its boundary without knowing which step carries it.
	['--fold', `var(--s-${FOLD})`] as const,
	['--face', FACES.text] as const,
	['--mono', FACES.num] as const,
	...RANKS.map((rank) => [`--t-${rank.name}`, size(rank)] as const),
	...RANKS.map((rank) => [`--a-${rank.name}`, axes(rank)] as const),
	...TONES.map((t) => [`--c-${t.name}`, tone(t)] as const),
	...RADII.map((r) => [`--r-${r}`, `${r}px`] as const),
	['--hair', `${HAIRLINE}px`] as const,
	...DURATIONS.map((d) => [`--d-${d.name}`, `${d.ms}ms`] as const),
]

/** Utility name to declarations, in emission order. */
export const rules = (): readonly (readonly [string, Decls])[] => [
	...STEPS.flatMap((step) => {
		const v = `var(--s-${step})`
		return [
			[`p-${step}`, { padding: v }],
			[`px-${step}`, { 'padding-inline': v }],
			[`py-${step}`, { 'padding-block': v }],
			[`m-${step}`, { margin: v }],
			[`mx-${step}`, { 'margin-inline': v }],
			[`my-${step}`, { 'margin-block': v }],
			[`g-${step}`, { gap: v }],
			[`h-${step}`, { 'block-size': v }],
			[`w-${step}`, { 'inline-size': v }],
		] as const
	}),
	['fold', { 'padding-block': 'var(--fold)' }] as const,
	...RANKS.map(
		(rank) =>
			[
				`t-${rank.name}`,
				{
					'font-size': `var(--t-${rank.name})`,
					'font-variation-settings': `var(--a-${rank.name})`,
				},
			] as const,
	),
	...TONES.map((t) => [`bg-${t.name}`, { 'background-color': `var(--c-${t.name})` }] as const),
	...TONES.map((t) => [`c-${t.name}`, { color: `var(--c-${t.name})` }] as const),
	...RADII.map((r) => [`r-${r}`, { 'border-radius': `var(--r-${r})` }] as const),
	['bd', { border: 'var(--hair) solid var(--c-line)' }] as const,
	['bd-b', { 'border-block-end': 'var(--hair) solid var(--c-line)' }] as const,
	['bd-t', { 'border-block-start': 'var(--hair) solid var(--c-line)' }] as const,
	...DURATIONS.map((d) => [`d-${d.name}`, { 'transition-duration': `var(--d-${d.name})` }] as const),
	...structure(),
]

/**
 * The structural half. Keywords, a fraction of the declared column count, and
 * the declared ratios — no length among them, so a surface cannot reach a
 * dimension through this half of the vocabulary.
 */
const structure = (): readonly (readonly [string, Decls])[] => [
	['row', { display: 'flex', 'flex-direction': 'row', 'align-items': 'center' }],
	['col', { display: 'flex', 'flex-direction': 'column' }],
	['start', { 'align-items': 'flex-start' }],
	['wrap', { 'flex-wrap': 'wrap' }],
	['between', { 'justify-content': 'space-between' }],
	['grow', { flex: '1 1 0%' }],
	['push', { 'margin-inline-start': 'auto' }],
	['fill', { 'inline-size': '100%' }],
	['tall', { 'block-size': '100%' }],
	['h-screen', { 'block-size': '100dvh' }],
	['clip', { overflow: 'hidden' }],
	['still', { 'object-fit': 'contain' }],
	['num', { 'font-family': 'var(--mono)', 'font-variant-numeric': 'tabular-nums' }],
	['up', { 'text-transform': 'uppercase' }],
	[
		'grid',
		{
			display: 'grid',
			'grid-template-columns': `repeat(${COLUMNS}, minmax(0, 1fr))`,
			gap: `var(--s-${GUTTER})`,
		},
	],
	...Array.from({ length: COLUMNS }, (_, i) => [`sp-${i + 1}`, { 'grid-column': `span ${i + 1}` }] as const),
	...RATIOS.map((r) => [`ar-${r.name}`, { 'aspect-ratio': `${r.w} / ${r.h}` }] as const),
]

/**
 * The `@font-face` declarations, written from the same names the tokens carry.
 * A family name cannot be reached through `var()` inside `@font-face`, so the
 * block is generated rather than authored — otherwise the name would be stated
 * once in the scale and again in a stylesheet, and the two would drift.
 *
 * Both files are served by a route rather than from `public/`, because a face
 * is a declared input resolved from disk: absent, the route is a 404 and the
 * surface falls back to the browser's default rather than to a substitute.
 */
export const faces = (): string =>
	[
		face(FACES.text, 'text', ['font-weight: 100 900', 'font-stretch: 62% 125%']),
		face(FACES.num, 'num', ['font-weight: 500']),
	].join('\n')

const face = (family: string, cut: string, extra: readonly string[]): string =>
	[
		'@font-face {',
		`\tfont-family: ${family};`,
		`\tsrc: url('/api/face/${cut}') format('woff2');`,
		...extra.map((line) => `\t${line};`),
		'\tfont-display: swap;',
		'}',
	].join('\n')

const quoted = (key: string): string => (/^[a-z][a-z0-9]*$/.test(key) ? key : `'${key}'`)

const decls = (d: Decls): string =>
	Object.entries(d)
		.map(([property, value]) => `${quoted(property)}: '${value}'`)
		.join(', ')

/**
 * The committed module, as bytes. Same scale, same string — the drift check is
 * a comparison rather than a parse.
 */
export const emit = (): string =>
	[
		'// Generated from store/ds/scale.ts by store/ds/emit.ts. Never authored.',
		'// store/lint.sh re-emits and refuses any difference.',
		'',
		'export const TOKENS = {',
		...tokens().map(([name, value]) => `\t'${name}': '${value}',`),
		'} as const',
		'',
		'export const RULES = {',
		...rules().map(([name, d]) => `\t'${name}': { ${decls(d)} },`),
		'} as const',
		'',
		'export type Token = keyof typeof TOKENS',
		'export type Utility = keyof typeof RULES',
		'',
	].join('\n')
