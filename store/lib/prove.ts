import { join } from 'node:path'

import { SEASONS, type SeasonCode } from '../../studio/schema/enums.ts'
import { on } from '../agent/data.ts'
import { drift, entries, xml } from '../agent/feed.ts'
import { graphOf, mismatches } from '../agent/parity.ts'
import { open, type Shot } from '../ds/measure.ts'
import { faults } from '../ds/routes.ts'
import { unbacked, type Surface } from '../ds/regions.ts'
import { obligationsOf, unstated } from './commerce/obligations.ts'
import { skuOf } from './commerce/catalog.ts'
import { over } from './budget.ts'
import { held as heldOf, ROOT, roll } from './roll.ts'

const WIDTH = 1200

const GROUP = /data-season="([a-z0-9]+)"\s+data-state="(open|closed)"/g

const groupsOf = (html: string): readonly string[] =>
	[...html.matchAll(GROUP)].map((held) => `${held[1]} ${held[2]}`)

const expected = (date: string): readonly string[] => {
	const closed = new Map<string, boolean>()
	for (const { drop } of roll()) {
		const name = drop.id.slice(0, drop.id.indexOf('-'))
		closed.set(name, (closed.get(name) ?? true) && drop.window.closes < date)
	}

	const key = (name: string): number =>
		Number(name.slice(2)) * SEASONS.length + SEASONS.indexOf(name.slice(0, 2) as SeasonCode)

	return [...closed.entries()]
		.sort((a, b) => key(b[0]) - key(a[0]))
		.map(([name, shut]) => `${name} ${shut ? 'closed' : 'open'}`)
}

type Manifest = { readonly icons?: readonly unknown[] }

const manifest = async (base: string): Promise<readonly string[]> => {
	const response = await fetch(`${base}/manifest.webmanifest`)
	if (!response.ok) return [`manifest answered ${response.status}`]

	const held = (await response.json()) as Manifest
	return (held.icons?.length ?? 0) > 0 ? [] : ['manifest carries no icon, so nothing installs']
}

const report = async (port: number, base: string): Promise<number> => {
	const broken: string[] = []

	for (const fault of faults(join(ROOT, 'store', 'app'))) {
		broken.push(`${fault.rule} ${fault.detail}`)
	}
	for (const region of unbacked()) {
		broken.push(`field ${region.surface}/${region.region} has no drop field behind it`)
	}
	broken.push(...(await manifest(base)))

	const held = heldOf(roll(), on())
	const session = await open(port)
	await session.width(WIDTH)
	await session.cold(true)
	await session.block(['*/sw.js'])

	const measured: string[] = []
	const surfaces: readonly (readonly [Surface, string])[] =
		held === undefined
			? [
					['one', '/'],
					['seasons', '/seasons'],
					['artifacts', '/artifacts'],
					['cart', '/cart'],
				]
			: [
					['one', '/'],
					['drop', `/${held.drop.id}`],
					['seasons', '/seasons'],
					['artifacts', '/artifacts'],
					['product', `/${held.drop.id}/${held.drop.colourways[0]}`],
					['cart', '/cart'],
				]

	const terms = held === undefined ? undefined : obligationsOf(held.drop)

	/**
	 * The cart is a point of sale only once it holds an order, and the
	 * obligation law names the surface a buyer is handed to checkout on. A
	 * fresh visitor's cart is empty and honestly states no terms, so the gate
	 * seeds a line first: the visit that is weighed is the surface the law
	 * addresses. The minting visit that runs the setup is never weighed.
	 */
	if (held !== undefined) {
		await session.visit(`${base}/cart`)
		// The schema refuses an empty array (drop.ts min(1)), so the first
		// entry cannot be absent; the type does not know that law.
		const sku = skuOf(held.drop, held.drop.colourways[0]!, held.drop.sizes[0]!)
		await session.run(
			`(async () => { ` +
				`const id = localStorage.getItem('cart.id'); ` +
				`if (id === null) throw new Error('no cart was minted'); ` +
				`await fetch('/api/cart', { method: 'POST', headers: { 'content-type': 'application/json' }, ` +
				`body: JSON.stringify({ op: 'set', id, sku: ${JSON.stringify(sku)}, qty: 1 }) }) ` +
				`})()`,
		)
	}

	let product: Shot | undefined
	for (const [name, path] of surfaces) {
		const { seen, weight, requests } = await session.visit(`${base}${path}`)
		const shot: Shot = { surface: name, path, seen, weight, requests }
		measured.push(`${name} ${weight}B ${requests}r`)
		broken.push(...over(name, weight, requests))
		if (name === 'product') product = shot

		if (terms === undefined) continue
		for (const fault of unstated(shot, terms)) {
			broken.push(`${fault.surface}/${fault.region} ${fault.duty}: ${fault.detail}`)
		}
	}

	const indexed = await fetch(`${base}/seasons`)
	const shown = groupsOf(await indexed.text())
	const grouped = expected(on())
	if (shown.join(', ') !== grouped.join(', ')) {
		broken.push(`season index serves "${shown.join(', ')}"; the roll groups "${grouped.join(', ')}"`)
	}

	let legible = 'skipped, no release'
	if (held !== undefined && product !== undefined) {
		const date = on()
		const page = await fetch(`${base}${product.path}`)
		const ld = graphOf(await page.text())

		if (ld === undefined) {
			broken.push('the product surface serves no structured data')
		} else {
			for (const gap of mismatches(held.drop, ld, product, date)) {
				broken.push(`parity ${gap.field}: emitted ${gap.emitted}; rendered ${gap.rendered}`)
			}
		}

		const served = await fetch(`${base}/feed.xml`)
		if (!served.ok) {
			broken.push(`the feed answered ${served.status}`)
		} else {
			broken.push(
				...drift(
					await served.text(),
					xml(entries(roll().map((entry) => entry.drop), date)),
				),
			)
		}

		legible = `${ld?.offers.length ?? 0} offers stated, feed fresh`
	}

	let offline = 'skipped, no release'
	if (held !== undefined) {
		await session.block([])
		await session.cold(false)
		const path = `${base}/`
		await session.visit(path)
		await session.reload()
		await session.offline(true)
		const { seen } = await session.reload()
		await session.offline(false)

		if (seen.regions.length === 0) {
			broken.push('offline the one surface renders no region')
		}
		if (seen.loose.length > 0) {
			broken.push(`offline the one surface says "${seen.loose[0]}"`)
		}
		offline = `${seen.regions.length} regions from cache`
	}

	await session.close()

	if (broken.length > 0) {
		for (const line of broken) console.error(line)
		return 1
	}

	const stated = terms === undefined ? 'skipped, no release' : 'product states both'
	console.log(
		`${measured.length} surfaces, ${measured.join(', ')} under budget, obligations ${stated}, offline ${offline}, agent ${legible}, seasons ${shown.length} grouped`,
	)
	return 0
}

if (process.argv[1] !== undefined && process.argv[1].endsWith('prove.ts')) {
	process.exitCode = await report(Number(process.argv[2] ?? 0), process.argv[3] ?? '')
}