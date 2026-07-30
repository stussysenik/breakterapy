#!/bin/sh
# studio-authoring gate. Proves one registry yields both surfaces, that a
# command reaches no effect with a gate unrun, and that publication refuses
# while a colourway is unrendered.
#
# Separate from verify_studio.sh, which proves the schema: one summary line
# states one thing, and a command fault has nothing to do with the drop type.
set -u
cd "$(dirname "$0")/.." || exit 1

fixtures=studio/tests/dirty/cmd
dirty=$(ls "$fixtures"/*.ts 2>/dev/null | wc -l | tr -d ' ')
[ "$dirty" -gt 0 ] || { echo "no dirty fixtures" >&2; exit 1; }

if ! out=$(pnpm exec tsc --noEmit 2>&1); then
	printf '%s\n' "$out" >&2
	echo "types do not close" >&2
	exit 1
fi

if ! out=$(node --test "studio/tests/studio.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "the registry or a refusal does not hold" >&2
	exit 1
fi

verbs=$(node studio/cmd/cli.ts | grep -c '^  [a-z]')
tools=$(printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' \
	| node studio/mcp/server.ts \
	| node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.stdout.write(String(JSON.parse(s).result.tools.length)))")

[ "$verbs" = "$tools" ] || { echo "$verbs verbs, $tools tools" >&2; exit 1; }

echo "$verbs commands on both surfaces, $dirty dirty refused, publication gated"
