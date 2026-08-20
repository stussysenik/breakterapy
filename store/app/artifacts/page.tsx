// The artifacts surface. The catalogue on a route of its own — one card per
// plate, serving the screen encode and never the print master.
import { held as heldOf, roll } from '../../lib/roll.ts'
import { on } from '../../agent/data.ts'
import { Artifacts } from '../../ui/artifacts.tsx'
import { Rail } from '../../ui/rail.tsx'
import { Scroll } from '../../ui/scroll.tsx'

export const dynamic = 'force-static'

export default function ArtifactsPage() {
	const entries = roll()

	return (
		<>
			<Scroll />
			<Rail held={heldOf(entries, on())?.drop.id} />
			<div style={{ marginInlineStart: '48px' }} className="px-3">
				<Artifacts roll={entries} />
			</div>
		</>
	)
}
