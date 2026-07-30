// The mesh the viewer loads is the file the render job names, served by id
// rather than by path. Nothing here joins a request string onto a directory:
// the roll resolves the garment, and an id no release holds resolves to nothing.
import { existsSync, readFileSync } from 'node:fs'

import { roll } from '../../../../lib/roll.ts'

export const dynamic = 'force-static'

export const generateStaticParams = async () =>
	[...new Set(roll().map((entry) => entry.drop.garment))].map((garment) => ({ garment }))

type Context = { readonly params: Promise<{ readonly garment: string }> }

export const GET = async (_request: Request, context: Context): Promise<Response> => {
	const { garment } = await context.params
	const entry = roll().find((held) => held.drop.garment === garment)
	if (entry === undefined || entry.job === undefined || !existsSync(entry.job.mesh)) return new Response(null, { status: 404 })

	return new Response(new Uint8Array(readFileSync(entry.job.mesh)), {
		headers: { 'content-type': 'model/gltf-binary' },
	})
}
