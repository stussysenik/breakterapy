// The recorded performance budget. Bytes and request count, not milliseconds:
// the same build pulls the same bytes on every machine, and a wall-clock gate
// that fails on a busy laptop teaches everyone to ignore it.
//
// The numbers are what the surfaces measured when they were first built, with
// the headroom named beside them. Raising one is a deliberate edit, which is
// what makes a regression visible.

export type Ceiling = { readonly bytes: number; readonly requests: number }

/** Headroom over the measured figure, so a chunk-name change is not a failure. */
export const HEADROOM = 1.25

/**
 * Both ceilings were first set against surfaces that carried no type at all —
 * the family was a parked input, so the pages measured in the browser's default
 * face and the figures recorded a page that could not ship. Installing the two
 * faces under D27 added 100156B of woff2, and each surface moved by very close
 * to that: index 163083B to 263916B, product 310231B to 411588B. The ceilings
 * below are re-set from those measurements on the same convention.
 *
 * Re-measured with interpolated scroll on the editorial surfaces. No library was
 * added — the interpolation is `store/ui/scroll.tsx`, a wheel listener and a
 * frame loop over the native scroller — so the index moved 263916B to 263161B
 * and the product surface 411588B to 412913B. Both ceilings hold: a dependency
 * here would have been bytes on every editorial surface, and the ceilings are
 * what made that a measurement rather than a preference.
 *
 * The index ceiling is raised once here, because the surface it was set against
 * carried no artwork: the earlier figure measured the placement rectangle drawn
 * empty, and the note it replaced budgeted only `art/loading.avif` at 35420B.
 * The index now carries the loading still and the roll's artwork under D26, so
 * 263161B to 343657B is new content rather than a regression. AVIF at crf 45
 * holds the four files to 163905B on disk; a lossless encode of the same crops
 * measured 2562523B on this surface, which is what the ceiling caught.
 *
 * `art/*.avif` is one file serving two jobs. What the roll fetches is a web
 * rendering at roughly 1200px; a print master is a separate resolution the
 * placement math does not yet distinguish, and at 240mm the current crop is
 * about 134dpi. Naming it here because no gate measures it.
 *
 * Every request count below was then re-taken, because the instrument was wrong.
 * Measurement used to end a fixed 300ms after the load event, so a chunk that
 * finished late was counted in one run and missed in the next: the product
 * surface reported 14, 17 and 14 requests for the same bytes, and the passing
 * runs were the flaky ones. `ds/measure.ts` now measures to network quiet, and
 * the install worker is refused for the weighed shots — installed, it precaches
 * the lookbook, which is the next surfaces' bytes landing on whichever one
 * registered it. The offline step lets it install and proves it separately.
 *
 * Re-measured again when the one-pager was retired and its sections became
 * pages. Every figure below records the delta from the figure it replaced
 * (L10): a ceiling that moved without a measured reason is an excuse, not a
 * measurement. `one` is now a loading still, the mark and one card — 344464B
 * over 18 requests, lighter than the expanded index it replaced, and the
 * previous ceiling holds. `drop` is the story surface — 468033B over 27, the
 * plate and the held artwork — and carries a new ceiling. `seasons` (306007B
 * over 16) and `artifacts` (305793B over 16) were sections of the one-pager
 * and are lighter as pages, with new ceilings. `product` replaced the
 * scroll-spy with the rail and fell to 458482B over 17, under the ceiling the
 * one-pager left. `cart` is not budgeted: chrome with one job, untouched by
 * this change, and the unjudged-surface test still reads it.
 */
export const BUDGET = {
	/** Measured 344464B over 18 requests: the still, the mark, one card, the shell, both faces. */
	one: { bytes: 430_000, requests: 20 },
	/** Measured 468033B over 27 requests: adds the plate and the held artwork. */
	drop: { bytes: 585_000, requests: 34 },
	/** Measured 306007B over 16 requests: the roll, the shell, both faces. */
	seasons: { bytes: 382_500, requests: 20 },
	/** Measured 305793B over 16 requests: the catalogue cards. */
	artifacts: { bytes: 382_200, requests: 20 },
	/** Measured 458482B over 17 requests: adds the viewer, the mesh and interpolation. */
	product: { bytes: 520_000, requests: 20 },
} as const satisfies Readonly<Record<string, Ceiling>>

export type Budgeted = keyof typeof BUDGET

export const budgeted = (surface: string): surface is Budgeted => surface in BUDGET

/**
 * What a surface spent over its ceiling. Reports the measurement, the budget
 * and the difference, because a number alone does not say which way to go.
 */
export const over = (surface: string, bytes: number, requests: number): readonly string[] => {
	if (!budgeted(surface)) return []
	const ceiling = BUDGET[surface]
	const out: string[] = []
	if (bytes > ceiling.bytes) {
		out.push(`budget ${surface} ${bytes}B over ${ceiling.bytes}B by ${bytes - ceiling.bytes}B`)
	}
	if (requests > ceiling.requests) {
		out.push(
			`budget ${surface} ${requests} requests over ${ceiling.requests} by ${requests - ceiling.requests}`,
		)
	}
	return out
}
