// The artwork in its place on the garment. The frame carries the printable
// area's ratio and the inner rectangle carries the placement, both read from
// data — so the composition on screen is the composition that will be printed.
//
// When the artwork file is absent the rectangle still renders. That is the
// structure the drop declares; a stand-in image would replace it with something
// that only looks decided.
import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { ROOT, type Release } from '../lib/roll.ts'

const pct = (fraction: number): string => `${(fraction * 100).toFixed(4)}%`

export const Art = ({ release }: { readonly release: Release }) => {
	const { drop, garment } = release
	const area = garment.printable
	const place = drop.art.place
	const drawn = existsSync(join(ROOT, drop.art.src))

	return (
		<div className="bd clip" style={{ aspectRatio: `${area.w} / ${area.h}`, position: 'relative' }}>
			<div
				className={drawn ? '' : 'bd'}
				style={{
					position: 'absolute',
					insetInlineStart: pct(place.x / area.w),
					insetBlockStart: pct(place.y / area.h),
					inlineSize: pct(place.w / area.w),
					blockSize: pct(place.h / area.h),
				}}
			>
				{drawn ? <img src={`/api/art/${drop.id}`} alt="" className="fill tall still" /> : null}
			</div>
		</div>
	)
}
