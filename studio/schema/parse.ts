// The only door. Unknown input becomes a Drop or a list of refusals, and the
// brand is applied nowhere else — so no projection can be reached by input that
// did not pass through here.
import type { $ZodIssue } from 'zod/v4/core'

import { DropShape, type Drop } from './drop.ts'
import { resolveGarment, type Garment } from './garment.ts'
import { crossFieldRefusals } from './refuse.ts'
import { type Parsed, type Refusal, type Rule, accept, refuse, pathOf } from './refusal.ts'

export type ParseOptions = {
	/** Directory holding one subdirectory per garment. */
	readonly garments: string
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

	return accept(shape.data as Drop)
}

/** The garment a parsed drop names. Reachable only with a Drop in hand. */
export const garmentOf = (drop: Drop, options: ParseOptions): Parsed<Garment> =>
	resolveGarment(options.garments, drop.garment)
