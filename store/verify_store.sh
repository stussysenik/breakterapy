#!/bin/sh
# storefront gate. Three things a source scan cannot prove — the surfaces the
# tree actually serves, the bytes they pull, and what is left when the network
# is taken away — on top of the surface tree, which it can.
#
# It runs against the fixture adapter, so it needs no account and no paid plan.
# Prints one summary line on success; detail goes to stderr on failure.
set -u
cd "$(dirname "$0")/.." || exit 1

port=${CDP_PORT:-9334}
serve=${STORE_PORT:-3998}
profile=${TMPDIR:-/tmp/}breakterapy-store

apps=$(find store/tests/dirty/app -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l | tr -d ' ')
[ "$apps" -gt 0 ] || { echo "no dirty app fixtures" >&2; exit 1; }

if ! out=$(pnpm exec tsc --noEmit 2>&1 && pnpm exec tsc --noEmit -p store 2>&1); then
	printf '%s\n' "$out" >&2
	echo "types do not close" >&2
	exit 1
fi

if ! out=$(node --test "store/tests/store.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "the surface tree does not hold" >&2
	exit 1
fi

if ! out=$(node --test "store/tests/agent.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "the emission is not a projection" >&2
	exit 1
fi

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
	# One named drop, not the schema gate's whole clean set. That set grows with the
	# schema — a fixture added to prove a blank parses would otherwise build two more
	# surfaces here and move a request budget that has nothing to do with it.
	seed=${TMPDIR:-/tmp/}breakterapy-drops
	rm -rf "$seed" && mkdir -p "$seed" || exit 1
	cp studio/tests/fixtures/clean/aw26-catharsis.json "$seed/" || exit 1
	DROPS=$seed
	GARMENTS=studio/tests/fixtures/garments
	export DROPS GARMENTS
fi

# The graph and the feed carry absolute URLs. The build bakes them, and the
# freshness check recomputes the feed in this same environment, so both sides
# have to read one origin.
ORIGIN="http://127.0.0.1:$serve"
export ORIGIN

pnpm exec tsc store/sw.ts --ignoreConfig --outDir store/public \
	--target es2022 --module esnext --moduleResolution bundler \
	--lib es2022,webworker --skipLibCheck || exit 1

DIST=.next-store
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

if ! out=$(node store/lib/prove.ts "$port" "http://127.0.0.1:$serve" 2>&1); then
	printf '%s\n' "$out" >&2
	exit 1
fi

echo "$apps dirty trees refused, $out"
