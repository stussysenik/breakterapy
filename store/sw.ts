// The offline lookbook. Authored in TypeScript like everything else that
// computes; `store/serve.sh` emits it to `store/public/sw.js`, which is build
// output and never authored.
//
// Two policies, and no third. Imagery is immutable once rendered, so it is
// served from cache first and only fetched when the cache misses. A surface is
// served from the network when there is one and from the last copy when there
// is not — which is what makes a drop visited once openable with no connection.
//
// Nothing here caches the cart. An order is the backend's, and a cached copy of
// it would be a second version of the truth.
export {}

declare const self: ServiceWorkerGlobalScope

const CACHE = 'breakterapy-1'
const IMAGERY = /^\/api\/(art|still|mesh|mark)\//

const keep = async (request: Request, response: Response): Promise<Response> => {
	if (response.ok) void (await caches.open(CACHE)).put(request, response.clone())
	return response
}

const first = async (request: Request): Promise<Response> => {
	const held = await caches.match(request)
	return held ?? keep(request, await fetch(request))
}

const live = async (request: Request): Promise<Response> => {
	try {
		return await keep(request, await fetch(request))
	} catch {
		const held = await caches.match(request)
		if (held !== undefined) return held
		throw new Error('offline')
	}
}

self.addEventListener('install', () => {
	void self.skipWaiting()
})

self.addEventListener('activate', (event) => {
	event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', (event) => {
	const request = event.request
	if (request.method !== 'GET') return

	const path = new URL(request.url).pathname
	if (path === '/api/cart') return

	event.respondWith(IMAGERY.test(path) ? first(request) : live(request))
})
