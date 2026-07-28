// Relations a type cannot express. Each returns the measurements it compared,
// so a refusal is actionable without opening the drop.
import type { DropShape } from './drop.ts'
import type { Garment } from './garment.ts'
import type { Refusal } from './refusal.ts'

const DAY = 86_400_000

const day = (iso: string): number => Date.parse(`${iso}T00:00:00Z`)
const iso = (ms: number): string => new Date(ms).toISOString().slice(0, 10)

export const crossFieldRefusals = (drop: DropShape, garment: Garment): readonly Refusal[] => {
	const out: Refusal[] = []

	if (day(drop.window.opens) >= day(drop.window.closes)) {
		out.push({
			path: 'window',
			rule: 'order',
			detail: `opens ${drop.window.opens} is not earlier than closes ${drop.window.closes}`,
		})
	}

	const earliest = day(drop.window.closes) + drop.make.leadDays * DAY
	if (day(drop.make.shipBy) < earliest) {
		out.push({
			path: 'make.shipBy',
			rule: 'lead',
			detail: `shipBy ${drop.make.shipBy} precedes closes ${drop.window.closes} plus ${drop.make.leadDays} lead days; earliest satisfiable is ${iso(earliest)}`,
		})
	}

	const floor = Math.ceil(drop.make.unitCost * drop.make.marginFloor)
	if (drop.price.amount < floor) {
		out.push({
			path: 'price.amount',
			rule: 'floor',
			detail: `${drop.price.amount} is below the margin floor ${floor} (unitCost ${drop.make.unitCost} times ${drop.make.marginFloor})`,
		})
	}

	const { x, y, w, h } = drop.art.place
	const { printable } = garment
	if (x + w > printable.w || y + h > printable.h) {
		out.push({
			path: 'art.place',
			rule: 'printable',
			detail: `placement reaches ${x + w}x${y + h}mm, printable area of ${garment.id} is ${printable.w}x${printable.h}mm`,
		})
	}

	drop.colourways.forEach((colourway, index) => {
		if (!garment.materials.includes(colourway)) {
			out.push({
				path: `colourways[${index}]`,
				rule: 'material',
				detail: `${colourway} is absent from the ${garment.id} material set (${garment.materials.join(', ')})`,
			})
		}
	})

	return out
}
