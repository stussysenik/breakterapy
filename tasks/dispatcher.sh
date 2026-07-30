#!/bin/sh
# dispatcher.sh — what's next, from the board, for one agent.
# A change is claimed by `openspec/changes/<change>/.agent`, one letter. Work a
# claim names is handed only to the agent holding it, so two sessions in one tree
# cannot pick up the same change. With no letter the board is printed whole.
# --agents prints the claim table: every change and who holds it.
# D1: sh orchestrates, node reads the JSON.
set -u
cd "$(dirname "$0")/.." || exit 1
F="tasks/state.json"

if [ "${1:-}" = "--agents" ]; then
  echo "AGENTS"
  for d in openspec/changes/*/; do
    c=$(basename "$d")
    a=$(cat "${d}.agent" 2>/dev/null || echo "-")
    t=$(node -e "try{const m=require('fs').readFileSync('${d}tasks.md','utf8');const d=(m.match(/- \[x\] /gi)||[]).length;const o=(m.match(/- \[ \] /g)||[]).length;process.stdout.write(d+'/'+(d+o))}catch{process.stdout.write('?')}" 2>/dev/null || echo "?")
    printf "  %-16s %s  %s\n" "$c" "$a" "$t"
  done
  exit 0
fi

ME=$(printf '%s' "${1:-${AGENT:-}}" | tr 'A-Z' 'a-z')

if [ ! -f "$F" ]; then
  echo "no state — run studio/track.ts --write first"
  exit 1
fi

W=$(node -p "JSON.parse(require('fs').readFileSync('$F','utf8')).wave")
B=$(node -p "JSON.parse(require('fs').readFileSync('$F','utf8')).blocked")
BR=$(node -p "JSON.parse(require('fs').readFileSync('$F','utf8')).blocked_reason||''")
C=$(node -p "JSON.parse(require('fs').readFileSync('$F','utf8')).change||'none'")
T=$(node -p "JSON.parse(require('fs').readFileSync('$F','utf8')).task||'none'")

echo "WAVE $W"
echo "AGENT ${ME:-none}"

if [ "$B" = "true" ]; then
  echo "BLOCKED"
  [ -n "$BR" ] && echo "  $BR"
fi

echo "ACTIVE: $C / $T"
echo "NEXT:"
node -e "
const fs=require('fs');
const d=JSON.parse(fs.readFileSync('$F','utf8'));
const me='$ME';
const held=c=>{try{return fs.readFileSync('openspec/changes/'+c+'/.agent','utf8').trim().toLowerCase()}catch{return ''}};
const mine=[],theirs=[];
for(const x of d.next||[]){
  const h=held(x.split(' ')[0]);
  (h&&me&&h!==me?theirs:mine).push(h?x+'  ['+h+']':x);
}
console.log(mine.length?mine.map(x=>'  '+x).join('\n'):'  none');
if(theirs.length)console.log('HELD:\n'+theirs.map(x=>'  '+x).join('\n'));
"
