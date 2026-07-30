#!/bin/sh
# Runs the storefront. `drops/` and `garments/` are the roots; with `drops/`
# empty it runs the fixture release instead and says so, because an empty roll
# renders an empty index and there is nothing there to look at.
#
# Nothing here authors anything. The service worker is emitted from
# store/sw.ts into store/public/, which is build output and gitignored.
set -u
cd "$(dirname "$0")/.." || exit 1

if [ -z "$(ls drops/*.json 2>/dev/null)" ]; then
	DROPS=studio/tests/fixtures/clean
	GARMENTS=studio/tests/fixtures/garments
	export DROPS GARMENTS
	echo "roll: fixtures, drops/ empty"
fi

pnpm exec tsc store/sw.ts --ignoreConfig --outDir store/public \
	--target es2022 --module esnext --moduleResolution bundler \
	--lib es2022,webworker --skipLibCheck || exit 1

if [ "${1:-dev}" = "start" ]; then
	pnpm exec next build store || exit 1
	exec pnpm exec next start store -p "${PORT:-3000}"
fi

exec pnpm exec next dev store -p "${PORT:-3000}"
