#!/bin/sh
# face-system gate. Two halves.
#
# The refusals are static: no raw value reaches a surface, and the rule set is
# a fresh projection of the token source. The layout, rank, fluid and string
# gates are not — they measure a served page in one headless shot, because a
# region that overlaps another and a clamp that steps are both properties of
# what the browser computed, not of what the source said.
#
# Structure only. Nothing here judges appearance.
# Prints one summary line on success; detail goes to stderr on failure.
set -u
cd "$(dirname "$0")/.." || exit 1

port=${CDP_PORT:-9333}
serve=${FACE_PORT:-3999}
profile=${TMPDIR:-/tmp/}breakterapy-cdp

store/lint.sh >/dev/null || exit 1

if ! out=$(node --test "store/tests/face.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "the audit does not refuse what it must" >&2
	exit 1
fi

# Any Chromium speaks the protocol; the gate needs one, not a particular brand.
# None installed is a refusal by name, the way an absent Blender is.
chrome=${CHROME:-}
if [ -z "$chrome" ]; then
	for candidate in \
		"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
		"/Applications/Chromium.app/Contents/MacOS/Chromium" \
		"/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" \
		"/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
		"/Applications/Opera.app/Contents/MacOS/Opera" \
		"$(command -v google-chrome || true)" \
		"$(command -v chromium || true)"; do
		if [ -n "$candidate" ] && [ -x "$candidate" ]; then chrome=$candidate; break; fi
	done
fi
[ -n "$chrome" ] || { echo "no chromium found; no surface can be measured" >&2; exit 1; }

if [ -z "$(ls drops/*.json 2>/dev/null)" ]; then
	DROPS=studio/tests/fixtures/clean
	GARMENTS=studio/tests/fixtures/garments
	export DROPS GARMENTS
fi

DIST=.next-face
export DIST

if ! out=$(pnpm exec next build store 2>&1); then
	printf '%s\n' "$out" >&2
	echo "the storefront does not build" >&2
	exit 1
fi

pnpm exec next start store -p "$serve" >/dev/null 2>&1 &
server=$!
"$chrome" --headless --no-first-run --no-default-browser-check \
	--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader \
	--user-data-dir="$profile" --remote-debugging-port="$port" about:blank >/dev/null 2>&1 &
browser=$!

stop() { kill "$server" "$browser" 2>/dev/null; }
trap stop EXIT INT TERM

up=0
n=0
while [ "$n" -lt 60 ]; do
	if curl -sf "http://127.0.0.1:$serve/" >/dev/null 2>&1 &&
		curl -sf "http://127.0.0.1:$port/json/version" >/dev/null 2>&1; then
		up=1
		break
	fi
	n=$((n + 1))
	sleep 1
done
[ "$up" -eq 1 ] || { echo "storefront or browser did not answer" >&2; exit 1; }

if ! out=$(node store/ds/gate.ts "$port" "http://127.0.0.1:$serve" 2>&1); then
	printf '%s\n' "$out" >&2
	exit 1
fi

echo "$out; appearance unproven"
