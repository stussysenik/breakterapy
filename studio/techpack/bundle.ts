// The one projection that leaves the tree. A sewing shop cannot be sent a link,
// so the maker receives a file: pattern, spec sheet, materials, quantities,
// ship-by, and the terms the run was validated against.
//
// Every field carries the path it was read from. `trace.ts` resolves that path
// against the same sources and compares, so a value typed into a bundle by hand
// names no source that holds it.
//
// Paths inside a bundle are repository-relative. An absolute path would make the
// bytes machine-dependent, and byte-identity is what lets a maker trust a
// resend.
import { existsSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import { avifSize } from '../schema/avif.ts'
import { canonical, digest } from '../schema/canon.ts'
import type { Drop } from '../schema/drop.ts'
import type { Colourway, Size } from '../schema/enums.ts'
import { type Garment, resolveGarment } from '../schema/garment.ts'
import { type Quote } from '../cmd/gates.ts'
import { type Order, cleared } from './order.ts'

/** A value and the source path it was read from. */
export type Sourced<T> = { readonly value: T; readonly from: string }

/**
 * Units to cut at one size, and the cleared orders they were counted from. The
 * source is the order set itself rather than a path, because the value is a sum
 * — naming the summands is what makes it checkable.
 */
export type Quantity = {
	readonly size: Size
	readonly value: number
	readonly from: readonly string[]
}

export type Fit = Garment['fit']

/** What the maker buys, when the garment is bought rather than cut. */
export type Blank = Extract<Garment, { make: 'blank' }>['blank']

/**
 * How the maker obtains the garment. A pattern is a file to cut from; a blank is
 * a supplier and a SKU to order. The bundle states exactly one, so a sewing shop
 * is never sent a pattern path for a garment nobody cuts.
 */
export type Making =
	| { readonly pattern: Sourced<string> }
	| { readonly blank: Sourced<Blank> }

export type Bundle = Making & {
	readonly drop: Sourced<string>
	readonly garment: Sourced<string>
	readonly printable: Sourced<Garment['printable']>
	readonly run: Sourced<readonly Size[]>
	readonly fit: Sourced<Fit>
	/** The colourways this run is made in, not every colourway the garment allows. */
	readonly materials: Sourced<readonly Colourway[]>
	readonly quantities: readonly Quantity[]
	readonly shipBy: Sourced<string>
	readonly terms: Sourced<Quote>
	/**
	 * The print file and the exposure it clears at the placement width. `dpi`
	 * derives from the master's own pixels, so it is sourced from the file, not
	 * re-typed — the screen encode never enters a bundle.
	 */
	readonly art: { readonly master: Sourced<string>; readonly dpi: Sourced<number> }
}

/** What the bundle is checked against. Composition and provenance read this one object. */
export type Sources = {
	readonly drop: Drop
	/** `mesh` and `pattern` relativised to the root, so a bundle path resolves here unchanged. */
	readonly garment: Garment
	readonly orders: readonly Order[]
	readonly quote: Quote
	/** The root drop paths are written relative to; the master's pixels read here. */
	readonly root: string
}

/** Everything bundle production can refuse for. Each has a fixture that fires it. */
export const FAULTS = [
	'artifact', // an artifact the making method owes is absent, or one it does not use is present
	'terms', // no maker quote to validate the run against
	'short', // cleared orders total below the maker's minimum
	'source', // a field states a value its source does not hold
] as const

export type FaultRule = (typeof FAULTS)[number]

export type Fault = {
	readonly field: string
	readonly rule: FaultRule
	readonly detail: string
}

export type Packed =
	| { readonly ok: true; readonly value: Bundle; readonly sources: Sources }
	| { readonly ok: false; readonly faults: readonly Fault[] }

const fault = (field: string, rule: FaultRule, detail: string): Fault => ({ field, rule, detail })

const rel = (root: string, path: string): string => relative(root, path).split(sep).join('/')

/**
 * Compose a bundle for one parsed drop, or refuse naming what stopped it.
 *
 * The garment is resolved here rather than passed in, because "the pattern
 * export is absent" is a refusal this function owes and `resolveGarment`
 * already makes it — restating the check would be a second copy of the rule.
 */
export const resolveBundle = (
	root: string,
	drop: Drop,
	record: readonly Order[],
	quote: Quote | undefined,
): Packed => {
	const resolved = resolveGarment(join(root, 'garments'), drop.garment)
	if (!resolved.ok) {
		return { ok: false, faults: resolved.refusals.map((r) => fault('garment', 'artifact', r.detail)) }
	}
	const garment = resolved.value

	const faults: Fault[] = []
	if (!quote) {
		faults.push(fault('terms', 'terms', `no quote recorded for ${drop.make.maker}`))
	}

	const paid = cleared(record, drop.id)
	const quantities: readonly Quantity[] = drop.sizes.map((size) => {
		const at = paid.filter((order) => order.size === size)
		return {
			size,
			value: at.reduce((units, order) => units + order.qty, 0),
			// Sorted, because a bundle regenerated from a reordered record must be
			// byte-identical and the record's order is the vendor's, not the drop's.
			from: at.map((order) => order.id).sort(),
		}
	})

	const total = quantities.reduce((units, q) => units + q.value, 0)
	if (total < drop.make.moq) {
		const spread = quantities.map((q) => `${q.size} ${q.value}`).join(', ')
		faults.push(
			fault(
				'quantities',
				'short',
				`${total} of ${drop.make.moq}, short ${drop.make.moq - total} — ${spread}`,
			),
		)
	}

	// The parse boundary measured the master once; the bundle's dpi is cut from
	// that same file's pixels. A master that vanished between parse and pack is
	// a bundle no maker could print from, so packing refuses by name.
	const master = existsSync(join(root, drop.art.master))
		? avifSize(readFileSync(join(root, drop.art.master)))
		: undefined
	if (master === undefined) {
		faults.push(fault('art', 'artifact', `${drop.art.master} resolves to no pixel dimensions`))
	}

	if (faults.length > 0 || !quote) return { ok: false, faults }

	const sources: Sources = {
		drop,
		garment:
			garment.make === 'pattern'
				? { ...garment, mesh: rel(root, garment.mesh), pattern: rel(root, garment.pattern) }
				: garment,
		orders: record,
		quote,
		root,
	}

	// Read back off `sources` rather than off `garment`, so the path the bundle
	// names and the value it states come from the same object `trace` resolves.
	const making: Making =
		sources.garment.make === 'pattern'
			? { pattern: { value: sources.garment.pattern, from: 'garment.pattern' } }
			: { blank: { value: sources.garment.blank, from: 'garment.blank' } }

	return {
		ok: true,
		sources,
		value: {
			...making,
			drop: { value: drop.id, from: 'drop.id' },
			garment: { value: drop.garment, from: 'drop.garment' },
			printable: { value: garment.printable, from: 'garment.printable' },
			run: { value: garment.run, from: 'garment.run' },
			fit: { value: garment.fit, from: 'garment.fit' },
			materials: { value: drop.colourways, from: 'drop.colourways' },
			quantities,
			shipBy: { value: drop.make.shipBy, from: 'drop.make.shipBy' },
			terms: { value: quote, from: 'quote' },
			art: {
				master: { value: drop.art.master, from: 'drop.art.master' },
				dpi: {
					// The fault above returned unless the master measured; the non-null
					// read is the invariant the early return already enforced.
					value: Math.round((master![0] / (drop.art.place.w / 25.4)) * 10) / 10,
					from: 'drop.art.master',
				},
			},
		},
	}
}

/** Byte-stable bundle serialization. These are the bytes the maker receives. */
export const canonBundle = (bundle: Bundle): string => canonical(bundle)

/** Digest over those bytes exactly. A resend is verified against this. */
export const hashBundle = (bundle: Bundle): string => digest(canonBundle(bundle))
