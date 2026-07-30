// Pre-order obligations. Under the closed schema every drop is a pre-order: the
// lead-time refusal forces shipBy past window.closes, so the garment cannot
// exist while the window is open.
import type { Drop } from '../../../studio/schema/drop.ts'
import type { Surface } from '../../ds/regions.ts'
import type { Shot } from '../../ds/measure.ts'
import type { Capture, Obligations } from './types.ts'

/**
 * House terms, identical across drops, declared once. They are not vendor
 * configuration: a vendor admin cannot change what the surface states.
 */
export const TERMS = { withdrawalDays: 14, capture: 'ship' } as const satisfies {
	readonly withdrawalDays: number
	readonly capture: Capture
}

export const obligationsOf = (drop: Drop): Obligations => ({ shipBy: drop.make.shipBy, ...TERMS })

// --- Stated at the point of sale --------------------------------------------

/**
 * Where an obligation has to be legible. Both are points of sale: the product
 * surface is where a size and a price are chosen, the cart is the last surface
 * before the buyer is handed to hosted checkout.
 */
export const SALE = [
	{ surface: 'product', region: 'terms' },
	{ surface: 'cart', region: 'checkout' },
] as const satisfies readonly { readonly surface: Surface; readonly region: string }[]

export const DUTIES = ['shipBy', 'withdrawal'] as const
export type Duty = (typeof DUTIES)[number]

export type Unstated = {
	readonly surface: Surface
	readonly region: string
	readonly duty: Duty
	readonly detail: string
}

const DATE = /\d{4}-\d{2}-\d{2}/
const WITHDRAWAL = /withdrawal/i

/**
 * What a measured surface fails to state. It reads the strings the page put on
 * screen, so a value present in the source and absent from the render is caught
 * here — and a date that is not the drop's is a drift, not a rendering.
 *
 * Surfaces outside `SALE` carry no obligation and return nothing.
 */
export const unstated = (shot: Shot, terms: Obligations): readonly Unstated[] => {
	const sale = SALE.find((entry) => entry.surface === shot.surface)
	if (sale === undefined) return []

	const said = shot.seen.strings.filter((string) => string.region === sale.region)
	const fault = (duty: Duty, detail: string): Unstated => ({
		surface: shot.surface,
		region: sale.region,
		duty,
		detail,
	})

	const out: Unstated[] = []

	const dates = said.flatMap((string) => {
		const found = DATE.exec(string.text)
		return found === null ? [] : [found[0]]
	})
	if (!dates.includes(terms.shipBy)) {
		out.push(
			fault(
				'shipBy',
				dates.length === 0
					? `no date stated; the drop states ${terms.shipBy}`
					: `states ${dates.join(' ')}; the drop states ${terms.shipBy}`,
			),
		)
	}

	const days = String(terms.withdrawalDays)
	if (!said.some((string) => WITHDRAWAL.test(string.text))) {
		out.push(fault('withdrawal', `no withdrawal right stated; the terms give ${days} days`))
	} else if (!said.some((string) => string.text.includes(days))) {
		out.push(fault('withdrawal', `the withdrawal right carries no term; the terms give ${days} days`))
	}

	return out
}
