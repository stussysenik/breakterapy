#!/bin/sh
# render-pipeline gate. Proves the job resolves flat, absolute and free of drop
# vocabulary, and that the Blender entry script reads no project path and
# imports nothing that would let it compute.
#
# It then fails, every time, because frames are what this gate exists to prove
# and nothing here has produced one. Absent Blender it names Blender; with
# Blender it names the checks that are unwritten. Unregistered in verify.sh
# until it can pass for the right reason.
set -u
cd "$(dirname "$0")/.." || exit 1

fixtures=studio/tests/dirty
dirty=$(ls "$fixtures"/*.py 2>/dev/null | wc -l | tr -d ' ')
[ "$dirty" -gt 0 ] || { echo "no dirty fixtures" >&2; exit 1; }

if ! out=$(pnpm exec tsc --noEmit 2>&1); then
	printf '%s\n' "$out" >&2
	echo "types do not close" >&2
	exit 1
fi

if ! out=$(node --test "studio/tests/render.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "the job or the boundary does not hold" >&2
	exit 1
fi

# Blender is resolved from disk by studio/render/blender.ts, never from PATH: a
# .app bundle puts nothing on PATH, so the PATH check this replaced reported an
# installed Blender absent for as long as the gate existed.
if ! out=$(node --test "studio/tests/blender.test.ts" 2>&1); then
	printf '%s\n' "$out" >&2
	echo "blender absent, or the pipeline does not hold" >&2
	exit 1
fi

echo "$dirty dirty refused, job flat and absolute, boundary held, blender refuses and repeats"

echo "no garment mesh, and the job carries no light: no frame of a garment exists" >&2
exit 1
