// Compile-time half of the gate. Nothing here runs; `tsc --noEmit` is the
// assertion. Each @ts-expect-error fails the build if the error it expects
// stops occurring, so a loosened type breaks the gate rather than the storefront.
import type { Drop, DropShape } from '../schema/drop.ts'
import type { Garment } from '../schema/garment.ts'
import type { RenderJob, Roots } from '../render/job.ts'
import { canon, hash } from '../schema/canon.ts'
import { garmentOf } from '../schema/parse.ts'
import { resolveJob } from '../render/job.ts'

const shape = {
	id: 'aw26-catharsis',
	activity: 'breaking',
	garment: 'boxytee',
	art: { src: 'art/catharsis.svg', master: 'art/catharsis-master.avif', place: { x: 10, y: 20, w: 240, h: 300 } },
	colourways: ['bone', 'ink'],
	sizes: ['s', 'm', 'l', 'xl'],
	price: { amount: 8900, currency: 'eur' },
	window: { opens: '2026-09-15', closes: '2026-09-29' },
	make: {
		maker: 'fixture',
		leadDays: 30,
		unitCost: 2600,
		marginFloor: 2.5,
		shipBy: '2026-11-15',
		moq: 40,
	},
	story: 'The floor is where the day gets processed.',
} satisfies DropShape

// A shape that never passed the parse boundary carries no brand. Every
// exported projection is listed here; adding one without a line is the drift
// this file exists to catch.
// @ts-expect-error canon accepts only a parsed Drop
canon(shape)
// @ts-expect-error hash accepts only a parsed Drop
hash(shape)
// @ts-expect-error garmentOf accepts only a parsed Drop
garmentOf(shape, { garments: 'garments' })

declare const garment: Garment
declare const roots: Roots
// @ts-expect-error resolveJob accepts only a parsed Drop and a pattern garment
resolveJob(shape, garment, roots)

// @ts-expect-error an object literal cannot be asserted into the brand
const _forged: Drop = { ...shape }

// A garment's two discriminants each hide the fields of the other variant. These
// are the compile-time half of "a blank has no pattern": the tech pack cannot
// state a pattern path for a garment nobody cuts without narrowing first.
// @ts-expect-error pattern is a field of the pattern variant alone
const _strayPattern = garment.pattern
// @ts-expect-error blank is a field of the blank variant alone
const _strayBlank = garment.blank
// @ts-expect-error mesh is a field of the pattern variant alone
const _strayMesh = garment.mesh
// @ts-expect-error a fit row carries only the measurements its silhouette declares
const _straySleeve = garment.fit.rows[0]?.sleeve

// @ts-expect-error a field outside its closed set
const _badSize = { ...shape, sizes: ['s', 'xxxl'] } satisfies DropShape

// @ts-expect-error a key the closed type does not declare
const _extra = { ...shape, hype: true } satisfies DropShape

const { story: _dropped, ...withoutStory } = shape
// @ts-expect-error a required field removed
const _short = withoutStory satisfies DropShape

// --- structural assertions -------------------------------------------------

type IsAny<T> = 0 extends 1 & T ? true : false

type AnyKeys<T> = T extends readonly unknown[]
	? AnyKeys<T[number]>
	: T extends object
		? { [K in keyof T]-?: IsAny<T[K]> extends true ? K : AnyKeys<T[K]> }[keyof T]
		: never

type OptionalKeys<T> = T extends readonly unknown[]
	? OptionalKeys<T[number]>
	: T extends object
		? {
				[K in keyof T]-?: object extends Pick<T, K> ? K : OptionalKeys<T[K]>
			}[keyof T]
		: never

// Every key a type declares, at any depth. Tuples contribute none, which is
// why the job carries rectangles and vectors positionally.
type DeepKeys<T> = T extends readonly unknown[]
	? DeepKeys<T[number]>
	: T extends object
		? { [K in keyof T]-?: K | DeepKeys<T[K]> }[keyof T]
		: never

// Both resolve to never, or these assignments fail.
const _noAny: AnyKeys<DropShape> extends never ? true : never = true
const _noOptional: OptionalKeys<DropShape> extends never ? true : never = true

// The job may resolve a drop field but may not keep its name. Renaming a job
// field onto a drop field breaks the build rather than the boundary.
const _noVocabulary: Extract<DeepKeys<RenderJob>, keyof DropShape> extends never ? true : never =
	true

// Positive controls. Without these the assertions above pass vacuously if a
// helper is broken into always returning never. The `any` is the specimen.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const _anyIsDetected: AnyKeys<{ a: any }> extends never ? never : true = true
const _optionalIsDetected: OptionalKeys<{ a?: string }> extends never ? never : true = true
const _vocabularyIsDetected: Extract<
	DeepKeys<{ frames: readonly { price: number }[] }>,
	keyof DropShape
> extends never
	? never
	: true = true

export type { AnyKeys, OptionalKeys, DeepKeys }
export {
	shape,
	_forged,
	_strayPattern,
	_strayBlank,
	_straySleeve,
	_badSize,
	_extra,
	_short,
	_noAny,
	_noOptional,
	_noVocabulary,
	_anyIsDetected,
	_optionalIsDetected,
	_vocabularyIsDetected,
}
