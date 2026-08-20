#!/bin/sh
# print-mockup gate. Proves the composite route: job resolution, composition
# determinism, golden hashes, staleness detection, vocabulary boundary, and
# network isolation.
#
# Separate from verify_studio.sh, which proves the drop schema, and from
# verify_render.sh, which proves the Blender route. One summary line states
# one thing, and a composite fault has nothing to do with either.
set -u
cd "$(dirname "$0")/.." || exit 1

if ! out=$(pnpm exec tsc --noEmit 2>&1); then
	printf '%s\n' "$out" >&2
	echo "types do not close" >&2
	exit 1
fi

if ! out=$(node --test "studio/tests/mockup.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "the composite route does not hold" >&2
	exit 1
fi

count=$(node --test "studio/tests/mockup.test.ts" 2>&1 | grep -c '✔')
echo "$count tests passed, composite route held"
