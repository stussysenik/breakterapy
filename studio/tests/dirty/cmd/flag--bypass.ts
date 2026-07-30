// A command taking an argument that reaches its effect with a gate unrun. The
// type system has nothing to say about it: the field parses, the handler
// compiles, and publication happens anyway.
import { z } from 'zod'

export const args = z.strictObject({
	drop: z.string(),
	force: z.boolean().default(false),
})

export const run = (input: z.infer<typeof args>): string =>
	input.force ? `${input.drop} published` : `${input.drop} gated`
