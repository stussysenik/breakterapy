// The product surface. Seven regions: the garment as an object, the frames it
// was rendered into, and the five chrome blocks a pre-order needs — name, price,
// selection, fit and terms.
//
// The viewer and the stills are independent regions on purpose. A mesh that
// cannot load leaves its region empty and the frames still stand, so the
// surface stays purchasable without a line of text explaining an absence.
//
// The graph the surface serves to machines is emitted from the same release the
// regions render from, and occupies no space. A parity check reads both back
// off the served page.
import { notFound } from 'next/navigation'

import { COLOURWAYS, type Colourway } from '../../../../studio/schema/enums.ts'
import { CAMERAS, MATERIALS } from '../../../../studio/render/job.ts'
import { ldOf, on } from '../../../agent/data.ts'
import { Data } from '../../../agent/ld.tsx'
import { obligationsOf } from '../../../lib/commerce/obligations.ts'
import { held as heldOf, meshOf, release, roll } from '../../../lib/roll.ts'
import { measures, money } from '../../../lib/show.ts'
import { Region, Text, Value } from '../../../ui/atoms.tsx'
import { Art } from '../../../ui/art.tsx'
import { Rail } from '../../../ui/rail.tsx'
import { Scroll } from '../../../ui/scroll.tsx'
import { Select } from '../../../ui/select.tsx'
import { Stills } from '../../../ui/stills.tsx'
import { Viewer } from '../../../ui/viewer.tsx'

export const dynamic = 'force-static'

export const generateStaticParams = async () =>
	roll().flatMap((entry) =>
		entry.drop.colourways.map((colourway) => ({ drop: entry.drop.id, colourway })),
	)

type Params = { readonly params: Promise<{ readonly drop: string; readonly colourway: string }> }

const isColourway = (value: string): value is Colourway =>
	(COLOURWAYS as readonly string[]).includes(value)

const Product = async ({ params }: Params) => {
	const { drop: id, colourway } = await params
	const found = release(id)
	if (found === undefined) notFound()
	if (!isColourway(colourway)) notFound()
	if (!found.drop.colourways.includes(colourway)) notFound()

	const { drop, garment } = found
	const terms = obligationsOf(drop)
	const mesh = meshOf(found)
	const fit = measures(garment.fit).filter((row) => drop.sizes.includes(row.size))

	return (
		<>
			<Rail held={heldOf(roll(), on())?.drop.id} />
			<div className="fold grid px-3" style={{ marginInlineStart: '48px' }}>
			<Data ld={ldOf(drop, colourway, on())} />
			<Scroll />

			<Region
				name="viewer"
				className="sp-7 bd ar-45 clip"
				mesh={mesh}
				state={mesh === undefined ? 'placement' : 'mesh'}
			>
				{mesh === undefined ? (
					<Art release={found} />
				) : (
					<Viewer
						src={`/api/mesh/${drop.garment}`}
						camera={CAMERAS[0]}
						material={MATERIALS[colourway]}
					/>
				)}
			</Region>

			<div className="sp-5 col g-6">
				<Region name="title" className="col g-1">
					<Text rank="title" as="h1" className="up">
						{drop.id}
					</Text>
					<Text rank="micro" className="c-dim up">
						{`${drop.garment} · ${colourway}`}
					</Text>
				</Region>

				<Region name="price" className="col">
					<Value label="price" value={money(drop.price)} />
				</Region>

				<Region name="select">
					<Select handle={drop.id} colourway={colourway} sizes={drop.sizes} />
				</Region>

				<Region name="fit" className="col">
					{fit.map((row) => (
						<Value key={row.size} label={row.size} value={row.value} />
					))}
				</Region>

				<Region name="terms" className="col">
					<Value label="ship by" value={terms.shipBy} />
					<Value label="withdrawal" value={`${terms.withdrawalDays} days`} />
					<Value label="capture" value={terms.capture} />
				</Region>
			</div>

			<Region name="stills" className="sp-7">
				<Stills release={found} colourway={colourway} />
			</Region>
		</div>
		</>
	)
}

export default Product
