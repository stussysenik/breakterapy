// A garment is authored rarely and lands as a fixed set of artifacts under a
// fixed directory name. The spec file carries only what the export cannot imply;
// the mesh, pattern and plate paths are derived from the layout, never re-typed.
//
// Two things about a garment vary independently, so the type carries two
// discriminants rather than one enum of their product:
//
//   make       how it is obtained — bought as a blank, or cut from a pattern
//   silhouette which measurements its fit rows carry
//
// `make` decides which artifacts the directory owes. A blank has no pattern to
// export, so `pattern` is a field of the pattern variant alone: a projection
// that reads it without narrowing fails to typecheck rather than reading
// `undefined` into a file a maker receives.
import { z } from 'zod'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

import { SIZES, COLOURWAYS, VIEWS } from './enums.ts'
import { type Parsed, type Refusal, type Rule, accept, refuse } from './refusal.ts'

const MESH = 'model.glb'
const PATTERN = 'pattern.dxf'
const SPEC = 'spec.json'

const mm = z.int().positive()
const px = z.int().nonnegative()
const size = z.enum(SIZES)

/**
 * Flat measurements per size, millimetres. Declared on the garment because they
 * are a property of the pattern, not of a release — the product surface presents
 * fit against these, and a size with no row cannot be presented at all.
 *
 * The row is closed for its silhouette, so a bottom carrying a sleeve is refused
 * at the boundary rather than carried to a surface that would not render it.
 */
const Fit = z.discriminatedUnion('silhouette', [
	z.strictObject({
		silhouette: z.literal('top'),
		rows: z.array(z.strictObject({ size, chest: mm, length: mm, sleeve: mm })).min(1),
	}),
	z.strictObject({
		silhouette: z.literal('bottom'),
		rows: z.array(z.strictObject({ size, waist: mm, inseam: mm, rise: mm })).min(1),
	}),
])

/** True of a garment whatever it is made from. Spread into both variants. */
const common = {
	printable: z.strictObject({ w: mm, h: mm }),
	run: z.array(size).min(1),
	materials: z.array(z.enum(COLOURWAYS)).min(1),
	fit: Fit,
}

export const GarmentSpec = z.discriminatedUnion('make', [
	z.strictObject({
		...common,
		make: z.literal('blank'),
		/** What the maker buys. Named here because the tech pack states it in place of a pattern. */
		blank: z.strictObject({ supplier: z.string().min(1), sku: z.string().min(1) }),
		/** Photographs per colourway per view, with the printable area located in pixels. */
		plates: z
			.array(
				z.strictObject({
					colourway: z.enum(COLOURWAYS),
					view: z.enum(VIEWS),
					file: z.string().min(1),
					area: z.strictObject({ x: px, y: px, w: px, h: px }),
				}),
			)
			.min(1),
	}),
	z.strictObject({ ...common, make: z.literal('pattern') }),
])

export type GarmentSpec = z.infer<typeof GarmentSpec>

/** The fit block, discriminated. `Fit['rows'][number]` is only reachable narrowed. */
export type Fit = GarmentSpec['fit']

/** Derived from the layout for every garment, whatever it is made from. */
type Artifacts = { readonly id: string }

export type Garment =
	| (Extract<GarmentSpec, { make: 'blank' }> & Artifacts)
	| (Extract<GarmentSpec, { make: 'pattern' }> & Artifacts & { readonly mesh: string; readonly pattern: string })

const stopped = (rule: Rule, detail: string): Parsed<Garment> => {
	const refusals: readonly Refusal[] = [{ path: 'garment', rule, detail }]
	return refuse(refusals)
}

/**
 * Resolve `<root>/<id>/` into a Garment, or refuse naming the artifact that
 * stopped it.
 *
 * The spec is read before the artifact set is checked, because which artifacts a
 * directory owes depends on the making method the spec declares. Checking the
 * set first is what made a blank unrepresentable.
 */
export const resolveGarment = (root: string, id: string): Parsed<Garment> => {
	const dir = join(root, id)
	const at = (f: string) => join(dir, f)
	const has = (f: string) => existsSync(at(f))

	const absent = [SPEC].filter((f) => !has(f))
	if (absent.length > 0) {
		return stopped('incomplete', `garments/${id}/ is missing ${absent.join(', ')}`)
	}

	let raw: unknown
	try {
		raw = JSON.parse(readFileSync(at(SPEC), 'utf8'))
	} catch {
		return stopped('incomplete', `garments/${id}/${SPEC} is not readable json`)
	}

	const parsed = GarmentSpec.safeParse(raw)
	if (!parsed.success) {
		return stopped('incomplete', `garments/${id}/${SPEC} is not a garment spec`)
	}
	const spec = parsed.data

	if (spec.make === 'pattern') {
		if (!has(MESH)) {
			return stopped('incomplete', `garments/${id}/ is missing ${MESH}`)
		}
		if (!has(PATTERN)) {
			return stopped('incomplete', `garments/${id}/ is missing ${PATTERN}`)
		}
		return accept({ ...spec, id, mesh: at(MESH), pattern: at(PATTERN) })
	}

	// A blank that grew a pattern export is act two arriving without the field
	// being flipped. Left unrefused, the tech pack keeps telling the maker to buy.
	if (has(PATTERN)) {
		return stopped(
			'conflict',
			`garments/${id}/ declares make blank and carries ${PATTERN}; a blank is obtained, not cut`,
		)
	}

	const covered = new Set(spec.plates.map((p) => `${p.colourway}-${p.view}`))
	for (const colourway of spec.materials) {
		for (const view of VIEWS) {
			if (!covered.has(`${colourway}-${view}`)) {
				return stopped(
					'incomplete',
					`garments/${id}/ is missing plate for ${colourway} ${view} — ` +
					`declared plates: ${spec.plates.map((p) => `${p.colourway} ${p.view}`).join(', ')}`,
				)
			}
		}
	}

	for (const plate of spec.plates) {
		if (!existsSync(at(plate.file))) {
			return stopped(
				'incomplete',
				`garments/${id}/ is missing plate ${plate.file} for ${plate.colourway} ${plate.view}`,
			)
		}
	}

	// Plates resolve to absolute paths here, as the mesh and pattern do: the
	// composite job reads a resolved value, never a layout guess, and no surface
	// re-derives the garment directory.
	return accept({ ...spec, id, plates: spec.plates.map((p) => ({ ...p, file: at(p.file) })) })
}
