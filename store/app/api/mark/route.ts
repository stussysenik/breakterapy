// The wordmark, when it exists. A required input the system does not author:
// absent, this is a 404 and the mark region renders empty — there is no
// substitute file to fall back to.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { INPUTS } from '../../../ds/inputs.ts'
import { ROOT } from '../../../lib/roll.ts'

export const dynamic = 'force-static'

const WORDMARK = join(ROOT, INPUTS[0].path)

export const GET = async (): Promise<Response> =>
	existsSync(WORDMARK)
		? new Response(readFileSync(WORDMARK, 'utf8'), {
				headers: { 'content-type': 'image/svg+xml' },
			})
		: new Response(null, { status: 404 })
