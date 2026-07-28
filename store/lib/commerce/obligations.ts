// Pre-order obligations. Under the closed schema every drop is a pre-order: the
// lead-time refusal forces shipBy past window.closes, so the garment cannot
// exist while the window is open.
import type { Drop } from '../../../studio/schema/drop.ts'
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
