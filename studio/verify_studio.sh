#!/bin/sh
# drop-schema gate. Proves the closed type compiles shut, every clean fixture
# parses, and every dirty fixture is refused at the path its filename declares.
# Prints one summary line on success; detail goes to stderr on failure.
set -u
cd "$(dirname "$0")/.." || exit 1

fixtures=studio/tests/fixtures
clean=$(ls "$fixtures"/clean/*.json 2>/dev/null | wc -l | tr -d ' ')
dirty=$(ls "$fixtures"/dirty/*.json 2>/dev/null | wc -l | tr -d ' ')

[ "$clean" -gt 0 ] || { echo "no clean fixtures" >&2; exit 1; }
[ "$dirty" -gt 0 ] || { echo "no dirty fixtures" >&2; exit 1; }

if ! out=$(pnpm exec tsc --noEmit 2>&1); then
	printf '%s\n' "$out" >&2
	echo "types do not close" >&2
	exit 1
fi

if ! out=$(node --test "studio/tests/drop.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "fixtures do not hold" >&2
	exit 1
fi

echo "$clean clean parse, $dirty dirty refused, types closed"
