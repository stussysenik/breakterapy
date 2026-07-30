// The feed, served. A route rather than a surface: it renders nothing, carries
// no region and is not one of the four. Its bytes are the same function of the
// roll the freshness check recomputes, so a build older than `drops/` is caught
// by comparison rather than by a timestamp.
import { on } from '../../agent/data.ts'
import { entries, xml } from '../../agent/feed.ts'
import { roll } from '../../lib/roll.ts'

export const dynamic = 'force-static'

export const GET = (): Response =>
	new Response(xml(entries(roll().map((entry) => entry.drop), on())), {
		headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
	})
