#!/bin/sh
# face-system refusals. A raw value cannot reach a surface: no hex literal, no
# space or control dimension off the lattice, no type size that is not drawn
# from a rank. It also refuses a rule set that no longer matches the token
# source, because a stale projection is a second source of truth.
#
# Structure only. Nothing here judges appearance.
# Prints one summary line on success; detail goes to stderr on failure.
set -u
cd "$(dirname "$0")/.." || exit 1

fixtures=store/tests/dirty/face
dirty=$(ls "$fixtures"/* 2>/dev/null | wc -l | tr -d ' ')
[ "$dirty" -gt 0 ] || { echo "no dirty fixtures" >&2; exit 1; }

if ! out=$(pnpm exec tsc --noEmit 2>&1); then
	printf '%s\n' "$out" >&2
	echo "types do not close" >&2
	exit 1
fi

if ! out=$(node --test "store/tests/face.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "the scale or its refusals do not hold" >&2
	exit 1
fi

if node store/ds/lint.ts "$fixtures" >/dev/null 2>&1; then
	echo "dirty fixtures reached a surface unrefused" >&2
	exit 1
fi

if ! out=$(node store/ds/lint.ts store 2>&1); then
	printf '%s\n' "$out" >&2
	exit 1
fi

echo "$dirty dirty refused, $out; appearance unproven"
