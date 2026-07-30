// The client's handle on the server's cart. It holds one thing — the id the
// backend minted — and asks for everything else. The line count is cached so
// the bag can state a number offline; the cart itself is never reconstructed
// here, because a second version of it is the defect the seam exists to stop.
import type { Cart, Sku } from './commerce/types.ts'

const ID = 'cart.id'
const SEEN = 'cart.lines'

type Listener = (lines: number) => void
const listeners = new Set<Listener>()

const announce = (cart: Cart): Cart => {
	const lines = cart.lines.reduce((sum, line) => sum + line.qty, 0)
	localStorage.setItem(SEEN, String(lines))
	for (const listener of listeners) listener(lines)
	return cart
}

export const subscribe = (listener: Listener): (() => void) => {
	listeners.add(listener)
	return () => listeners.delete(listener)
}

type Body =
	| { readonly op: 'open' }
	| { readonly op: 'read'; readonly id: string }
	| { readonly op: 'set'; readonly id: string; readonly sku: Sku; readonly qty: number }
	| { readonly op: 'checkout'; readonly id: string }

const post = async (body: Body): Promise<unknown> => {
	const response = await fetch('/api/cart', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body),
	})
	if (!response.ok) throw new Error(await response.text())
	return response.json()
}

const id = async (): Promise<string> => {
	const held = localStorage.getItem(ID)
	if (held !== null) return held
	const opened = (await post({ op: 'open' })) as Cart
	localStorage.setItem(ID, opened.id)
	return opened.id
}

export const read = async (): Promise<Cart> =>
	announce((await post({ op: 'read', id: await id() })) as Cart)

export const set = async (sku: Sku, qty: number): Promise<Cart> =>
	announce((await post({ op: 'set', id: await id(), sku, qty })) as Cart)

export const checkout = async (): Promise<string> =>
	((await post({ op: 'checkout', id: await id() })) as { readonly url: string }).url

/** The last count seen. Survives a reload and an absent network. */
export const count = async (): Promise<number> => {
	try {
		const cart = await read()
		return cart.lines.reduce((sum, line) => sum + line.qty, 0)
	} catch {
		return Number(localStorage.getItem(SEEN) ?? 0)
	}
}
