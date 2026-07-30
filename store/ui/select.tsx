'use client'

// Size, then add. The sku is composed the same way the catalog composes it, so
// the string the control sends is the string the backend published.
//
// Offline, the add control states what is true now — a value, not a sentence —
// and stays disabled. The size buttons keep working, because choosing a size
// asks nothing of the network.
import { useEffect, useState } from 'react'

import type { Colourway, Size } from '../../studio/schema/enums.ts'
import type { Sku } from '../lib/commerce/types.ts'
import { set } from '../lib/bag.ts'
import { Command } from './atoms.tsx'

export type SelectProps = {
	readonly handle: string
	readonly colourway: Colourway
	readonly sizes: readonly Size[]
}

export const Select = ({ handle, colourway, sizes }: SelectProps) => {
	const [chosen, setChosen] = useState<Size | undefined>(undefined)
	const [live, setLive] = useState(true)

	useEffect(() => {
		setLive(navigator.onLine)
		const online = () => setLive(true)
		const offline = () => setLive(false)
		addEventListener('online', online)
		addEventListener('offline', offline)
		return () => {
			removeEventListener('online', online)
			removeEventListener('offline', offline)
		}
	}, [])

	const add = () => {
		if (chosen === undefined) return
		void set(`${handle}-${colourway}-${chosen}` as Sku, 1)
	}

	return (
		<div className="col g-2">
			<div className="row g-1 wrap">
				{sizes.map((size) => (
					<Command key={size} label={size} on={size === chosen} onClick={() => setChosen(size)} />
				))}
			</div>
			<Command label={live ? 'add' : 'offline'} disabled={!live || chosen === undefined} onClick={add} />
		</div>
	)
}
