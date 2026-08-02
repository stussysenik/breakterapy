import Link from 'next/link'

import { ROOT, roll, seasons, type Release } from '../lib/roll.ts'
import { money, span } from '../lib/show.ts'
import { on } from '../agent/data.ts'
import { has } from '../ds/inputs.ts'
import { Section, Region, Text, Value, Choice } from '../ui/atoms.tsx'
import { Scroll } from '../ui/scroll.tsx'
import { Art } from '../ui/art.tsx'
import { Artifacts } from '../ui/artifacts.tsx'
import { Rail } from '../ui/rail.tsx'

export const dynamic = 'force-static'

/**
 * The drop this surface is about. Open is the definition the rest of the tree
 * already holds — `seasons` closes a season when every window has closed, and
 * `availabilityOf` sells a drop as a pre-order for as long as its window
 * stands — so a drop is the held one until it closes, not once it opens. The
 * roll is sorted newest-window-first, so the first match is the newest.
 */
const newest = (): Release | undefined => roll().find((entry) => on() <= entry.drop.window.closes)

const Index = () => {
	const entries = roll()
	const held = newest()

	return (
		<>
			<Scroll />
			<Rail />
			<div style={{ marginInlineStart: '48px' }}>
			<Section name="loading" flush>
				<Region name="loading" className={has(ROOT, 'loading') ? 'h-screen clip' : ''}>
					{has(ROOT, 'loading') ? <img src="/api/loading" alt="" className="fill tall still" /> : null}
				</Region>
			</Section>

			<Section name="mark">
				<Region name="mark" className="row between px-3 py-3 h-4">
					{has(ROOT, 'wordmark') ? (
						<img src="/api/mark" alt="breakterapy" className="tall still" />
					) : null}
				</Region>
			</Section>

			{held !== undefined ? (
				<Section name="drop" className="grid px-3">
					<Region name="art" className="sp-7">
						<Art release={held} />
					</Region>

					<div className="sp-5 col g-6">
						<Region name="title" className="col g-1">
							<Text rank="title" as="h1" className="up">
								{held.drop.id}
							</Text>
							<Text rank="micro" className="c-dim up">
								{held.drop.activity}
							</Text>
						</Region>

						<Region name="story">
							<Text rank="sub" as="p">
								{held.drop.story}
							</Text>
						</Region>

						<Region name="window" className="col">
							<Value label="opens" value={held.drop.window.opens} />
							<Value label="closes" value={held.drop.window.closes} />
						</Region>

						<Region name="price" className="col">
							<Value label="price" value={money(held.drop.price)} />
						</Region>

						<Region name="run" className="col g-2">
							<div className="row g-1 wrap">
								{held.drop.colourways.map((colourway) => (
									<Choice key={colourway} href={`/${held.drop.id}/${colourway}`} label={colourway} />
								))}
							</div>
							<div className="row g-1 wrap">
								{held.drop.sizes.map((size) => (
									<Text key={size} rank="micro" className="c-dim up">
										{size}
									</Text>
								))}
							</div>
						</Region>
					</div>
				</Section>
			) : null}

			<Section name="roll" className="px-3">
				<Region name="roll" className="col g-8">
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
			</Section>

			<Section name="artifacts" className="px-3">
				<Artifacts roll={entries} />
			</Section>
			</div>
		</>
	)
}

export default Index