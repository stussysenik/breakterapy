import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { ROOT, type Release } from '../lib/roll.ts'
import { Region, Text } from './atoms.tsx'

/**
 * The catalogue is a region, not a bare grid: every card's plate and text sits
 * under the `artifacts` name the region table declares, so the layout gate
 * counts it once instead of reading each card as loose. An empty roll still
 * renders the region — zero cards is the structure with no rows, and an absent
 * region would read as a surface that lost a section.
 */
export const Artifacts = ({ roll }: { readonly roll: readonly Release[] }) => (
	<Region name="artifacts">
		<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(288px, 1fr))', gap: 'var(--s-2)' }}>
			{roll.map((entry) => {
				const drawn = existsSync(join(ROOT, entry.drop.art.src))
				return (
					<a key={entry.drop.id} href={`/${entry.drop.id}/${entry.drop.colourways[0]}`} className="col g-2 bd r-2 clip" style={{ padding: 'var(--s-1)' }}>
						<div className="ar-11 bd clip">
							{drawn ? <img src={`/api/art/${entry.drop.id}`} alt="" className="fill tall still" /> : null}
						</div>
						<Text rank="label" className="up">
							{entry.drop.id}
						</Text>
						<div className="row g-2">
							<Text rank="micro" className="c-dim up">
								{entry.drop.activity}
							</Text>
							<Text rank="micro" className="num c-dim">
								{String(entry.drop.colourways.length)}cw
							</Text>
						</div>
					</a>
				)
			})}
		</div>
	</Region>
)
