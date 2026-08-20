// The MCP surface. Every tool is derived from the registry — this file names no
// command, declares no argument and implements no effect, so a tool cannot
// exist here that the CLI does not also have.
//
// The transport is JSON-RPC over stdio, written out rather than taken as a
// dependency: three methods is less code than the adapter would be, and a
// dependency here would be a second thing to keep in step with the registry.
import { createInterface } from 'node:readline'
import { join } from 'node:path'
import { z } from 'zod'

import { REGISTRY, byName } from '../cmd/registry.ts'
import type { CommandName, Ctx } from '../cmd/command.ts'
import { text } from '../cmd/report.ts'

/** MCP tool names admit no dot, so the registry's name is spelled with an underscore here. */
export const toolName = (name: CommandName): string => name.replace('.', '_')

export type Tool = {
	readonly name: string
	readonly description: string
	readonly inputSchema: Record<string, unknown>
}

export const tools = (): readonly Tool[] =>
	REGISTRY.map((command) => ({
		name: toolName(command.name),
		description: command.about,
		inputSchema: z.toJSONSchema(command.args) as Record<string, unknown>,
	}))

const PROTOCOL = '2025-06-18'

type Request = { readonly id?: number | string; readonly method: string; readonly params?: unknown }

export const call = async (params: unknown, ctx: Ctx): Promise<unknown> => {
	const shape = z.object({ name: z.string(), arguments: z.unknown().optional() }).safeParse(params)
	if (!shape.success) return { content: [{ type: 'text', text: 'tools/call took no tool name' }], isError: true }

	const command = REGISTRY.find((c) => toolName(c.name) === shape.data.name)
	if (!command) return { content: [{ type: 'text', text: `no tool named ${shape.data.name}` }], isError: true }

	const result = await command.run(shape.data.arguments ?? {}, ctx)
	return { content: [{ type: 'text', text: text(result) }], isError: !result.ok }
}

const answer = async (request: Request, ctx: Ctx): Promise<unknown> => {
	switch (request.method) {
		case 'initialize':
			return {
				protocolVersion: PROTOCOL,
				capabilities: { tools: {} },
				serverInfo: { name: 'breakterapy-studio', version: '0.1.0' },
			}
		case 'tools/list':
			return { tools: tools() }
		case 'tools/call':
			return call(request.params, ctx)
		default:
			return undefined
	}
}

export const serve = (ctx: Ctx): void => {
	const stdin = createInterface({ input: process.stdin })

	stdin.on('line', (line) => {
		if (line.trim() === '') return

		let request: Request
		try {
			request = JSON.parse(line) as Request
		} catch {
			return
		}

		// Replies carry the request's id, so an awaited command resolving later
		// than the next line still answers the call that asked.
		void answer(request, ctx).then((result) => {
			// A notification carries no id and takes no reply.
			if (request.id === undefined) return

			const body =
				result === undefined
					? { jsonrpc: '2.0', id: request.id, error: { code: -32601, message: `no method ${request.method}` } }
					: { jsonrpc: '2.0', id: request.id, result }

			process.stdout.write(`${JSON.stringify(body)}\n`)
		})
	})
}

if (process.argv[1] === import.meta.filename) {
	serve({ root: join(import.meta.dirname, '../..') })
}

export { byName }
