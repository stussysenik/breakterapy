// The artwork a drop names, served by drop id. The path is the drop's own and
// is never composed from the request.
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'

import { ROOT, release, roll } from '../../../../lib/roll.ts'

export const dynamic = 'force-static'

export const generateStaticParams = async () => roll().map((entry) => ({ drop: entry.drop.id }))

const TYPES: Readonly<Record<string, string>> = {
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.avif': 'image/avif',
}

type Context = { readonly params: Promise<{ readonly drop: string }> }

export const GET = async (_request: Request, context: Context): Promise<Response> => {
	const entry = release((await context.params).drop)
	if (entry === undefined) return new Response(null, { status: 404 })

	const path = join(ROOT, entry.drop.art.src)
	const type = TYPES[extname(path)]
	if (!existsSync(path) || type === undefined) return new Response(null, { status: 404 })

	return new Response(new Uint8Array(readFileSync(path)), { headers: { 'content-type': type } })
}
