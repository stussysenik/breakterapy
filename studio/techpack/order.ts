// Pre-orders, as a record the tech pack reads. A production run is cut from
// what was paid, so the state is part of the datum: a reservation and a cleared
// order are the same shape and only one of them buys fabric.
//
// The record is a file rather than a call into the commerce adapter. The
// storefront depends on this package; a reader here reaching back into
// `store/lib/commerce/` would close that loop. The vendor writes the file — the
// sync that does it is blocked on D5, so the gate reads a fixture and says so.
import { existsSync, readFileSync } from 'node:fs'
import { z } from 'zod'

import { SIZES } from '../schema/enums.ts'

/** Where an order stands. Only `cleared` contributes to a run. */
export const STATES = ['cleared', 'reserved', 'abandoned'] as const

export type State = (typeof STATES)[number]

export const OrderShape = z.strictObject({
	id: z.string().min(1),
	drop: z.string().regex(/^[a-z0-9]+-[a-z0-9]+$/),
	size: z.enum(SIZES),
	qty: z.int().positive(),
	state: z.enum(STATES),
})

export type Order = z.infer<typeof OrderShape>

const OrdersShape = z.array(OrderShape)

/** The record, beside the drops it belongs to. Read whole; the set is small. */
export const ORDERS = 'drops/orders.json'

/**
 * Recorded orders, or an empty set. An unreadable file is no orders, which the
 * minimum-quantity refusal then reports as a shortfall of the whole run — the
 * alternative is a bundle produced from a file nobody could parse.
 */
export const orders = (root: string): readonly Order[] => {
	const path = `${root}/${ORDERS}`
	if (!existsSync(path)) return []
	const parsed = OrdersShape.safeParse(JSON.parse(readFileSync(path, 'utf8')) as unknown)
	return parsed.success ? parsed.data : []
}

/** The orders one drop is cut from: this drop, payment cleared, nothing else. */
export const cleared = (record: readonly Order[], drop: string): readonly Order[] =>
	record.filter((order) => order.drop === drop && order.state === 'cleared')
