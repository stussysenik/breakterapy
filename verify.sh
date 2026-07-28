#!/bin/sh
# Cumulative gate runner. Each gate prints what it proved; the tail prints what nothing here proves.
# sh orchestrates: run a thing, check its exit code. No data structures.
set -u
cd "$(dirname "$0")" || exit 1

pass=0
fail=0
ok()  { printf '  %-10s pass  %s\n' "$1" "$2"; pass=$((pass + 1)); }
bad() { printf '  %-10s FAIL  %s\n' "$1" "$2"; fail=$((fail + 1)); }

printf 'gates\n'

# layout - every file the working agreement names exists
missing=''
for f in CLAUDE.md DOCS/BREAKTERAPY.mdx DOCS/DECISIONS.md DOCS/READINGS.md \
         tasks/state.md tasks/lessons.md tasks/session.log verify.sh status.sh; do
	[ -f "$f" ] || missing="$missing $f"
done
if [ -z "$missing" ]; then
	ok layout "9 named files present"
else
	bad layout "missing:$missing"
fi

# ledger - every decision row carries a legal status
rows=$(grep -cE '^\| D[0-9]+ \|' DOCS/DECISIONS.md)
illegal=$(grep -E '^\| D[0-9]+ \|' DOCS/DECISIONS.md | grep -cvE '\| (proposed|contested|agreed) \|')
if [ "$rows" -gt 0 ] && [ "$illegal" -eq 0 ]; then
	ok ledger "$rows decisions, every status legal"
else
	bad ledger "$illegal of $rows rows carry an illegal status"
fi

# registry - root scripts sit on the fixed registry
extra=$(ls ./*.sh 2>/dev/null | sed 's|^\./||' | grep -vE '^(verify|status)\.sh$' | tr '\n' ' ')
if [ -z "$extra" ]; then
	ok registry "root scripts on registry"
else
	bad registry "off-registry: $extra"
fi

# openspec - every change validates strictly
changes=$(find openspec/changes -mindepth 1 -maxdepth 1 -type d ! -name archive -exec basename {} \; | sort)
invalid=''
n=0
for c in $changes; do
	n=$((n + 1))
	openspec validate "$c" --strict 2>&1 | grep -q "is valid" || invalid="$invalid $c"
done
if [ -n "$changes" ] && [ -z "$invalid" ]; then
	ok openspec "$n changes valid --strict"
else
	bad openspec "invalid:$invalid"
fi

# drop - the schema gate proves itself and reports what it proved
if out=$(studio/verify_studio.sh 2>/dev/null); then
	ok drop "$out"
else
	bad drop "$(studio/verify_studio.sh 2>&1 >/dev/null | tail -1)"
fi

# commerce - the vendor seam proves itself against the fixture adapter
if out=$(store/verify_store.sh 2>/dev/null); then
	ok commerce "$out"
else
	bad commerce "$(store/verify_store.sh 2>&1 >/dev/null | tail -1)"
fi

printf '\nnot proven here\n'
printf '  no surface exists, so lattice, region, rank and render gates are unwritten\n'
printf '  visual judgment is never proven by a script - see DOCS/DECISIONS.md Parked\n'

printf '\n%d passing, %d failing\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
