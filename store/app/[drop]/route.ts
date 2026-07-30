import { NextResponse } from 'next/server'

import { release } from '../../lib/roll.ts'
import { on } from '../../agent/data.ts'

export const dynamic = 'force-static'

export const generateStaticParams = async () => []

type Params = { readonly params: Promise<{ readonly drop: string }> }

export const GET = async (_request: Request, { params }: Params) => {
	const found = release((await params).drop)
	if (found === undefined) return new Response(null, { status: 404 })

	const { drop } = found
	const date = on()

	const destination =
		drop.window.opens <= date && date <= drop.window.closes
			? '/#drop'
			: `/${drop.id}/${drop.colourways[0]}`

	return NextResponse.redirect(new URL(destination, _request.url), 308)
}

