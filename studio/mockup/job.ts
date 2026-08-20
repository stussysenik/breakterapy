// A composite job is what compose.ts consumes and what the run hash is over.
// It is flat and fully resolved — absolute paths, a pixel rectangle, a fixed
// resolution, a named output — so nothing downstream chooses a value.
//
// The artwork field is `img`, not `art`: `art` is a drop key, and a job
// carries no drop vocabulary. The boundary test asserts the key sets are
// disjoint, so the field is named for the assertion to hold.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import sharp from 'sharp'

import type { Drop } from '../schema/drop.ts'
import type { Garment } from '../schema/garment.ts'
import { canonical, digest } from '../schema/canon.ts'
import { type Parsed, accept, refuse } from '../schema/refusal.ts'
import { RES, type Roots } from '../render/job.ts'

export type CompositeJob = {
	/** Absolute plate photograph path. */
	readonly plate: string
	/** Absolute artwork path. Not `art` — see the header. */
	readonly img: string
	/** Destination rectangle in plate pixels: x, y, w, h. A tuple, so a rectangle has no keys. */
	readonly dest: readonly [number, number, number, number]
	/** Output pixels: width, height. */
	readonly res: readonly [number, number]
	/** Absolute output path. */
	readonly out: string
}

const bounds = (
	path: string,
	plate: Extract<Garment, { make: 'blank' }>['plates'][number],
	width: number,
	height: number,
): Parsed<readonly CompositeJob[]> =>
	refuse([
		{
			path: 'garment',
			rule: 'conflict',
			detail:
				`plate ${plate.file} for ${plate.colourway} ${plate.view} locates ` +
				`[${plate.area.x}, ${plate.area.y}, ${plate.area.w}, ${plate.area.h}] ` +
				`but the plate is ${width}×${height} pixels`,
		},
	])

/**
 * A parsed drop and its resolved blank into the flat jobs sharp consumes.
 * Each plate becomes one output: the artwork scaled from millimetres on the
 * printable area onto the plate's pixel rectangle, then composed onto the
 * plate photograph. Refusals come from the plate files themselves — a plate
 * whose declared rectangle lies outside its own pixels cannot carry the print.
 */
export const resolveComposite = async (
	drop: Drop,
	blank: Extract<Garment, { make: 'blank' }>,
	roots: Roots,
): Promise<Parsed<readonly CompositeJob[]>> => {
	const jobs: CompositeJob[] = []

	for (const plate of blank.plates) {
		const path = resolve(plate.file)

		let width: number | undefined
		let height: number | undefined
		try {
			const meta = await sharp(path).metadata()
			width = meta.width
			height = meta.height
		} catch {
			return refuse([
				{
					path: 'garment',
					rule: 'conflict',
					detail: `plate ${plate.file} for ${plate.colourway} ${plate.view} is not a readable image`,
				},
			])
		}
		if (width === undefined || height === undefined) {
			return refuse([
				{
					path: 'garment',
					rule: 'conflict',
					detail: `plate ${plate.file} for ${plate.colourway} ${plate.view} reports no pixel dimensions`,
				},
			])
		}
		if (plate.area.x + plate.area.w > width || plate.area.y + plate.area.h > height) {
			return bounds(path, plate, width, height)
		}

		jobs.push({
			plate: path,
			img: resolve(roots.root, drop.art.src),
			dest: [
				plate.area.x + Math.round((drop.art.place.x / blank.printable.w) * plate.area.w),
				plate.area.y + Math.round((drop.art.place.y / blank.printable.h) * plate.area.h),
				Math.round((drop.art.place.w / blank.printable.w) * plate.area.w),
				Math.round((drop.art.place.h / blank.printable.h) * plate.area.h),
			],
			res: RES,
			out: resolve(roots.out, drop.id, `${plate.colourway}-${plate.view}.avif`),
		})
	}

	return accept(jobs)
}

/** Byte-stable job serialization. The goldens are over the outputs, not these bytes. */
export const canonComposite = (jobs: readonly CompositeJob[]): string => canonical(jobs)

/** The job's own digest. A job hash cannot witness the outputs. */
export const hashComposite = (jobs: readonly CompositeJob[]): string => digest(canonComposite(jobs))

/**
 * The run hash: a digest over output bytes in path order. The hash derives
 * from the outputs alone, never from the job — a hash of the input cannot
 * witness the output.
 */
export const runHash = (outputs: readonly string[]): string => {
	const hash = createHash('sha256')
	for (const path of [...outputs].sort()) hash.update(readFileSync(path))
	return hash.digest('hex')
}
