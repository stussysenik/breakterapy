// The install manifest. Its icon is the wordmark, which is a required input the
// system does not author — absent, the manifest carries no icon and the
// storefront is not installable. That is the intended consequence: a generated
// stand-in icon would make the PWA gate pass with nothing decided behind it.
import type { MetadataRoute } from 'next'

import { has } from '../ds/inputs.ts'
import { TONES, tone } from '../ds/scale.ts'
import { ROOT } from '../lib/roll.ts'

const Manifest = (): MetadataRoute.Manifest => ({
	name: 'breakterapy',
	short_name: 'breakterapy',
	start_url: '/',
	display: 'standalone',
	background_color: tone(TONES[0]),
	theme_color: tone(TONES[0]),
	icons: has(ROOT, 'wordmark')
		? [{ src: '/api/mark', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
		: [],
})

export default Manifest
