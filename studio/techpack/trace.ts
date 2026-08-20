// The provenance gate. Every bundle field names where it came from; this
// resolves that name against the sources and compares. A hand-authored value
// names a path that holds something else, or no path at all.
//
// Quantities are checked by their summands rather than by recomputing the sum.
// Recomputing would agree with the composer by construction — a run that
// counted an unpaid reservation would be counted the same way twice. Reading
// each named order back out of the record catches the selection, not just the
// arithmetic.
//
// Art is checked against the file, for the same reason a dpi typed by hand
// would agree with nothing. The master's own pixels are re-measured and the
// bundle's stated dpi must match what that file clears at the placement width.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { avifSize } from '../schema/avif.ts'
import { canonical } from '../schema/canon.ts'
import type { Bundle, Fault, Sourced, Sources } from './bundle.ts'

/** Resolve a dotted path against the sources, or `undefined` if nothing is there. */
const at = (sources: Sources, path: string): unknown =>
	path
		.split('.')
		.reduce<unknown>(
			(node, key) =>
				node !== null && typeof node === 'object'
					? (node as Record<string, unknown>)[key]
					: undefined,
			sources,
		)

const fault = (field: string, detail: string): Fault => ({ field, rule: 'source', detail })

export const trace = (bundle: Bundle, sources: Sources): readonly Fault[] => {
	const faults: Fault[] = []

	for (const [field, entry] of Object.entries(bundle)) {
		if (field === 'quantities' || field === 'art') continue

		const { value, from } = entry as Sourced<unknown>
		const held = at(sources, from)

		if (held === undefined) {
			faults.push(fault(field, `${field} names ${from}, which is not a source`))
		} else if (canonical(held) !== canonical(value)) {
			faults.push(
				fault(field, `${field} states ${canonical(value)}; ${from} holds ${canonical(held)}`),
			)
		}
	}

	// A size the drop runs and the bundle does not state is a size the maker cuts
	// none of. Absence is the one provenance fault a per-field walk cannot see.
	const stated = new Set(bundle.quantities.map((q) => q.size))
	for (const size of sources.drop.sizes) {
		if (!stated.has(size)) {
			faults.push(fault(`quantities.${size}`, `the drop runs ${size} and the bundle states no quantity`))
		}
	}

	for (const q of bundle.quantities) {
		const field = `quantities.${q.size}`
		let counted = 0

		for (const id of q.from) {
			const order = sources.orders.find((o) => o.id === id)
			if (!order) {
				faults.push(fault(field, `${field} names order ${id}, which is not recorded`))
			} else if (order.drop !== sources.drop.id) {
				faults.push(fault(field, `${field} names order ${id}, which belongs to ${order.drop}`))
			} else if (order.state !== 'cleared') {
				faults.push(fault(field, `${field} names order ${id}, which is ${order.state}`))
			} else if (order.size !== q.size) {
				faults.push(fault(field, `${field} names order ${id}, which is size ${order.size}`))
			} else {
				counted += order.qty
			}
		}

		if (counted !== q.value) {
			faults.push(fault(field, `${field} states ${q.value}; the orders it names total ${counted}`))
		}

		const omitted = sources.orders
			.filter(
				(o) =>
					o.drop === sources.drop.id &&
					o.state === 'cleared' &&
					o.size === q.size &&
					!q.from.includes(o.id),
			)
			.map((o) => o.id)

		if (omitted.length > 0) {
			faults.push(fault(field, `${field} omits cleared ${omitted.join(', ')}`))
		}
	}

	const art = bundle.art
	if (art === undefined) {
		faults.push(fault('art', 'the bundle carries no print master'))
	} else {
		// A field other than the master and its dpi is a screen encode or an
		// invention. The screen encode is refused by name, never by bytes.
		for (const key of Object.keys(art)) {
			if (key !== 'master' && key !== 'dpi') {
				faults.push(fault(`art.${key}`, `${key} is not a print artifact`))
			}
		}

		const master = art.master as Sourced<string> | undefined
		if (master === undefined) {
			faults.push(fault('art.master', 'the bundle carries no print master'))
		} else if (master.from !== 'drop.art.master') {
			faults.push(fault('art.master', `art.master names ${master.from}, which is not the drop's master`))
		} else if (canonical(at(sources, 'drop.art.master')) !== canonical(master.value)) {
			faults.push(
				fault(
					'art.master',
					`art.master states ${canonical(master.value)}; drop.art.master holds ${canonical(at(sources, 'drop.art.master'))}`,
				),
			)
		}

		const dpi = art.dpi as Sourced<number> | undefined
		if (dpi === undefined) {
			faults.push(fault('art.dpi', 'the bundle states no dpi'))
		} else if (dpi.from !== 'drop.art.master') {
			faults.push(fault('art.dpi', `art.dpi names ${dpi.from}, which is not the drop's master`))
		} else {
			const path = join(sources.root, String(at(sources, 'drop.art.master')))
			const place = at(sources, 'drop.art.place.w')
			const size = existsSync(path) ? avifSize(readFileSync(path)) : undefined
			const measured =
				size !== undefined && typeof place === 'number' ? size[0] / (place / 25.4) : undefined
			if (measured === undefined) {
				faults.push(fault('art.dpi', `${path} resolves to no pixel dimensions`))
			} else if (Math.abs(measured - dpi.value) > 0.06) {
				faults.push(
					fault(
						'art.dpi',
						`art.dpi states ${dpi.value}; the master measures ${measured.toFixed(1)}dpi at ${place}mm`,
					),
				)
			}
		}
	}

	return faults
}
