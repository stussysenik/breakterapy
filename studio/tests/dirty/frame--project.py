# Refused: the entry script reads a drop instead of its job. The carve-out
# permits frame production, so the moment Blender learns what a drop is, the
# third language has arrived.

import sys
import json

import bpy

ARGS = sys.argv[sys.argv.index("--") + 1 :]

with open("drops/aw26-catharsis.json", "r") as handle:
    DROP = json.load(handle)

bpy.context.scene.render.filepath = DROP["id"]
