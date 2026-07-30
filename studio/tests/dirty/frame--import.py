# Refused: an import outside Blender and the little of the standard library a
# job reader needs. Reaching for a subprocess is how a script that consumes a
# job becomes a script that builds one.

import sys
import json
import subprocess

import bpy

ARGS = sys.argv[sys.argv.index("--") + 1 :]

with open(ARGS[0], "r") as handle:
    JOB = json.load(handle)

subprocess.run(JOB["frames"][0]["out"])
bpy.ops.render.render(write_still=True)
