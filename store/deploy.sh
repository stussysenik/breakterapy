#!/bin/sh
# One command. Gates, builds, and hands the output to the platform.
#
# A deliberate addition to the script registry: `verify_*.sh` proves, `lint.sh`
# refuses, `serve.sh` runs — and this ships. See DOCS/DECISIONS.md D23.
#
# The platform login is the user's and starts no clock: Vercel's free tier
# carries the whole storefront until an order needs taking. Absent, this refuses
# by name rather than building something nothing will receive.
set -u
cd "$(dirname "$0")/.." || exit 1

./verify.sh || exit 1

command -v vercel >/dev/null 2>&1 || { echo "vercel absent" >&2; exit 1; }

pnpm exec tsc store/sw.ts --ignoreConfig --outDir store/public \
	--target es2022 --module esnext --moduleResolution bundler \
	--lib es2022,webworker --skipLibCheck || exit 1

exec vercel deploy "$@"
