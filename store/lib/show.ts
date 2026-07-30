// Drop values as chrome strings. Formatting is written out rather than handed
// to Intl: a gate compares rendered bytes, and a locale database that shifts
// under the runtime would move them without the drop changing.
import type { Currency, Size } from '../../studio/schema/enums.ts'
import type { Garment } from '../../studio/schema/garment.ts'
import type { Money } from './commerce/types.ts'

const SYMBOL: Readonly<Record<Currency, string>> = { eur: '€', czk: 'Kč' }

/** Minor units to a value. The drop carries integers; only this prints a point. */
export const money = (m: Money): string =>
	`${SYMBOL[m.currency]}${(m.amount / 100).toFixed(2)}`

/** Millimetres as centimetres, one decimal. Pattern measurements are flat. */
export const cm = (value: number): string => `${(value / 10).toFixed(1)}`

/**
 * One row per size, carrying the three measurements its silhouette declares.
 * The narrowing lives here rather than on the surface, so the region renders a
 * value it does not have to know the shape of.
 */
export const measures = (
	block: Garment['fit'],
): readonly { readonly size: Size; readonly value: string }[] =>
	block.silhouette === 'top'
		? block.rows.map((row) => ({
				size: row.size,
				value: `${cm(row.chest)} · ${cm(row.length)} · ${cm(row.sleeve)}`,
			}))
		: block.rows.map((row) => ({
				size: row.size,
				value: `${cm(row.waist)} · ${cm(row.inseam)} · ${cm(row.rise)}`,
			}))

/** A closed window as one value. Both ends are already ISO dates. */
export const span = (window: { readonly opens: string; readonly closes: string }): string =>
	`${window.opens} — ${window.closes}`
