#!/bin/sh
# The board. One derivation, many renderings - every number here is read from disk, never re-typed.
set -u
cd "$(dirname "$0")" || exit 1

printf '\nbreakterapy\n\n'

awk '/^\| Wave/{f=1} f{print "  " $0} /^\| Recorded/{exit}' tasks/state.md
printf '  state      json derived  —  tasks/dispatcher.sh\n'

agreed=$(grep -cE '^\| D[0-9]+ \|.*\| agreed \|' DOCS/DECISIONS.md)
proposed=$(grep -cE '^\| D[0-9]+ \|.*\| proposed \|' DOCS/DECISIONS.md)
contested=$(grep -cE '^\| D[0-9]+ \|.*\| contested \|' DOCS/DECISIONS.md)
refused=$(sed -n '/^## Refused/,/^## Open questions/p' DOCS/DECISIONS.md | grep -c '^| ')
questions=$(sed -n '/^## Open questions/,/^## Parked/p' DOCS/DECISIONS.md | grep -cE '^\| Q[0-9]+ \|')
parked=$(sed -n '/^## Parked/,$p' DOCS/DECISIONS.md | grep -c '^- ')
readings=$(grep -cE '^### R[0-9]+' DOCS/READINGS.md)
lessons=$(grep -cE '^### L[0-9]+' tasks/lessons.md)

printf '\n  decisions   %s agreed  %s proposed  %s contested\n' "$agreed" "$proposed" "$contested"
printf '  refused     %s candidates\n' "$((refused - 2))"
printf '  questions   %s open\n' "$questions"
printf '  parked      %s items - the user'"'"'s call, never the factory'"'"'s\n' "$parked"
printf '  readings    %s entries\n' "$readings"
printf '  lessons     %s entries\n' "$lessons"

printf '\n  tasks\n'
node studio/track.ts --next

printf '\n  agents\n'
tasks/dispatcher.sh --agents

printf '\n  next\n'
sed -n '/^## Next/,$p' tasks/state.md | grep -E '^[0-9]+\.' | sed 's/^/    /'

printf '\n'
