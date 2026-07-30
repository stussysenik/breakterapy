#!/bin/sh
# Cumulative gate runner. Each gate prints what it proved; the tail prints what nothing here proves.
# sh orchestrates: run a thing, check its exit code. No data structures.
set -u
cd "$(dirname "$0")" || exit 1

pass=0
fail=0
ok()  { printf '  %-10s pass  %s\n' "$1" "$2"; pass=$((pass + 1)); }
bad() { printf '  %-10s FAIL  %s\n' "$1" "$2"; fail=$((fail + 1)); }

# Every reason a gate failed, on the one line the board gives it. Taking the
# last line alone hid the others: a gate naming three absent inputs reported the
# third, so two of them were invisible on the board that is read first.
# The package manager writes warnings to the same stream, so they are dropped:
# a gate's reasons are its own, and a tool's noise on the board reads as one.
why() { grep -v '^\[WARN\]' | awk 'NF{ if (n++) printf "; "; printf "%s", $0 } END { print "" }'; }

printf 'gates\n'

# layout - every file the working agreement names exists
missing=''
named=0
for f in CLAUDE.md DOCS/BREAKTERAPY.mdx DOCS/FACTORY.md DOCS/DECISIONS.md DOCS/READINGS.md DOCS/RELEASE.md \
         tasks/state.md tasks/state.json tasks/dispatcher.sh tasks/todo.md tasks/lessons.md tasks/session.log \
         studio/track.ts .claude/settings.json verify.sh status.sh; do
	named=$((named + 1))
	[ -f "$f" ] || missing="$missing $f"
done
if [ -z "$missing" ]; then
	ok layout "$named named files present"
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

# records - the board is a rendering of the specs, and the derivation can fail
records=studio/tests/dirty/records
accepted=''
for f in "$records"/*.md; do
	node studio/track.ts --check --state "$f" >/dev/null 2>&1 && accepted="$accepted $(basename "$f")"
done
n=$(ls "$records"/*.md 2>/dev/null | wc -l | tr -d ' ')
if [ -n "$accepted" ] || [ "$n" -eq 0 ]; then
	bad records "derivation accepts:$accepted"
elif out=$(node studio/track.ts --check 2>&1); then
	# state.json must exist and be valid JSON
	if ! node -e "JSON.parse(require('fs').readFileSync('tasks/state.json','utf8'))" >/dev/null 2>&1; then
		bad records "state.json missing or invalid"
	else
		ok records "$out, $n dirty refused"
	fi
else
	bad records "$(node studio/track.ts --check 2>&1 | tr '\n' ';')"
fi

# drop - the schema gate proves itself and reports what it proved
if out=$(studio/verify_studio.sh 2>/dev/null); then
	ok drop "$out"
else
	bad drop "$(studio/verify_studio.sh 2>&1 >/dev/null | why)"
fi

# studio - one registry on both surfaces, no bypass, publication gated
if out=$(studio/verify_cmd.sh 2>/dev/null); then
	ok studio "$out"
else
	bad studio "$(studio/verify_cmd.sh 2>&1 >/dev/null | why)"
fi

# techpack - every field traced to a source, quantities from cleared orders, a short run refused
if out=$(studio/verify_pack.sh 2>/dev/null); then
	ok techpack "$out"
else
	bad techpack "$(studio/verify_pack.sh 2>&1 >/dev/null | why)"
fi

# commerce - the vendor seam proves itself against the fixture adapter
if out=$(store/verify_commerce.sh 2>/dev/null); then
	ok commerce "$out"
else
	bad commerce "$(store/verify_commerce.sh 2>&1 >/dev/null | why)"
fi

# face - raw values refused, then region, rank, fluid and string measured on a served page
if out=$(store/verify_face.sh 2>/dev/null); then
	ok face "$out"
else
	bad face "$(store/verify_face.sh 2>&1 >/dev/null | why)"
fi

# store - four surfaces, every region behind a field, the budget, the offline lookbook
if out=$(store/verify_store.sh 2>/dev/null); then
	ok store "$out"
else
	bad store "$(store/verify_store.sh 2>&1 >/dev/null | why)"
fi

printf '\nnot proven here\n'
printf '  studio/verify_render.sh proves the job and the boundary, then fails: no frame exists\n'
printf '  the deploy path is unbuilt until a platform account exists - see store/deploy.sh\n'
printf '  visual judgment is never proven by a script - see DOCS/DECISIONS.md Parked\n'

printf '\n%d passing, %d failing\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
