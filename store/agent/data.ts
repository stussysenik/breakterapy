// Structured product data, emitted from the parsed drop. Every value below
// resolves from a drop field, or from the obligations the same drop produces,
// so there is nothing here to keep in step with the surface by hand.
//
// The vocabulary is schema.org narrowed to what a product offer needs, and the
// types are owned here. A wider vocabulary would be a second description of the
// drop, which is the failure this module exists to make impossible rather than
// unlikely.
import type { Drop } from '../../studio/schema/drop.ts'
import type { Colourway, Size } from '../../studio/schema/enums.ts'
import { skuOf } from '../lib/commerce/catalog.ts'
import { obligationsOf } from '../lib/commerce/obligations.ts'
import type { Money, Sku } from '../lib/commerce/types.ts'

/**
 * Where the surfaces answer. A crawler and a feed reader both need absolute
 * URLs; no domain is decided, so an unset origin emits site-relative ones
 * rather than a domain nothing owns.
 */
export const ORIGIN = process.env.ORIGIN ?? ''

export type Window = { readonly opens: string; readonly closes: string }

export const AVAILABILITY = {
	open: 'https://schema.org/PreOrder',
	closed: 'https://schema.org/SoldOut',
} as const

export type Availability = (typeof AVAILABILITY)[keyof typeof AVAILABILITY]

/**
 * What the surface will do with a buyer, in the vocabulary. Under the closed
 * schema the lead-time refusal forces `shipBy` past `window.closes`, so every
 * drop is a pre-order for as long as its window stands; past the close the run
 * is over and nothing further can be ordered.
 */
export const availabilityOf = (window: Window, on: string): Availability =>
	on <= window.closes ? AVAILABILITY.open : AVAILABILITY.closed

/** Minor units as the decimal string the vocabulary carries. */
export const decimal = (m: Money): string => (m.amount / 100).toFixed(2)

/** ISO 4217. The currency enum is that code lowercased; nothing else separates them. */
export const iso = (m: Money): string => m.currency.toUpperCase()

export type Offer = {
	readonly '@type': 'Offer'
	readonly sku: Sku
	readonly price: string
	readonly priceCurrency: string
	readonly priceValidUntil: string
	readonly availability: Availability
	/** The date the run ships — read as the pre-order dispatch date. */
	readonly availabilityStarts: string
	readonly url: string
}

export type Ld = {
	readonly '@context': 'https://schema.org'
	readonly '@type': 'Product'
	readonly '@id': string
	readonly name: string
	readonly description: string
	readonly category: string
	readonly color: Colourway
	readonly size: readonly Size[]
	readonly image: string
	readonly offers: readonly Offer[]
}

/**
 * The date, as one clock read. Every function here takes it rather than taking
 * it itself, so the same release emits the same bytes for a given day.
 */
export const on = (): string => new Date().toISOString().slice(0, 10)

/** One product per colourway, one offer per size. Both axes come off the drop. */
export const ldOf = (drop: Drop, colourway: Colourway, date: string): Ld => {
	const url = `${ORIGIN}/${drop.id}/${colourway}`
	const terms = obligationsOf(drop)

	return {
		'@context': 'https://schema.org',
		'@type': 'Product',
		'@id': url,
		name: `${drop.id} ${drop.garment} ${colourway}`,
		description: drop.story,
		category: drop.activity,
		color: colourway,
		size: drop.sizes,
		image: `${ORIGIN}/api/art/${drop.id}`,
		offers: drop.sizes.map((size) => ({
			'@type': 'Offer',
			sku: skuOf(drop, colourway, size),
			price: decimal(drop.price),
			priceCurrency: iso(drop.price),
			priceValidUntil: drop.window.closes,
			availability: availabilityOf(drop.window, date),
			availabilityStarts: terms.shipBy,
			url,
		})),
	}
}

/**
 * The graph as the bytes a document carries. `<` is escaped to its unicode
 * form: the story is authored text, and a closing tag inside it would end the
 * element early — data may never be able to close the element that carries it.
 */
export const serialize = (ld: Ld): string => JSON.stringify(ld).replace(/</g, '\\u003c')

/** Every product the roll offers, newest window first, colourways in drop order. */
export const graph = (drops: readonly Drop[], date: string): readonly Ld[] =>
	drops.flatMap((drop) => drop.colourways.map((colourway) => ldOf(drop, colourway, date)))
