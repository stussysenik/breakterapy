'use client'

import { useEffect, useState } from 'react'

import { SECTIONS, position, type SectionName } from '../ds/sections.ts'
import { count } from '../lib/bag.ts'
import { Region, Text } from './atoms.tsx'

const LABELS: Record<SectionName, string> = {
	loading: 'Intro',
	mark: 'Mark',
	drop: 'Drop',
	roll: 'Seasons',
	artifacts: 'Artifacts',
}

const GLYPHS: Record<SectionName, string> = {
	loading: '○',
	mark: '◈',
	drop: '◆',
	roll: '◉',
	artifacts: '◇',
}

export const Rail = () => {
	const [lines, setLines] = useState(0)
	const [live, setLive] = useState(true)
	const [current, setCurrent] = useState<SectionName>(SECTIONS[0])

	useEffect(() => {
		setLive(navigator.onLine)
		const online = () => setLive(true)
		const offline = () => setLive(false)
		addEventListener('online', online)
		addEventListener('offline', offline)
		void count().then(setLines)
		return () => {
			removeEventListener('online', online)
			removeEventListener('offline', offline)
		}
	}, [])

	useEffect(() => {
		const targets = document.querySelectorAll('[data-section]')
		const obs = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						const name = entry.target.getAttribute('data-section')
						if (name !== null && (SECTIONS as readonly string[]).includes(name)) {
							setCurrent(name as SectionName)
						}
					}
				}
			},
			{ threshold: 0.5 },
		)
		for (const target of targets) obs.observe(target)
		return () => obs.disconnect()
	}, [])

	return (
		<Region name="rail">
		<nav
			style={{
				position: 'fixed',
				insetInlineStart: 0,
				insetBlockStart: 0,
				inlineSize: 'var(--s-6)',
				blockSize: '100dvh',
				backgroundColor: 'var(--c-panel)',
				borderInlineEnd: 'var(--hair) solid var(--c-line)',
				zIndex: 100,
			}}
			className="col"
		>
			<div className="col g-0 py-2 px-1" style={{ flex: 1 }}>
				{SECTIONS.map((name) => (
					<a
						key={name}
						href={`#${name}`}
						aria-current={current === name ? 'true' : undefined}
						className="row g-1 h-3 px-1 r-2"
						style={
							current === name
								? { backgroundColor: 'var(--c-fg)', color: 'var(--c-bg)' }
								: undefined
						}
					>
						<Text rank="micro">{GLYPHS[name]}</Text>
						<Text rank="micro" className="c-dim up">
							{LABELS[name]}
						</Text>
					</a>
				))}
			</div>

			<div className="col g-0 py-2 px-1 bd-t">
				<div className="row g-1 h-3 px-1">
					<Text rank="micro" className="c-dim up">
						bag
					</Text>
					<Text rank="meta" className="num">
						{live ? String(lines) : '—'}
					</Text>
				</div>
				<a href="/cart" className="row g-1 h-3 px-1 r-2">
					<Text rank="micro" className="c-dim up">
						Cart
					</Text>
				</a>
			</div>
		</nav>
		</Region>
	)
}
