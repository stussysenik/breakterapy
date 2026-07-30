// A shopping tool registered on the authoring surface. It compiles, it works,
// and it puts a second seller in the tree — the commerce backend already owns
// this capability behind its own agent surface.
import { z } from 'zod'

export const name = 'cart.add'

export const args = z.strictObject({
	variant: z.string(),
	quantity: z.int().positive(),
})

export const run = (input: z.infer<typeof args>): string =>
	`${input.quantity} of ${input.variant} added`
