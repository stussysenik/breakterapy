// The only door the client has to the cart. Every id it can send was minted
// here first — the brand is applied on this side of the wire, so a string a
// client invented resolves to no cart and is refused by the backend.
import type { CartId, Sku } from '../../../lib/commerce/types.ts'
import { commerce } from '../../../lib/backend.ts'

type Body =
	| { readonly op: 'open' }
	| { readonly op: 'read'; readonly id: string }
	| { readonly op: 'set'; readonly id: string; readonly sku: string; readonly qty: number }
	| { readonly op: 'checkout'; readonly id: string }

export const POST = async (request: Request): Promise<Response> => {
	const body = (await request.json()) as Body
	const backend = await commerce()

	try {
		switch (body.op) {
			case 'open':
				return Response.json(await backend.open())
			case 'read':
				return Response.json(await backend.cart(body.id as CartId))
			case 'set':
				return Response.json(await backend.setLine(body.id as CartId, body.sku as Sku, body.qty))
			case 'checkout':
				return Response.json(await backend.checkout(body.id as CartId))
		}
	} catch (error) {
		return new Response(error instanceof Error ? error.message : 'refused', { status: 400 })
	}
}
