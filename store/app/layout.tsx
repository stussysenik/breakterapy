// The shell. Font preloading and the install prompt. The mark and the rail are
// per-surface — see page.tsx and [drop]/[colourway]/page.tsx.
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { ROOT } from '../lib/roll.ts'
import { has } from '../ds/inputs.ts'
import { TONES, tone } from '../ds/scale.ts'
import { Install } from '../ui/install.tsx'

import './base.css'

export const metadata: Metadata = {
	title: 'breakterapy',
	manifest: '/manifest.webmanifest',
	icons: '/api/mark',
}

export const viewport: Viewport = { themeColor: tone(TONES[0]) }

// A face is fetched by the stylesheet, which the browser only reaches after the
// CSS parses. Preloading moves both into the first round trip, so type arrives
// with the first paint rather than swapping in under it. Declared inputs, so
// each link exists only when its file does.
const Faces = () => (
	<>
		{has(ROOT, 'family') ? (
			<link rel="preload" href="/api/face/text" as="font" type="font/woff2" crossOrigin="anonymous" />
		) : null}
		{has(ROOT, 'mono') ? (
			<link rel="preload" href="/api/face/num" as="font" type="font/woff2" crossOrigin="anonymous" />
		) : null}
	</>
)

const Layout = ({ children }: { readonly children: ReactNode }) => (
	<html lang="en">
		<head>
			<Faces />
		</head>
		<body>
			{children}
			<Install />
		</body>
	</html>
)

export default Layout
