// The landing. Three sections, one job: the mark and the held drop as a card
// with a single link into the story. The drop is a card because the story has
// a surface of its own — a lean index is the whole point of the pages shape.
import Link from 'next/link'

import { ROOT, held as heldOf, roll } from '../lib/roll.ts'
import { money } from '../lib/show.ts'
import { on } from '../agent/data.ts'
import { has } from '../ds/inputs.ts'
import { Section, Region, Text, Value } from '../ui/atoms.tsx'
import { Scroll } from '../ui/scroll.tsx'
import { Art } from '../ui/art.tsx'
import { Rail } from '../ui/rail.tsx'

export const dynamic = 'force-static'

const Index = () => {
	const held = heldOf(roll(), on())

	return (
		<>
			<Scroll />
			<Rail held={held?.drop.id} />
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
					<Section name="held" className="grid px-3">
						<Region name="held" className="grid">
							<Link href={`/${held.drop.id}`} prefetch={false} className="grid">
								<div className="sp-5">
									<Art release={held} />
								</div>
								<div className="sp-7 col g-4">
									<div className="col g-1">
										<Text rank="display" as="h1" className="up">
											{held.drop.id}
										</Text>
										<Text rank="micro" className="c-dim up">
											{held.drop.activity}
										</Text>
									</div>
									<div className="col">
										<Value label="opens" value={held.drop.window.opens} />
										<Value label="closes" value={held.drop.window.closes} />
										<Value label="price" value={money(held.drop.price)} />
									</div>
								</div>
							</Link>
						</Region>
					</Section>
				) : null}
			</div>
		</>
	)
}

export default Index
