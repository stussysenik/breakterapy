// What one served page looks like, measured in the page. This function is sent
// to the browser as its own source text — it closes over nothing, so it can be
// typechecked here and evaluated there without a build step between.
//
// It measures and reports; every judgment lives in `audit.ts`. A probe that
// decided anything would be a gate running inside the thing it is measuring.

export type Box = { x: number; y: number; w: number; h: number }

export type SeenRegion = {
	name: string
	box: Box
	/** The nearest ancestor region, or null at the top. */
	parent: string | null
	/** The box of the element that contains it. */
	within: Box
	/** Mesh digest, on the region that shows one. */
	mesh: string | null
	/** The state the region declared it resolved, or null where it declares none. */
	state: string | null
	/** Descendants carrying a rank. A region with none renders zero rows. */
	rows: number
	/** Characters of text, whether ranked or not. */
	chars: number
}

export type SeenSection = {
	name: string
	/** The fold the surface declared for this section, px. */
	declared: number
	/** Computed padding-block-start and -end, px. */
	opens: number
	closes: number
	box: Box
}

export type SeenRank = { rank: number; size: number; region: string | null; text: string }

export type SeenString = { region: string; text: string; words: number; ranked: boolean }

export type SeenScroll = {
	/** The mode the surface resolved, or null where nothing interpolates. */
	mode: string | null
	/** Computed `overflow-y` of the two elements that can stop being the scroller. */
	html: string
	body: string
}

export type SeenNav = {
	/** The pages the rail rendered, in served order. */
	pages: string[]
	/** The pages carrying `aria-current`, in served order. */
	current: string[]
}

export type Seen = {
	width: number
	regions: SeenRegion[]
	sections: SeenSection[]
	nav: SeenNav
	scroll: SeenScroll
	ranks: SeenRank[]
	strings: SeenString[]
	/** Elements owning text or pixels with no region above them. */
	loose: string[]
}

export const probe = (): Seen => {
	const SKIP = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'NOSCRIPT', 'HEAD', 'TITLE', 'META', 'LINK'])

	const boxOf = (el: Element): Box => {
		const r = el.getBoundingClientRect()
		return { x: r.x, y: r.y, w: r.width, h: r.height }
	}

	const regionOf = (el: Element): string | null =>
		el.closest('[data-region]')?.getAttribute('data-region') ?? null

	const own = (el: Element): string => {
		let text = ''
		for (const node of el.childNodes) if (node.nodeType === 3) text += node.textContent ?? ''
		return text.trim()
	}

	const regions: SeenRegion[] = []
	for (const el of document.querySelectorAll('[data-region]')) {
		const above = el.parentElement?.closest('[data-region]') ?? null
		regions.push({
			name: el.getAttribute('data-region') ?? '',
			box: boxOf(el),
			parent: above === null ? null : above.getAttribute('data-region'),
			within: boxOf(el.parentElement ?? document.body),
			mesh: el.getAttribute('data-mesh'),
			state: el.getAttribute('data-state'),
			rows: el.querySelectorAll('[data-rank]').length,
			chars: (el.textContent ?? '').trim().length,
		})
	}

	const sections: SeenSection[] = []
	for (const el of document.querySelectorAll('[data-section]')) {
		const style = getComputedStyle(el)
		sections.push({
			name: el.getAttribute('data-section') ?? '',
			declared: Number(el.getAttribute('data-fold')),
			opens: Number.parseFloat(style.paddingBlockStart),
			closes: Number.parseFloat(style.paddingBlockEnd),
			box: boxOf(el),
		})
	}

	const ranks: SeenRank[] = []
	for (const el of document.querySelectorAll('[data-rank]')) {
		ranks.push({
			rank: Number(el.getAttribute('data-rank')),
			size: Number.parseFloat(getComputedStyle(el).fontSize),
			region: regionOf(el),
			text: own(el),
		})
	}

	const strings: SeenString[] = []
	const loose: string[] = []
	for (const el of document.querySelectorAll('body *')) {
		if (SKIP.has(el.tagName)) continue

		const text = own(el)
		const pixels = el instanceof HTMLImageElement || el instanceof HTMLCanvasElement
		if (text === '' && !pixels) continue

		const region = regionOf(el)
		if (region === null) {
			loose.push(text === '' ? el.tagName.toLowerCase() : text)
			continue
		}
		if (text !== '') {
			strings.push({
				region,
				text,
				words: text.split(/\s+/).length,
				ranked: el.closest('[data-rank]') !== null,
			})
		}
	}

	const nav: SeenNav = {
		pages: [...document.querySelectorAll('[data-nav]')].map((el) => el.getAttribute('data-nav') ?? ''),
		current: [...document.querySelectorAll('[data-nav][aria-current="true"]')].map((el) =>
			el.getAttribute('data-nav') ?? '',
		),
	}

	const scroll: SeenScroll = {
		mode: document.documentElement.getAttribute('data-scroll'),
		html: getComputedStyle(document.documentElement).overflowY,
		body: getComputedStyle(document.body).overflowY,
	}

	return { width: window.innerWidth, regions, sections, nav, scroll, ranks, strings, loose }
}
