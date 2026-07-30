'use client'

// The cart, as the server holds it. Three regions: the lines, the total, and
// the handoff, which states the obligations before it hands the buyer over.
// Nothing here computes a total, bounds a quantity or works out a ship-by from
// the lines — the cart that comes back is the authority, and a client that
// recomputed any of them would be a second version of the order.
import { useEffect, useState } from 'react'

import type { Cart } from '../lib/commerce/types.ts'
import { checkout, read, set } from '../lib/bag.ts'
import { money } from '../lib/show.ts'
import { Command, Region, Text, Value } from './atoms.tsx'

export const Basket = () => {
	const [cart, setCart] = useState<Cart | undefined>(undefined)
	const [live, setLive] = useState(true)

	useEffect(() => {
		setLive(navigator.onLine)
		const online = () => setLive(true)
		const offline = () => setLive(false)
		addEventListener('online', online)
		addEventListener('offline', offline)
		void read()
			.then(setCart)
			.catch(() => setCart(undefined))
		return () => {
			removeEventListener('online', online)
			removeEventListener('offline', offline)
		}
	}, [])

	const lines = cart?.lines ?? []

	return (
		<div className="grid px-3">
			<Region name="lines" className="sp-8 col">
				{lines.map((line) => (
					<div key={line.sku} className="row between h-3 bd-b">
						<Text rank="meta" className="up">
							{line.sku}
						</Text>
						<div className="row g-2">
							<Command
								label="remove"
								disabled={!live}
								onClick={() => void set(line.sku, line.qty - 1).then(setCart)}
							/>
							<Text rank="meta" className="num">
								{String(line.qty)}
							</Text>
							<Command
								label="add"
								disabled={!live}
								onClick={() => void set(line.sku, line.qty + 1).then(setCart)}
							/>
							<Text rank="meta" className="num">
								{money(line.price)}
							</Text>
						</div>
					</div>
				))}
			</Region>

			<div className="sp-4 col g-3">
				<Region name="total" className="col">
					<Value label="total" value={cart === undefined ? '—' : money(cart.total)} />
				</Region>

				<Region name="checkout" className="col g-3">
					<Value label="ship by" value={cart?.terms?.shipBy ?? '—'} />
					<Value
						label="withdrawal"
						value={cart?.terms === undefined ? '—' : `${cart.terms.withdrawalDays} days`}
					/>
					<Command
						label={live ? 'checkout' : 'offline'}
						disabled={!live || lines.length === 0}
						onClick={() => {
							void checkout().then((url) => {
								location.href = url
							})
						}}
					/>
				</Region>
			</div>
		</div>
	)
}
