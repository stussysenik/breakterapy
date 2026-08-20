// The one operation sharp runs. Thread count is pinned to one because libvips'
// tiled encodes are not byte-deterministic across concurrency levels — the same
// pipeline at concurrency 1 and 4 produced different bytes in probe, so the pin
// is what the thread-count shots witness. Every value here is fixed: none of it
// is configurable, and none of it is a field of anything.
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import sharp from 'sharp'

import type { CompositeJob } from './job.ts'

export const compose = async (job: CompositeJob): Promise<void> => {
	sharp.concurrency(1)
	mkdirSync(dirname(job.out), { recursive: true })

	const art = sharp(job.img)
		.resize(job.dest[2], job.dest[3], { kernel: 'lanczos3' })
		.pipelineColourspace('rgb16')

	await sharp(job.plate)
		.composite([{ input: await art.toBuffer(), left: job.dest[0], top: job.dest[1] }])
		.resize(job.res[0], job.res[1], { fit: 'cover' })
		.pipelineColourspace('rgb16')
		.avif({ quality: 60, effort: 4, chromaSubsampling: '4:4:4' })
		.toFile(job.out)
}
