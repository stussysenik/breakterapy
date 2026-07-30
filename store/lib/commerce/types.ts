// Domain types the storefront reads. Every one is owned here: a vendor type
// reaching an exported signature is the failure this boundary exists to stop.
import type { Activity, Colourway, Currency, Size } from '../../../studio/schema/enums.ts'

/** Integer minor units, carried through from the drop. */
export type Money = { readonly amount: number; readonly currency: Currency }

/** The drop id and the two axes that vary. Composed, never authored. */
export type Sku = `${string}-${Colourway}-${Size}`

export type Variant = {
	readonly sku: Sku
	readonly colourway: Colourway
	readonly size: Size
	readonly price: Money
}

/** When payment is taken: on dispatch, or when the order is placed. */
export type Capture = 'ship' | 'order'

/** Pre-order terms. `shipBy` is the drop's; the rest are house terms. */
export type Obligations = {
	readonly shipBy: string
	readonly withdrawalDays: number
	readonly capture: Capture
}

/** A drop projected for publication. Every field traces to a drop field. */
export type Product = {
	readonly handle: string
	readonly activity: Activity
	readonly garment: string
	readonly art: string
	readonly story: string
	readonly window: { readonly opens: string; readonly closes: string }
	readonly obligations: Obligations
	readonly variants: readonly Variant[]
}

/** What the vendor currently holds. Read only to be corrected. */
export type VendorVariant = { readonly sku: Sku; readonly price: Money }

export type Correction =
	| { readonly kind: 'price'; readonly sku: Sku; readonly vendor: Money; readonly drop: Money }
	| { readonly kind: 'stale'; readonly sku: Sku }

export type Publication = {
	readonly published: readonly Sku[]
	readonly corrections: readonly Correction[]
}

declare const issued: unique symbol

/** Minted by the backend. A client-side string cannot stand in for one. */
export type CartId = string & { readonly [issued]: true }

export type Line = { readonly sku: Sku; readonly qty: number; readonly price: Money }

/**
 * The server's view. A client holds a copy of this, never a second version of it.
 *
 * `terms` states the obligations of the order the lines add up to. It is absent
 * on an empty cart, because an order with no lines has no date to state.
 */
export type Cart = {
	readonly id: CartId
	readonly lines: readonly Line[]
	readonly total: Money
	readonly terms?: Obligations
}

/** A destination, and nothing else. There is no field here a card could enter. */
export type Handoff = { readonly url: string }
