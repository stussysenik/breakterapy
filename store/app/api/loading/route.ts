// The loading point, when it exists. A required input the system does not
// author: absent, this is a 404 and the loading region renders empty — there is
// no substitute file to fall back to.
//
// Resolved by name rather than by position, because the input registry is a
// list an entry can be inserted into.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { INPUTS } from '../../../ds/inputs.ts'
import { ROOT } from '../../../lib/roll.ts'

export const dynamic = 'force-static'

const LOADING = join(ROOT, INPUTS.filter((input) => input.name === 'loading')[0]?.path ?? '')

export const GET = async (): Promise<Response> =>
	existsSync(LOADING)
		? new Response(readFileSync(LOADING), { headers: { 'content-type': 'image/avif' } })
		: new Response(null, { status: 404 })
