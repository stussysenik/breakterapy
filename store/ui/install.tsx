'use client'

// Registers the offline lookbook. It renders nothing, so it adds no element for
// the layout gate to find outside a region.
import { useEffect } from 'react'

export const Install = () => {
	useEffect(() => {
		if (!('serviceWorker' in navigator)) return
		void navigator.serviceWorker.register('/sw.js', { type: 'module' })
	}, [])

	return null
}
