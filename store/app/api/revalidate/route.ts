// Revalidation is keyed on the drop's canonical hash, not on a timestamp or a
// webhook body. The caller states the hash it believes is published; if the
// roll's hash differs, the surfaces built from that drop are stale by
// definition and are regenerated.
import { revalidatePath } from 'next/cache'

import { release } from '../../../lib/roll.ts'

type Body = { readonly drop: string; readonly hash: string }

export const POST = async (request: Request): Promise<Response> => {
	const { drop, hash } = (await request.json()) as Body
	const held = release(drop)
	if (held === undefined) return new Response(null, { status: 404 })

	const stale = held.hash !== hash
	if (stale) {
		revalidatePath('/')
		revalidatePath(`/${drop}`)
		for (const colourway of held.drop.colourways) revalidatePath(`/${drop}/${colourway}`)
	}

	return Response.json({ drop, hash: held.hash, revalidated: stale })
}
