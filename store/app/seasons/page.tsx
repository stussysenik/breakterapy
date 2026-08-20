// The seasons surface. The roll grouped by season, newest first — the section
// the one-pager carried, on a route of its own.
import Link from 'next/link'

import { roll, seasons, held as heldOf } from '../../lib/roll.ts'
import { span } from '../../lib/show.ts'
import { on } from '../../agent/data.ts'
import { Region, Text } from '../../ui/atoms.tsx'
import { Art } from '../../ui/art.tsx'
import { Rail } from '../../ui/rail.tsx'
import { Scroll } from '../../ui/scroll.tsx'

export const dynamic = 'force-static'

export default function Seasons() {
	const entries = roll()

	return (
		<>
			<Scroll />
			<Rail held={heldOf(entries, on())?.drop.id} />
			<div style={{ marginInlineStart: '48px' }}>
				<Region name="roll" className="col g-8 px-3">
					{seasons(entries, on()).map((group) => (
						<div
							key={group.season.name}
							data-season={group.season.name}
							data-state={group.closed ? 'closed' : 'open'}
							className="col g-4"
						>
							<div className="row between bd-b py-1">
								<Text rank="sub" as="h2" className="up">
									{group.season.name}
								</Text>
								<Text rank="micro" className="c-dim up">
									{group.closed ? 'closed' : 'open'}
								</Text>
							</div>
							{group.releases.map((release) => (
								<Link
									key={release.drop.id}
									href={`/${release.drop.id}/${release.drop.colourways[0]}`}
									prefetch={false}
									className="grid"
								>
									<div className="sp-5">
										<Art release={release} />
									</div>
									<div className="sp-7 col g-2">
										<Text rank="display" as="h2" className="up">
											{release.drop.id}
										</Text>
										<div className="row g-3">
											<Text rank="micro" className="c-dim up">
												{release.drop.activity}
											</Text>
											<Text rank="meta" className="num c-dim">
												{span(release.drop.window)}
											</Text>
										</div>
									</div>
								</Link>
							))}
						</div>
					))}
				</Region>
			</div>
		</>
	)
}
