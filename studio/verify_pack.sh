#!/bin/sh
# techpack gate. Proves a bundle traces every field to a source, that quantities
# come from cleared orders alone, that a short run refuses, and that two runs
# from the same inputs produce the same bytes.
#
# Separate from verify_studio.sh, which proves the schema, and from
# verify_cmd.sh, which proves the command set. One summary line states one
# thing, and a bundle fault has nothing to do with either.
#
# The tree is fixtures: no drop is approved, no maker is named, and Q3 is open.
set -u
cd "$(dirname "$0")/.." || exit 1

drop=aw26-catharsis
fixtures=studio/tests/dirty/pack
dirty=$(ls "$fixtures"/*.json 2>/dev/null | wc -l | tr -d ' ')
[ "$dirty" -gt 0 ] || { echo "no dirty fixtures" >&2; exit 1; }

if ! out=$(pnpm exec tsc --noEmit 2>&1); then
	printf '%s\n' "$out" >&2
	echo "types do not close" >&2
	exit 1
fi

if ! out=$(node --test "studio/tests/techpack.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "a bundle refusal or a provenance check does not hold" >&2
	exit 1
fi

# A tree carrying one drop, its garment, a recorded quote and a cleared record.
tree() {
	dir=$(mktemp -d)
	mkdir -p "$dir/drops" "$dir/art"
	cp -R studio/tests/fixtures/garments "$dir/garments"
	cp "studio/tests/fixtures/clean/$drop.json" "$dir/drops/"
	cp art/catharsis-master.avif "$dir/art/"
	cp studio/tests/fixtures/orders.json "$dir/drops/orders.json"
	cp studio/tests/fixtures/makers.json "$dir/drops/makers.json"
	echo "$dir"
}

one=$(tree)
two=$(tree)
trap 'rm -rf "$one" "$two"' EXIT

if ! summary=$(node studio/techpack/pack.ts "$one" "$drop" 2>&1); then
	printf '%s\n' "$summary" >&2
	echo "the fixture tree produced no bundle" >&2
	exit 1
fi

node studio/techpack/pack.ts "$two" "$drop" >/dev/null 2>&1
if ! cmp -s "$one/bin/pack/$drop/bundle.json" "$two/bin/pack/$drop/bundle.json"; then
	echo "two runs of the same inputs produced different bytes" >&2
	exit 1
fi

# The measured refusal: the same tree with a record that clears below the minimum.
cp "$fixtures/orders--short.json" "$one/drops/orders.json"
if short=$(node studio/techpack/pack.ts "$one" "$drop" 2>&1); then
	printf '%s\n' "$short" >&2
	echo "a short run produced a bundle" >&2
	exit 1
fi
case "$short" in
	*"short 12"*) ;;
	*) printf '%s\n' "$short" >&2; echo "the shortfall was not reported" >&2; exit 1 ;;
esac

echo "$summary, $dirty dirty refused, resend byte-identical"
