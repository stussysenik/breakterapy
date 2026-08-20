// One headless shot. The script drives DevTools directly over its own protocol
// — no automation library, nothing to install, nothing to pay for — and the
// probe travels as its own source text, so what runs in the page is the
// function typechecked in this repo.
//
// This is measurement and nothing else: it opens a target, sets a viewport,
// navigates, reads, and closes. There is no interactive session here, and
// never a screenshot.
import { probe, type Seen } from './probe.ts'
import type { Surface } from './regions.ts'

export type Page = { readonly surface: Surface; readonly path: string }

export type Shot = {
	readonly surface: Surface
	readonly path: string
	readonly seen: Seen
	/** Encoded bytes the surface pulled over the wire. */
	readonly weight: number
	readonly requests: number
}

type Reply = {
	readonly id?: number
	readonly method?: string
	readonly params?: Record<string, unknown>
	readonly result?: unknown
	readonly error?: { readonly message: string }
}

/** Viewport height is fixed; only width is a variable of the fluid range. */
const HEIGHT = 900

/**
 * Resources that finish after the load event still belong to the surface, and a
 * fixed wait counted whichever of them happened to land inside it. The window is
 * now quiet-based: measurement ends after this long with no request finishing,
 * so a chunk that arrives late is counted rather than raced.
 */
const QUIET = 400

/** Hard stop, so a surface that never goes quiet fails on its numbers, not on time. */
const LONGEST = 5_000

const socket = async (url: string): Promise<WebSocket> =>
	new Promise((ok, no) => {
		const ws = new WebSocket(url)
		ws.addEventListener('open', () => ok(ws), { once: true })
		ws.addEventListener('error', () => no(new Error('devtools socket refused')), { once: true })
	})

const version = async (port: number): Promise<{ webSocketDebuggerUrl: string }> => {
	const response = await fetch(`http://127.0.0.1:${port}/json/version`)
	if (!response.ok) throw new Error(`devtools on ${port} answered ${response.status}`)
	return response.json() as Promise<{ webSocketDebuggerUrl: string }>
}

const pause = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms))

export type Session = {
	readonly width: (px: number) => Promise<void>
	readonly offline: (yes: boolean) => Promise<void>
	/**
	 * Weigh a surface as a first visitor does. Both caches answer for free, so
	 * a budget measured through either is a budget that proves nothing.
	 */
	readonly cold: (yes: boolean) => Promise<void>
	/**
	 * Refuse a URL pattern for the rest of the session. The budget weighs a
	 * surface, and the install worker's precache is the next surfaces' bytes
	 * arriving on this one's wire — measured by the offline step instead.
	 */
	readonly block: (patterns: readonly string[]) => Promise<void>
	/** Navigate and read. Weight counts what this navigation pulled. */
	readonly visit: (url: string) => Promise<{ seen: Seen; weight: number; requests: number }>
	readonly reload: () => Promise<{ seen: Seen; weight: number; requests: number }>
	/**
	 * Run a setup script in the page. Its bytes are not weighed: it runs
	 * outside the quiet window of any visit, so the next visit resets the
	 * counters before it navigates. Used to seed the cart so a point of sale
	 * is measured as one.
	 */
	readonly run: (js: string) => Promise<void>
	readonly close: () => Promise<void>
}

