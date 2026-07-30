// The provenance gate. Every bundle field names where it came from; this
// resolves that name against the sources and compares. A hand-authored value
// names a path that holds something else, or no path at all.
//
// Quantities are checked by their summands rather than by recomputing the sum.
// Recomputing would agree with the composer by construction — a run that
// counted an unpaid reservation would be counted the same way twice. Reading
// each named order back out of the record catches the selection, not just the
// arithmetic.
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
		if (field === 'quantities') continue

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

	return faults
}
