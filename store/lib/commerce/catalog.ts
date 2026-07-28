// The projection. A drop resolves into what a catalog needs, and nothing a
// catalog holds resolves back — reconcile reads vendor values only to name the
// ones that must be overwritten.
import type { Drop } from '../../../studio/schema/drop.ts'
import type { Colourway, Size } from '../../../studio/schema/enums.ts'

import { obligationsOf } from './obligations.ts'
import type { Correction, Money, Product, Sku, Variant, VendorVariant } from './types.ts'

export const skuOf = (drop: Drop, colourway: Colourway, size: Size): Sku =>
	`${drop.id}-${colourway}-${size}`

const variantsOf = (drop: Drop): readonly Variant[] =>
	drop.colourways.flatMap((colourway) =>
		drop.sizes.map((size) => ({
			sku: skuOf(drop, colourway, size),
			colourway,
			size,
			price: drop.price,
		})),
	)

/** Every field traces to a drop field. A catalog value with no field behind it is refused. */
export const productOf = (drop: Drop): Product => ({
	handle: drop.id,
	activity: drop.activity,
	garment: drop.garment,
	art: drop.art.src,
	story: drop.story,
	window: drop.window,
	obligations: obligationsOf(drop),
	variants: variantsOf(drop),
})

const same = (a: Money, b: Money): boolean => a.amount === b.amount && a.currency === b.currency

/**
 * What the vendor holds wrong. A price that differs is a defect in the vendor,
 * never a value to adopt, so the drop side of each correction is the drop's.
 */
export const reconcile = (
	products: readonly Product[],
	vendor: readonly VendorVariant[],
): readonly Correction[] => {
	const projected = new Map<Sku, Money>(
		products.flatMap((product) => product.variants.map((v) => [v.sku, v.price] as const)),
	)

	return vendor.flatMap((held): Correction[] => {
		const drop = projected.get(held.sku)
		if (drop === undefined) return [{ kind: 'stale', sku: held.sku }]
		if (same(drop, held.price)) return []
		return [{ kind: 'price', sku: held.sku, vendor: held.price, drop }]
	})
}
