// The rendered frames for one colourway. The slots are the job's — two cameras
// per colourway, at the ratio the render is composed for — so the region holds
// its shape whether or not a frame has been produced yet.
import { existsSync } from 'node:fs'

import type { Colourway } from '../../studio/schema/enums.ts'
import type { Release } from '../lib/roll.ts'

export type StillsProps = {
	readonly release: Release
	readonly colourway: Colourway
}

export const Stills = ({ release, colourway }: StillsProps) => {
	const job = release.job
	if (job === undefined) return null

	return (
		<div className="grid">
			{job.frames
				.filter((frame) => frame.name.startsWith(`${colourway}-`))
				.map((frame) => (
					<div key={frame.name} className="sp-6 bd ar-45 clip">
						{existsSync(frame.out) ? (
							<img
								src={`/api/still/${release.drop.id}/${frame.name}`}
								alt=""
								className="fill tall still"
							/>
						) : null}
					</div>
				))}
		</div>
	)
}
