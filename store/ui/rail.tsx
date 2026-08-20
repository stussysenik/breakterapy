'use client'

import { usePathname } from 'next/navigation'

import { NAV, type PageName } from '../ds/sections.ts'
import { count } from '../lib/bag.ts'
import { Region, Text } from './atoms.tsx'
import { useEffect, useState } from 'react'

const LABELS: Record<PageName, string> = {
	drop: 'Drop',
	seasons: 'Seasons',
	artifacts: 'Artifacts',
}

const GLYPHS: Record<PageName, string> = {
	drop: '◆',
	seasons: '◉',
	artifacts: '◇',
}

/**
 * The page the pathname names, when it names one. The landing names none — the
 * mark links home, so the landing is not a row.
 */
const pageOf = (pathname: string): PageName | undefined => {
	if (pathname === '/' || pathname === '') return undefined
	if (pathname.startsWith('/seasons')) return 'seasons'
	if (pathname.startsWith('/artifacts')) return 'artifacts'
	return 'drop'
}

export const Rail = ({ held }: { readonly held?: string | undefined }) => {
	const [lines, setLines] = useState(0)
	const [live, setLive] = useState(true)
	const pathname = usePathname()
	const current = pageOf(pathname)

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
				<a href="/" className="row g-1 h-3 px-1 r-2" aria-label="home">
					<Text rank="micro">◈</Text>
				</a>
				{NAV.map((name) => (
					<a
						key={name}
						href={name === 'drop' ? `/${held ?? ''}` : `/${name}`}
						data-nav={name}
						data-position={NAV.indexOf(name)}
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
