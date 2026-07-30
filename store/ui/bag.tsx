'use client'

// The bag: a noun and a count. It holds no cart of its own — the server's cart
// is the authority, and this reads the line total from it. Offline, the count
// is the last one seen and the control states its own unavailability as a
// value rather than a sentence.
import { useEffect, useState } from 'react'

import { Text } from './atoms.tsx'
import { count, subscribe } from '../lib/bag.ts'

export const Bag = () => {
	const [lines, setLines] = useState(0)
	const [live, setLive] = useState(true)

	useEffect(() => {
		setLive(navigator.onLine)
		const online = () => setLive(true)
		const offline = () => setLive(false)
		addEventListener('online', online)
		addEventListener('offline', offline)
		void count().then(setLines)
		const stop = subscribe(setLines)
		return () => {
			removeEventListener('online', online)
			removeEventListener('offline', offline)
			stop()
		}
	}, [])

	return (
		<a href="/cart" className="row g-2">
			<Text rank="micro" className="c-dim up">
				bag
			</Text>
			<Text rank="meta" className="num">
				{live ? String(lines) : 'offline'}
			</Text>
		</a>
	)
}
