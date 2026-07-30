// The graph a surface serves, against the surface itself. Both sides are read
// back off the served page at gate time — the graph out of the document, the
// values out of the rendered regions — and the parsed drop is the reference
// they are each compared to, so a report names what each side carries.
//
// Availability is the exception, and it is the one the vocabulary makes
// dangerous: no region states it, because a page that can be added to a bag is
// already saying it. So the emitted value is judged against the window, which
// is where availability actually lives.
import type { Drop } from '../../studio/schema/drop.ts'
import { SIZES, type Size } from '../../studio/schema/enums.ts'
import type { Shot } from '../ds/measure.ts'
import { obligationsOf } from '../lib/commerce/obligations.ts'
import { money } from '../lib/show.ts'
import { availabilityOf, type Ld } from './data.ts'

export const FIELDS = ['price', 'availability', 'sizes', 'shipBy'] as const
export type Field = (typeof FIELDS)[number]

/** One disagreement, carrying both sides. A field name alone does not say which to fix. */
export type Mismatch = {
	readonly field: Field
	readonly emitted: string
	readonly rendered: string
}

const GRAPH = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/
const DATE = /\d{4}-\d{2}-\d{2}/
/** The decimal inside a rendered price, whatever symbol carries it. */
const AMOUNT = /\d+\.\d{2}/

/** The graph the served document carries, or nothing if it carries none. */
export const graphOf = (html: string): Ld | undefined => {
	const found = GRAPH.exec(html)
	if (found?.[1] === undefined) return undefined
	try {
		return JSON.parse(found[1]) as Ld
	} catch {
		return undefined
	}
}

const said = (shot: Shot, region: string): readonly string[] =>
	shot.seen.strings.filter((string) => string.region === region).map((string) => string.text)

const isSize = (text: string): text is Size => (SIZES as readonly string[]).includes(text)

const set = (values: readonly string[]): string => [...values].sort().join(' ') || 'nothing'

export const mismatches = (
	drop: Drop,
	ld: Ld,
	shot: Shot,
	date: string,
): readonly Mismatch[] => {
	const out: Mismatch[] = []
	const offer = ld.offers[0]

	if (offer === undefined) {
		return [{ field: 'price', emitted: 'no offer', rendered: money(drop.price) }]
	}

	// Price. Two comparisons, neither routed through the function that emitted
	// the value: the emitted decimal has to be a number the region actually
	// prints, and the region has to print the drop's price. A check resolving
	// both sides through one formatter would agree with itself whatever it said.
	const priced = said(shot, 'price')
	const numbers = priced.flatMap((text) => {
		const found = AMOUNT.exec(text)
		return found === null ? [] : [found[0]]
	})
	if (!numbers.includes(offer.price) || !priced.includes(money(drop.price))) {
		out.push({
			field: 'price',
			emitted: `${offer.price} ${offer.priceCurrency}`,
			rendered: set(priced),
		})
	}

	// Availability against the window, named as the window state.
	const stands = availabilityOf(drop.window, date)
	if (offer.availability !== stands) {
		out.push({
			field: 'availability',
			emitted: offer.availability,
			rendered: `window closes ${drop.window.closes}, today ${date}`,
		})
	}

	// Sizes. The selection control renders one command per size, so the set the
	// surface offers is the set of size tokens inside that region.
	const offered = said(shot, 'select').filter(isSize)
	const emitted = ld.size
	if (set(emitted) !== set(offered)) {
		out.push({ field: 'sizes', emitted: set(emitted), rendered: set(offered) })
	}

	// Ship-by. The terms region states the date; the graph states the same date
	// as the offer's dispatch.
	const dates = said(shot, 'terms').flatMap((text) => {
		const found = DATE.exec(text)
		return found === null ? [] : [found[0]]
	})
	const terms = obligationsOf(drop)
	if (offer.availabilityStarts !== terms.shipBy || !dates.includes(offer.availabilityStarts)) {
		out.push({ field: 'shipBy', emitted: offer.availabilityStarts, rendered: set(dates) })
	}

	return out
}
