// The drop surface. The story the landing card opens into: the plate, the
// story, the window, the run and the price — the expanded content that lived
// on the index while the store was one page, on its own route again.
import { notFound } from 'next/navigation'

import { on } from '../../agent/data.ts'
import { held as heldOf, roll } from '../../lib/roll.ts'
import { money } from '../../lib/show.ts'
import { Region, Text, Value, Choice } from '../../ui/atoms.tsx'
import { Art } from '../../ui/art.tsx'
import { Rail } from '../../ui/rail.tsx'
import { Scroll } from '../../ui/scroll.tsx'

export const dynamic = 'force-static'

export default async function Drop({ params }: { readonly params: Promise<{ readonly drop: string }> }) {
	const { drop: id } = await params
	const held = roll().find((entry) => entry.drop.id === id)
	if (held === undefined) notFound()

	return (
		<>
			<Scroll />
			<Rail held={heldOf(roll(), on())?.drop.id} />
			<div style={{ marginInlineStart: '48px' }} className="grid px-3">
				<Region name="art" className="sp-7">
					<Art release={held} />
				</Region>

					<div className="sp-5 col g-6">
						<Region name="title" className="col g-1">
							<Text rank="display" as="h1" className="up">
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
				</div>
		</>
	)
}
