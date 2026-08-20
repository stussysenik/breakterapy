// The only door. Unknown input becomes a Drop or a list of refusals, and the
// brand is applied nowhere else — so no projection can be reached by input that
// did not pass through here.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { $ZodIssue } from 'zod/v4/core'

import { avifSize } from './avif.ts'
import { DropShape, type Drop, type DropShape as Shape } from './drop.ts'
import { DPI_FLOOR } from './enums.ts'
import { resolveGarment, type Garment } from './garment.ts'
import { crossFieldRefusals } from './refuse.ts'
import { type Parsed, type Refusal, type Rule, accept, refuse, pathOf } from './refusal.ts'

export type ParseOptions = {
	/** Directory holding one subdirectory per garment. */
	readonly garments: string
	/** Repository root: a drop's paths are written relative to it. */
	readonly root: string
}

const valueAt = (input: unknown, path: readonly PropertyKey[]): unknown =>
	path.reduce<unknown>(
		(current, segment) =>
			current !== null && typeof current === 'object'
				? (current as Record<PropertyKey, unknown>)[segment]
				: undefined,
		input,
	)

/** An absent field and a wrong-typed field share one zod code; the input tells them apart. */
const ruleOf = (issue: $ZodIssue, input: unknown): Rule => {
	switch (issue.code) {
		case 'invalid_value':
			return 'enum'
		case 'invalid_format':
			return 'format'
		case 'too_small':
		case 'too_big':
			return 'range'
		case 'invalid_type':
			if (valueAt(input, issue.path) === undefined) return 'missing'
			return issue.expected === 'int' ? 'int' : 'type'
		default:
			return 'type'
	}
}

const shapeRefusals = (issues: readonly $ZodIssue[], input: unknown): readonly Refusal[] =>
	issues.flatMap((issue): Refusal[] => {
		if (issue.code === 'unrecognized_keys') {
			return issue.keys.map((key) => ({
				path: pathOf([...issue.path, key]),
				rule: 'unknown' as const,
				detail: `${key} is not a field of Drop`,
			}))
		}
		return [{ path: pathOf(issue.path), rule: ruleOf(issue, input), detail: issue.message }]
	})

/** Unknown input to a Drop, or to the refusals that stopped it. */
export const parseDrop = (input: unknown, options: ParseOptions): Parsed<Drop> => {
	const shape = DropShape.safeParse(input)
	if (!shape.success) return refuse(shapeRefusals(shape.error.issues, input))

	const garment = resolveGarment(options.garments, shape.data.garment)
	if (!garment.ok) return refuse(garment.refusals)

	const crossField = crossFieldRefusals(shape.data, garment.value)
	if (crossField.length > 0) return refuse(crossField)

	const print = masterRefusals(shape.data, options.root)
	if (print.length > 0) return refuse(print)

	return accept(shape.data as Drop)
}

/**
 * The print master is not a field to be trusted but a file to be measured. A
 * master that names the screen encode is the same artifact twice; one that
 * resolves to fewer pixels than the floor needs at the placement width cannot
 * be what the maker is asked to print from.
 */
const masterRefusals = (drop: Shape, root: string): readonly Refusal[] => {
	const out: Refusal[] = []
	if (drop.art.master === drop.art.src) {
		out.push({
			path: 'art.master',
			rule: 'conflict',
			detail: `src and master name the same file: ${drop.art.src} — a file sized to a page ceiling cannot clear a print floor`,
		})
		return out
	}

	const path = resolve(root, drop.art.master)
	const size = existsSync(path) ? avifSize(readFileSync(path)) : undefined
	if (size === undefined) {
		out.push({
			path: 'art.master',
			rule: 'resolution',
			detail: `${drop.art.master} resolves to no pixel dimensions`,
		})
		return out
	}

	const dpi = size[0] / (drop.art.place.w / 25.4)
	if (dpi < DPI_FLOOR) {
		out.push({
			path: 'art.master',
			rule: 'resolution',
			detail: `${drop.art.master} is ${size[0]}px wide at a ${drop.art.place.w}mm placement: ${dpi.toFixed(1)}dpi, below the ${DPI_FLOOR}dpi floor`,
		})
	}
	return out
}

/** The garment a parsed drop names. Reachable only with a Drop in hand. */
export const garmentOf = (drop: Drop, options: ParseOptions): Parsed<Garment> =>
	resolveGarment(options.garments, drop.garment)
