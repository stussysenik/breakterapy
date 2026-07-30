// The season a drop belongs to, read out of the two places the data already
// holds it. The id names the code and two digits of the year; the window says
// which century those digits are and whether the season has closed. Nothing
// here is authored, and no projection may assign a season a drop did not state.
//
// The id pattern lives here rather than in `drop.ts` because it is the season
// stamp plus a name, and one pattern cannot be stated twice without the two
// drifting. `drop.ts` imports it.
import { SEASONS, type SeasonCode } from './enums.ts'
import type { Drop } from './drop.ts'

/**
 * `season-name` — a season stamp and a name, lowercase, one hyphen. Built from
 * the code set, so appending a code widens the id format and the derivation
 * together.
 */
export const ID = new RegExp(`^(${SEASONS.join('|')})(\\d{2})-[a-z0-9]+$`)

export type Season = {
	readonly code: SeasonCode
	/** Four digits. The two the id carries, over the century the window states. */
	readonly year: number
	/** `aw26` — the id's first segment, and the group's name. */
	readonly name: string
	/** Chronological within and across years. Descending is newest first. */
	readonly key: number
}

/** What a drop id states about its season, or nothing when it states none. */
export const stampOf = (id: string): { readonly code: SeasonCode; readonly short: number } | undefined => {
	const held = ID.exec(id)
	if (held === null) return undefined
	const [, code, digits] = held
	return { code: code as SeasonCode, short: Number(digits) }
}

/** The century a date sits in, as its first two digits times a hundred. */
const century = (iso: string): number => Math.floor(Number(iso.slice(0, 4)) / 100) * 100

/**
 * The calendar years a season may open in. An autumn/winter season carries
 * into the next year; a spring/summer one does not.
 */
export const opening = (code: SeasonCode, year: number): readonly number[] =>
	code === 'aw' ? [year, year + 1] : [year]

/** The four-digit year a stamp resolves to against a window that opens in `opens`. */
export const yearOf = (short: number, opens: string): number => century(opens) + short

/**
 * The season a parsed drop states. Every input is already constrained: the id
 * matched `ID` at the shape boundary and the year agreed with the window at the
 * cross-field boundary, so there is no branch here that assigns a default. The
 * throw states that invariant rather than standing in for it — a fallback is
 * the one thing the requirement refuses.
 */
export const seasonOf = (drop: Drop): Season => {
	const held = stampOf(drop.id)
	if (held === undefined) throw new Error(`${drop.id} carries no season stamp`)

	const year = yearOf(held.short, drop.window.opens)
	return {
		code: held.code,
		year,
		name: `${held.code}${String(held.short).padStart(2, '0')}`,
		key: year * SEASONS.length + SEASONS.indexOf(held.code),
	}
}
