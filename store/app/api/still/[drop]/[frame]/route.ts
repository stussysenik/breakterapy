// A rendered frame, addressed by the name the render job gave it. The output
// path is the job's; a frame name no job declares resolves to nothing.
import { existsSync, readFileSync } from 'node:fs'

import { release, roll } from '../../../../../lib/roll.ts'

export const dynamic = 'force-static'

export const generateStaticParams = async () =>
	roll().flatMap((entry) =>
		(entry.job?.frames ?? []).map((frame) => ({ drop: entry.drop.id, frame: frame.name })),
	)

type Context = { readonly params: Promise<{ readonly drop: string; readonly frame: string }> }

export const GET = async (_request: Request, context: Context): Promise<Response> => {
	const { drop, frame } = await context.params
	const held = release(drop)?.job?.frames.find((declared) => declared.name === frame)
	if (held === undefined || !existsSync(held.out)) return new Response(null, { status: 404 })

	return new Response(new Uint8Array(readFileSync(held.out)), {
		headers: { 'content-type': 'image/png' },
	})
}
