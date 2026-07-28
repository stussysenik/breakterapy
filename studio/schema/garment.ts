// A garment is authored rarely, in CLO3D, and lands as three artifacts under a
// fixed directory name. The spec file carries only what CLO cannot imply; the
// mesh and pattern paths are derived from the layout, never re-typed.
import { z } from 'zod'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

import { SIZES, COLOURWAYS } from './enums.ts'
import { type Parsed, type Refusal, accept, refuse } from './refusal.ts'

const MESH = 'model.glb'
const PATTERN = 'pattern.dxf'
const SPEC = 'spec.json'

const mm = z.int().positive()

export const GarmentSpec = z.strictObject({
	printable: z.strictObject({ w: mm, h: mm }),
	run: z.array(z.enum(SIZES)).min(1),
	materials: z.array(z.enum(COLOURWAYS)).min(1),
})

export type Garment = z.infer<typeof GarmentSpec> & {
	readonly id: string
	readonly mesh: string
	readonly pattern: string
}

/** Resolve `<root>/<id>/` into a Garment, or refuse naming the absent artifact. */
export const resolveGarment = (root: string, id: string): Parsed<Garment> => {
	const dir = join(root, id)
	const at = (f: string) => join(dir, f)

	const absent = [MESH, PATTERN, SPEC].filter((f) => !existsSync(at(f)))
	if (absent.length > 0) {
		return refuse([
			{
				path: 'garment',
				rule: 'incomplete',
				detail: `garments/${id}/ is missing ${absent.join(', ')}`,
			},
		])
	}

	const parsed = GarmentSpec.safeParse(JSON.parse(readFileSync(at(SPEC), 'utf8')))
	if (!parsed.success) {
		const refusals: readonly Refusal[] = [
			{
				path: 'garment',
				rule: 'incomplete',
				detail: `garments/${id}/${SPEC} is not a garment spec`,
			},
		]
		return refuse(refusals)
	}

	return accept({ ...parsed.data, id, mesh: at(MESH), pattern: at(PATTERN) })
}
