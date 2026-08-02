// What a frame's identity actually is.
//
// Two identical renders produce different PNG files. Blender writes the date
// and its render time as text chunks, and Cycles writes its own timings with
// no flag that suppresses them, so a file hash reports a difference that no
// pixel carries. Clearing every stamp field removes Blender's; the Cycles ones
// survive, which is why the container is not the artifact.
//
// The pixel stream is: the header that declares the format, and the compressed
// image data. Everything else a PNG carries is provenance, not picture.
import { createHash } from 'node:crypto'

/** Chunks that decide what the image is. Order is the file's, not this list's. */
const PIXELS = new Set(['IHDR', 'IDAT'])

const chunks = (png: Buffer): readonly Buffer[] => {
	const out: Buffer[] = []
	// 8 bytes of signature, then length, type, data, crc — the crc covers the
	// type and data already hashed, so it is not read.
	let at = 8
	while (at + 8 <= png.length) {
		const size = png.readUInt32BE(at)
		const type = png.toString('ascii', at + 4, at + 8)
		if (PIXELS.has(type)) out.push(png.subarray(at + 8, at + 8 + size))
		at += 12 + size
		if (type === 'IEND') break
	}
	return out
}

/** One frame's identity: equal pixels, equal hash, whatever the file says. */
export const hashFrame = (png: Buffer): string =>
	createHash('sha256').update(Buffer.concat([...chunks(png)])).digest('hex')

/**
 * A run's identity, over frames named by the job. Names are hashed with their
 * frames so that renaming a frame is a different run, and the order is the
 * job's so that two runs of one job agree.
 */
export const hashRun = (frames: readonly (readonly [string, Buffer])[]): string => {
	const digest = createHash('sha256')
	for (const [name, png] of frames) digest.update(name).update(hashFrame(png))
	return digest.digest('hex')
}
