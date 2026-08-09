#!/bin/sh
# commerce-adapter gate. Proves the seam swaps, the projection is one-way, and
# no served surface holds a vendor import or a card field. Runs against the
# fixture adapter, so it needs no account and no paid plan.
# Prints one summary line on success; detail goes to stderr on failure.
set -u
cd "$(dirname "$0")/.." || exit 1

fixtures=store/tests/dirty
dirty=$(find "$fixtures" -maxdepth 1 -type f 2>/dev/null | wc -l | tr -d ' ')
[ "$dirty" -gt 0 ] || { echo "no dirty fixtures" >&2; exit 1; }

if ! out=$(pnpm exec tsc --noEmit 2>&1); then
	printf '%s\n' "$out" >&2
	echo "types do not close" >&2
	exit 1
fi

if ! out=$(node --test "store/tests/commerce.test.ts" "store/tests/stripe.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "the seam does not hold" >&2
	exit 1
fi

echo "$dirty dirty refused, one-way projection, obligations stated, seam swapped; live capture unproven"
