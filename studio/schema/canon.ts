// Canonical bytes. Key order is normalised, array order is preserved because it
// is authored. These bytes are the render cache key, so a drift here silently
// serves stale frames.
import { createHash } from 'node:crypto'
import type { Drop } from './drop.ts'

const sorted = (value: unknown): unknown => {
	if (Array.isArray(value)) return value.map(sorted)
	if (value !== null && typeof value === 'object') {
		const source = value as Record<string, unknown>
		return Object.fromEntries(
			Object.keys(source)
				.sort()
				.map((key) => [key, sorted(source[key])]),
		)
	}
	return value
}

/** Byte-stable serialization of any JSON value. */
export const canonical = (value: unknown): string => JSON.stringify(sorted(value))

/** Content hash over canonical bytes. */
export const digest = (bytes: string): string => createHash('sha256').update(bytes).digest('hex')

/** Byte-stable serialization. Equal drops produce identical bytes. */
export const canon = (drop: Drop): string => canonical(drop)

/** Content hash over the canonical bytes. */
export const hash = (drop: Drop): string => digest(canon(drop))