export const open = async (port: number): Promise<Session> => {
	const ws = await socket((await version(port)).webSocketDebuggerUrl)

	let id = 0
	const waiting = new Map<number, (reply: Reply) => void>()
	const loaded = new Set<() => void>()
	let weight = 0
	let requests = 0
	let last = 0

	ws.addEventListener('message', (event) => {
		const reply = JSON.parse(String(event.data)) as Reply
		if (reply.id !== undefined) {
			waiting.get(reply.id)?.(reply)
			return
		}
		if (reply.method === 'Page.loadEventFired') for (const fire of [...loaded]) fire()
		if (reply.method === 'Network.loadingFinished') {
			weight += Number(reply.params?.['encodedDataLength'] ?? 0)
			requests += 1
			last = performance.now()
		}
	})

	const send = (method: string, params: unknown = {}, session?: string): Promise<unknown> =>
		new Promise((ok, no) => {
			id += 1
			const at = id
			waiting.set(at, (reply) => {
				waiting.delete(at)
				if (reply.error !== undefined) no(new Error(`${method}: ${reply.error.message}`))
				else ok(reply.result)
			})
			ws.send(JSON.stringify({ id: at, method, params, sessionId: session }))
		})

	const { targetId } = (await send('Target.createTarget', { url: 'about:blank' })) as {
		targetId: string
	}
	const { sessionId } = (await send('Target.attachToTarget', { targetId, flatten: true })) as {
		sessionId: string
	}
	await send('Page.enable', {}, sessionId)
	await send('Network.enable', {}, sessionId)

	const settled = (): Promise<void> =>
		new Promise((ok) => {
			const fire = () => {
				loaded.delete(fire)
				ok()
			}
			loaded.add(fire)
		})

	const source = `(${probe.toString()})()`

	const read = async (): Promise<Seen> => {
		const evaluated = (await send(
			'Runtime.evaluate',
			{ expression: source, returnByValue: true, awaitPromise: true },
			sessionId,
		)) as { result: { value?: Seen }; exceptionDetails?: { text: string } }

		if (evaluated.exceptionDetails !== undefined || evaluated.result.value === undefined) {
			throw new Error('the page did not measure')
		}
		return evaluated.result.value
	}

	/**
	 * One navigation, measured to quiet. Every request that finishes extends the
	 * window, so the figure is what the surface pulled rather than what it pulled
	 * before a stopwatch ran out.
	 */
	const quiet = async (): Promise<void> => {
		const until = performance.now() + LONGEST
		for (;;) {
			const idle = performance.now() - last
			if (idle >= QUIET || performance.now() > until) return
			await pause(QUIET - idle)
		}
	}

	const after = async (go: () => Promise<unknown>) => {
		weight = 0
		requests = 0
		last = performance.now()
		const done = settled()
		await go()
		await done
		await quiet()
		return { seen: await read(), weight, requests }
	}

	return {
		width: async (px) => {
			await send(
				'Emulation.setDeviceMetricsOverride',
				{ width: px, height: HEIGHT, deviceScaleFactor: 1, mobile: false },
				sessionId,
			)
		},
		offline: async (yes) => {
			await send(
				'Network.emulateNetworkConditions',
				{ offline: yes, latency: 0, downloadThroughput: -1, uploadThroughput: -1 },
				sessionId,
			)
		},
		block: async (patterns) => {
			await send('Network.setBlockedURLs', { urls: [...patterns] }, sessionId)
		},
		cold: async (yes) => {
			await send('Network.setCacheDisabled', { cacheDisabled: yes }, sessionId)
			await send('Network.setBypassServiceWorker', { bypass: yes }, sessionId)
		},
		visit: (url) => after(() => send('Page.navigate', { url }, sessionId)),
		reload: () => after(() => send('Page.reload', {}, sessionId)),
		run: async (js) => {
			const evaluated = (await send(
				'Runtime.evaluate',
				{ expression: js, awaitPromise: true },
				sessionId,
			)) as { exceptionDetails?: { text: string } }
			if (evaluated.exceptionDetails !== undefined) {
				throw new Error(`setup script failed: ${evaluated.exceptionDetails.text}`)
			}
		},
		close: async () => {
			await send('Target.closeTarget', { targetId })
			ws.close()
		},
	}
}

/**
 * Every surface at every width. One browser, one target, reused across the
 * whole sample — a fresh target per width would measure a cold layout each
 * time and call the difference a discontinuity.
 */
export const shoot = async (
	port: number,
	base: string,
	pages: readonly Page[],
	widths: readonly number[],
): Promise<readonly Shot[]> => {
	const session = await open(port)
	const shots: Shot[] = []

	for (const width of widths) {
		await session.width(width)
		for (const page of pages) {
			const { seen, weight, requests } = await session.visit(`${base}${page.path}`)
			shots.push({ surface: page.surface, path: page.path, seen, weight, requests })
		}
	}

	await session.close()
	return shots
}
