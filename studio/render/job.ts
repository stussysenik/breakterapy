// A render job is what crosses into Blender. It is flat because the other side
// speaks a language this repo forbids: every value is already resolved, so the
// entry script chooses nothing and a rectangle needs no interpretation.
//
// Rectangles and vectors are tuples rather than objects on purpose. A key named
// `x` or `w` would be drop vocabulary travelling under a new roof, and the gate
// reads keys.
import { resolve } from 'node:path'

import type { Colourway } from '../schema/enums.ts'
import type { Drop } from '../schema/drop.ts'
import type { Garment } from '../schema/garment.ts'
import { canonical, digest } from '../schema/canon.ts'

export type Vec = readonly [number, number, number]

export type Camera = {
	readonly name: string
	/** World position, metres. */
	readonly loc: Vec
	/** Point the lens is aimed at, metres. */
	readonly aim: Vec
	/** Focal length, millimetres. */
	readonly lens: number
}

export type Material = {
	readonly name: string
	/** Linear sRGB base colour. */
	readonly base: Vec
	readonly rough: number
}

export type Frame = {
	readonly name: string
	/** Absolute output path for this frame alone. */
	readonly out: string
	readonly camera: Camera
	readonly material: Material
}

export type RenderJob = {
	readonly mesh: string
	readonly texture: string
	/**
	 * Decal rectangle in UV space: u, v, du, dv. The drop places artwork in
	 * millimetres; the division happens here because the entry script may not
	 * compute, and the printable area is a garment value it never sees.
	 */
	readonly decal: readonly [number, number, number, number]
	/** Output pixels: width, height. */
	readonly res: readonly [number, number]
	readonly samples: number
	readonly seed: number
	readonly frames: readonly Frame[]
}

export type Roots = {
	/** Directory the drop's own paths are written relative to. */
	readonly root: string
	/** Directory frames are written under. Build output; never authored. */
	readonly out: string
}

// --- House constants -------------------------------------------------------
// Neither the camera set nor the material table is a field of the drop, and
// both are identical across drops. They are declared here, once, and are a
// creative surface: changing a number here changes every product image.

/** Portrait 4:5, the ratio a product image is composed for. */
export const RES = [2048, 2560] as const

const SAMPLES = 256
const SEED = 0

export const CAMERAS = [
	{ name: 'front', loc: [0, -2.2, 1.1], aim: [0, 0, 1.0], lens: 85 },
	{ name: 'back', loc: [0, 2.2, 1.1], aim: [0, 0, 1.0], lens: 85 },
] as const satisfies readonly Camera[]

export const MATERIALS: Readonly<Record<Colourway, Material>> = {
	bone: { name: 'bone', base: [0.82, 0.79, 0.73], rough: 0.72 },
	ink: { name: 'ink', base: [0.05, 0.05, 0.06], rough: 0.64 },
}

// ---------------------------------------------------------------------------

/**
 * A parsed drop and its garment into the flat job Blender consumes. Total: a
 * Drop already cleared the parse boundary, and the garment already resolved,
 * so there is nothing left here that can be refused.
 *
 * Assumes the CLO export maps the printable area onto the whole UV square.
 * Unverified until a real mesh lands; a mismatch shifts the decal, and the
 * golden frames are what would catch it.
 */
export const resolveJob = (drop: Drop, garment: Extract<Garment, { make: 'pattern' }>, roots: Roots): RenderJob => ({	mesh: resolve(garment.mesh),
	texture: resolve(roots.root, drop.art.src),
	decal: [
		drop.art.place.x / garment.printable.w,
		drop.art.place.y / garment.printable.h,
		drop.art.place.w / garment.printable.w,
		drop.art.place.h / garment.printable.h,
	],
	res: RES,
	samples: SAMPLES,
	seed: SEED,
	frames: drop.colourways.flatMap((colourway) =>
		CAMERAS.map((camera) => ({
			name: `${colourway}-${camera.name}`,
			out: resolve(roots.out, drop.id, `${colourway}-${camera.name}.png`),
			camera,
			material: MATERIALS[colourway],
		})),
	),
})

/** Byte-stable job serialization. These are the bytes Blender reads. */
export const canonJob = (job: RenderJob): string => canonical(job)

/** The cache key: equal job bytes must produce equal frames. */
export const hashJob = (job: RenderJob): string => digest(canonJob(job))

/**
 * The render route's own precondition, stated where the job is defined: a
 * render job exists only for a pattern garment, and a blank that reaches the
 * render side is a forced route — the refusal names the route, never the mesh
 * it would have needed. The route gate scans `cmd` and `mockup` for such a
 * read, so this check lives here, beside the type it guards.
 */
export const RENDER_ROUTE_REFUSAL = 'route render on a blank names no frames' as const

export const renderJobOrRefuse = (
	drop: Drop,
	garment: Garment,
	roots: Roots,
): { readonly ok: true; readonly job: RenderJob } | { readonly ok: false; readonly reason: typeof RENDER_ROUTE_REFUSAL } =>
	garment.make === 'pattern'
		? { ok: true, job: resolveJob(drop, garment, roots) }
		: { ok: false, reason: RENDER_ROUTE_REFUSAL }
