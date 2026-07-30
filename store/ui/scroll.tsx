'use client'

// Interpolated scroll, on editorial surfaces only. The document stays the
// scroller: the wheel sets a target and each frame closes a fraction of the
// distance through `scrollTo`, so the scrollbar, the keyboard, the focus ring
// and anchor navigation are the browser's own and are never reimplemented here.
//
// Only the wheel is intercepted. A key, a scrollbar drag, a focus jump and a
// hash link all move the page natively, and the native position becomes the new
// target rather than something to correct — the two never fight over a frame.
//
// Nothing is rendered. The component exists for its effect, and it marks the
// document with the mode it resolved so the layout gate can read which surfaces
// interpolate and which do not.
import { useEffect } from 'react'

/** Fraction of the remaining distance covered per frame. */
const EASE = 0.12

/** Below this the target is reached; a smaller residue is a subpixel loop. */
const ARRIVED = 0.5

/** A line of wheel delta, in px. Firefox reports lines, Chromium reports px. */
const LINE = 16

const distance = (event: WheelEvent): number => {
	if (event.deltaMode === 1) return event.deltaY * LINE
	if (event.deltaMode === 2) return event.deltaY * innerHeight
	return event.deltaY
}

export const Scroll = () => {
	useEffect(() => {
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
		document.documentElement.dataset['scroll'] = reduced ? 'reduced' : 'on'
		if (reduced) return () => delete document.documentElement.dataset['scroll']

		let target = scrollY
		let frame = 0

		const step = () => {
			const left = target - scrollY
			if (Math.abs(left) < ARRIVED) {
				frame = 0
				return
			}
			scrollTo(0, scrollY + left * EASE)
			frame = requestAnimationFrame(step)
		}

		const wheel = (event: WheelEvent) => {
			// A pinch is a zoom, and a horizontal wheel is not this axis.
			if (event.ctrlKey || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return
			event.preventDefault()
			const limit = document.documentElement.scrollHeight - innerHeight
			target = Math.min(Math.max(0, target + distance(event)), Math.max(0, limit))
			if (frame === 0) frame = requestAnimationFrame(step)
		}

		const native = () => {
			if (frame === 0) target = scrollY
		}

		addEventListener('wheel', wheel, { passive: false })
		addEventListener('scroll', native, { passive: true })

		return () => {
			removeEventListener('wheel', wheel)
			removeEventListener('scroll', native)
			if (frame !== 0) cancelAnimationFrame(frame)
			delete document.documentElement.dataset['scroll']
		}
	}, [])

	return null
}
