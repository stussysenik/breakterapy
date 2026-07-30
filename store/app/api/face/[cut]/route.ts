// The two faces, when they exist. Declared inputs resolved from disk, like the
// wordmark: absent, this is a 404 and the surface sets in the browser's default
// face rather than in a substitute chosen here.
//
// The cut set is closed and maps to input names, so a request cannot reach a
// file the scale does not name.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { type InputName, pathOf } from '../../../../ds/inputs.ts'
import { ROOT } from '../../../../lib/roll.ts'

export const dynamic = 'force-static'

const CUTS = { text: 'family', num: 'mono' } as const satisfies Readonly<Record<string, InputName>>

type Cut = keyof typeof CUTS

const isCut = (value: string): value is Cut => value in CUTS

export const generateStaticParams = (): readonly { readonly cut: Cut }[] =>
	(Object.keys(CUTS) as readonly Cut[]).map((cut) => ({ cut }))

export const GET = async (
	_request: Request,
	context: { readonly params: Promise<{ readonly cut: string }> },
): Promise<Response> => {
	const { cut } = await context.params
	if (!isCut(cut)) return new Response(null, { status: 404 })

	const file = join(ROOT, pathOf(CUTS[cut]))
	if (!existsSync(file)) return new Response(null, { status: 404 })

	return new Response(new Uint8Array(readFileSync(file)), {
		headers: {
			'content-type': 'font/woff2',
			'cache-control': 'public, max-age=31536000, immutable',
		},
	})
}
