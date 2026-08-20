// A refusal names where it fired and which rule it enforced. There is no
// warning level: a drop is a Drop or it is a list of these.
//
// RULES is the closed set of everything the parse boundary can emit. The gate
// asserts a dirty fixture exists for each member, so a rule cannot be added
// without a fixture that proves it fires.

export const RULES = [
	'missing', // a required field is absent
	'type', // wrong primitive type
	'enum', // value outside a closed set
	'int', // non-integer where minor units are required
	'range', // number outside its declared bound
	'format', // string outside its declared format
	'unknown', // a key the closed type does not declare
	'incomplete', // garment directory missing an artifact its making method owes
	'conflict', // garment directory carrying an artifact its making method does not use
	'season', // the season the id names does not open in the window's year
	'order', // window.opens not earlier than window.closes
	'lead', // make.shipBy earlier than window.closes plus make.leadDays
	'floor', // price.amount below make.unitCost times make.marginFloor
	'printable', // art placement outside the garment printable area
	'resolution', // print master below the dpi floor at its placement width
	'material', // colourway absent from the garment material set
] as const

export type Rule = (typeof RULES)[number]

export type Refusal = {
	readonly path: string
	readonly rule: Rule
	readonly detail: string
}

export type Parsed<T> =
	| { readonly ok: true; readonly value: T }
	| { readonly ok: false; readonly refusals: readonly Refusal[] }

export const refuse = <T>(refusals: readonly Refusal[]): Parsed<T> => ({ ok: false, refusals })
export const accept = <T>(value: T): Parsed<T> => ({ ok: true, value })

/** Zod path segments to the dotted-and-bracketed form fixtures are named for. */
export const pathOf = (segments: readonly PropertyKey[]): string =>
	segments.reduce<string>(
		(out, seg) =>
			typeof seg === 'number' ? `${out}[${seg}]` : out === '' ? String(seg) : `${out}.${String(seg)}`,
		'',
	)
