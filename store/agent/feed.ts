// The product feed. One item per purchasable variant, derived from the same
// parsed drops the surfaces render, so a feed advertising a price the site does
// not honour cannot be produced here — only a stale one can, and that is what
// `drift` measures.
//
// Serialization is one element per line and items are sorted by id, so the
// bytes are stable across regeneration and a stale feed reports as the line
// that moved rather than as a byte offset.
import type { Drop } from '../../studio/schema/drop.ts'
import type { Colourway, Size } from '../../studio/schema/enums.ts'
import { skuOf } from '../lib/commerce/catalog.ts'
import { obligationsOf } from '../lib/commerce/obligations.ts'
import type { Sku } from '../lib/commerce/types.ts'
import { AVAILABILITY, ORIGIN, availabilityOf, decimal, iso } from './data.ts'

/** The feed vocabulary's two states for a run that has not shipped. */
export const STATE = { open: 'preorder', closed: 'out_of_stock' } as const
export type State = (typeof STATE)[keyof typeof STATE]

export type Entry = {
	readonly id: Sku
	readonly title: string
	readonly description: string
	readonly link: string
	readonly image: string
	readonly state: State
	readonly ships: string
	readonly price: string
	readonly colour: Colourway
	readonly size: Size
	/** The colourway every size of this run belongs to. */
	readonly group: string
}

export const entries = (drops: readonly Drop[], date: string): readonly Entry[] =>
	drops
		.flatMap((drop) => {
			const terms = obligationsOf(drop)
			const state =
				availabilityOf(drop.window, date) === AVAILABILITY.open ? STATE.open : STATE.closed

			return drop.colourways.flatMap((colourway) =>
				drop.sizes.map(
					(size): Entry => ({
						id: skuOf(drop, colourway, size),
						title: `${drop.id} ${drop.garment} ${colourway} ${size}`,
						description: drop.story,
						link: `${ORIGIN}/${drop.id}/${colourway}`,
						image: `${ORIGIN}/api/art/${drop.id}`,
						state,
						ships: terms.shipBy,
						price: `${decimal(drop.price)} ${iso(drop.price)}`,
						colour: colourway,
						size,
						group: `${drop.id}-${colourway}`,
					}),
				),
			)
		})
		.sort((a, b) => a.id.localeCompare(b.id))

const esc = (text: string): string =>
	text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const g = (name: string, value: string): string => `<g:${name}>${esc(value)}</g:${name}>`

const item = (entry: Entry): readonly string[] => [
	'<item>',
	g('id', entry.id),
	g('title', entry.title),
	g('description', entry.description),
	g('link', entry.link),
	g('image_link', entry.image),
	g('availability', entry.state),
	g('availability_date', entry.ships),
	g('price', entry.price),
	g('condition', 'new'),
	g('color', entry.colour),
	g('size', entry.size),
	g('item_group_id', entry.group),
	'</item>',
]

export const xml = (held: readonly Entry[]): string =>
	[
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
		'<channel>',
		'<title>breakterapy</title>',
		`<link>${esc(ORIGIN)}</link>`,
		'<description>drops</description>',
		...held.flatMap(item),
		'</channel>',
		'</rss>',
		'',
	].join('\n')

/**
 * What a served feed no longer says. The feed is a pure function of the roll,
 * so freshness is content equality: a drop that changed since the build moves a
 * line, and the pair of lines is the report.
 */
export const drift = (served: string, fresh: string): readonly string[] => {
	if (served === fresh) return []

	const was = served.split('\n')
	const now = fresh.split('\n')
	for (let at = 0; at < Math.max(was.length, now.length); at += 1) {
		if (was[at] === now[at]) continue
		return [`feed line ${at + 1} serves "${was[at] ?? '-'}"; the drops state "${now[at] ?? '-'}"`]
	}
	return []
}
