// The one media read the schema makes: a print master's pixel dimensions, from
// the AVIF container alone. The container is walked rather than decoded,
// because the parse boundary must not need a codec library — the same walk
// serves the techpack provenance gate, and `drop.test.ts` proves it against
// sharp's own read on every fixture the tree holds.
const boxes = (buf: Buffer, start: number, end: number): readonly { type: string; start: number; end: number }[] => {
	const out: { type: string; start: number; end: number }[] = []
	let at = start
	while (at + 8 <= end) {
		const size = buf.readUInt32BE(at)
		const type = buf.toString('latin1', at + 4, at + 8)
		const head = size === 1 ? 16 : 8
		const body = size === 1 ? Number(buf.readBigUInt64BE(at + 8)) : size
		if (body < head) break
		out.push({ type, start: at + head, end: at + body })
		at += body
	}
	return out
}

/** Pixel dimensions from the `ispe` property of the AVIF container, or `undefined` if none reads. */
export const avifSize = (buf: Buffer): readonly [width: number, height: number] | undefined => {
	for (const top of boxes(buf, 0, buf.length)) {
		if (top.type !== 'meta') continue
		// `meta` is a full box: its version and flags precede its children.
		for (const m of boxes(buf, top.start + 4, top.end)) {
			if (m.type !== 'iprp') continue
			for (const p of boxes(buf, m.start, m.end)) {
				if (p.type !== 'ipco') continue
				for (const c of boxes(buf, p.start, p.end)) {
					if (c.type !== 'ispe') continue
					// A full box: version and flags occupy the first four bytes of the body.
					return [buf.readUInt32BE(c.start + 4), buf.readUInt32BE(c.start + 8)]
				}
			}
		}
	}
	return undefined
}
