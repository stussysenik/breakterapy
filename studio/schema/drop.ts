// The closed drop type. Every field is required; every constrained field is an
// enum, an integer, or a declared format. There are no optional fields, no
// index signatures and no free-form string where a set is meaningful.
import { z } from 'zod'
import { ACTIVITIES, SIZES, COLOURWAYS, CURRENCIES } from './enums.ts'
import { ID } from './season.ts'

const mm = z.int().nonnegative()
const span = z.int().positive()

/** season-name, lowercase, one hyphen. The pattern is `season.ts`'s — a drop id
 * carries the season, so the format and the derivation read one source. */
const dropId = z.string().regex(ID)
/** a single short compound, matching a directory under garments/. */
const garmentId = z.string().regex(/^[a-z0-9]+$/)

export const DropShape = z.strictObject({
	id: dropId,
	activity: z.enum(ACTIVITIES),
	garment: garmentId,

	art: z.strictObject({
		src: z.string().min(1),
		// The print file. `src` is sized for a page ceiling and cannot be both.
		master: z.string().min(1),
		place: z.strictObject({ x: mm, y: mm, w: span, h: span }),
	}),

	colourways: z.array(z.enum(COLOURWAYS)).min(1),
	sizes: z.array(z.enum(SIZES)).min(1),

	// Minor units only. A float price is a rounding bug with a delivery date.
	price: z.strictObject({ amount: span, currency: z.enum(CURRENCIES) }),

	window: z.strictObject({ opens: z.iso.date(), closes: z.iso.date() }),

	make: z.strictObject({
		maker: z.string().min(1),
		leadDays: span,
		unitCost: span,
		marginFloor: z.number().min(1),
		shipBy: z.iso.date(),
		moq: span,
	}),

	// Editorial. The sole surface where brand voice is authored rather than derived.
	story: z.string().min(1),
})

export type DropShape = z.infer<typeof DropShape>

declare const parsed: unique symbol

/**
 * A drop that cleared the parse boundary. The brand is unforgeable outside
 * `parseDrop`, so a projection signature cannot be satisfied by raw input.
 */
export type Drop = DropShape & { readonly [parsed]: true }
