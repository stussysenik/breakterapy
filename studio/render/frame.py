# Blender entry point. The named carve-out to D1: this file belongs to
# Blender's API, not to this repo's toolchain.
#
# It consumes one job file and writes exactly the frames that job names. It
# reads no project record, opens no path the job did not resolve, and computes
# no value the job did not already carry. The boundary gate reads this file's
# string literals and import lines and refuses either.
#
# Invocation:
#   blender --background --factory-startup --python frame.py -- <job.json>

import sys
import json

import bpy
import mathutils

ARGS = sys.argv[sys.argv.index("--") + 1 :]

with open(ARGS[0], "r") as handle:
    JOB = json.load(handle)


def scene():
    # Factory settings with no default cube, camera or lamp: the job is the
    # only source of what exists.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    current = bpy.context.scene

    current.render.engine = "CYCLES"
    current.cycles.device = "CPU"
    current.cycles.samples = JOB["samples"]
    current.cycles.seed = JOB["seed"]
    current.cycles.use_animated_seed = False
    current.cycles.use_denoising = False
    # Adaptive sampling splits work by tile, so its output depends on how many
    # threads carved the image. Fixed sampling is the price of byte-identity.
    current.cycles.use_adaptive_sampling = False

    current.render.resolution_x = JOB["res"][0]
    current.render.resolution_y = JOB["res"][1]
    current.render.resolution_percentage = 100
    current.render.film_transparent = True
    # A stamp writes the date into the image, which is a hash that changes
    # every run. Clearing it stops the burn-in only: the same fields are still
    # written as PNG text chunks, so two identical renders differed in their
    # Date and RenderTime while every pixel matched. Each field is cleared.
    current.render.use_stamp = False
    for field in (
        "use_stamp_camera",
        "use_stamp_date",
        "use_stamp_filename",
        "use_stamp_frame",
        "use_stamp_frame_range",
        "use_stamp_hostname",
        "use_stamp_labels",
        "use_stamp_lens",
        "use_stamp_marker",
        "use_stamp_memory",
        "use_stamp_note",
        "use_stamp_render_time",
        "use_stamp_scene",
        "use_stamp_sequencer_strip",
        "use_stamp_time",
    ):
        setattr(current.render, field, False)

    current.render.image_settings.file_format = "PNG"
    current.render.image_settings.color_mode = "RGBA"
    current.render.image_settings.color_depth = "8"
    current.render.image_settings.compression = 15

    # A view transform is versioned; Standard is the one that does not move.
    current.view_settings.view_transform = "Standard"
    current.view_settings.look = "None"

    return current


def mesh():
    bpy.ops.import_scene.gltf(filepath=JOB["mesh"])
    bodies = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    # An export carrying no geometry imports without complaint and renders an
    # empty scene, so the run succeeds and every frame is transparent. The
    # absence has to be named here; nothing downstream can tell a blank frame
    # from a garment that is simply not in shot.
    if not bodies:
        raise SystemExit("refused: no geometry in " + JOB["mesh"])
    return bodies


def camera(current, spec):
    data = bpy.data.cameras.new(spec["name"])
    data.lens = spec["lens"]

    holder = bpy.data.objects.new(spec["name"], data)
    holder.location = mathutils.Vector(spec["loc"])

    aim = mathutils.Vector(spec["aim"]) - holder.location
    holder.rotation_euler = aim.to_track_quat("-Z", "Y").to_euler()

    current.collection.objects.link(holder)
    current.camera = holder
    return holder


def artwork():
    # One image, reused by every frame. Loading it per frame would make the
    # datablock name depend on frame order.
    image = bpy.data.images.load(JOB["texture"])
    # A format Blender cannot decode still loads: the call returns a datablock
    # sized 0x0 and raises nothing, so the artwork silently leaves the frame.
    # Size is the only signal that the bytes were read.
    if image.size[0] == 0 or image.size[1] == 0:
        raise SystemExit("refused: unreadable texture " + JOB["texture"])
    return image


def surface(spec, decal, image):
    material = bpy.data.materials.new(spec["name"])
    material.use_nodes = True

    tree = material.node_tree
    nodes = tree.nodes
    links = tree.links

    base = nodes["Principled BSDF"]
    base.inputs["Base Color"].default_value = tuple(spec["base"]) + (1.0,)
    base.inputs["Roughness"].default_value = spec["rough"]

    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    texture.extension = "CLIP"
    texture.interpolation = "Closest"

    # The decal rect is already UV space, so placement is a mapping node fed
    # constants: scale by the inverse extent, offset by the origin.
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Location"].default_value = (-decal[0] / decal[2], -decal[1] / decal[3], 0.0)
    mapping.inputs["Scale"].default_value = (1.0 / decal[2], 1.0 / decal[3], 1.0)

    coords = nodes.new("ShaderNodeTexCoord")
    links.new(mapping.inputs["Vector"], coords.outputs["UV"])
    links.new(texture.inputs["Vector"], mapping.outputs["Vector"])

    # Artwork alpha decides where the colourway shows through.
    mix = nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs["A"].default_value = tuple(spec["base"]) + (1.0,)
    links.new(mix.inputs["Factor"], texture.outputs["Alpha"])
    links.new(mix.inputs["B"], texture.outputs["Color"])
    links.new(base.inputs["Base Color"], mix.outputs["Result"])

    return material


def main():
    current = scene()
    bodies = mesh()
    image = artwork()
    decal = JOB["decal"]

    for frame in JOB["frames"]:
        holder = camera(current, frame["camera"])
        material = surface(frame["material"], decal, image)

        for body in bodies:
            body.data.materials.clear()
            body.data.materials.append(material)

        current.render.filepath = frame["out"]
        bpy.ops.render.render(write_still=True)

        bpy.data.objects.remove(holder, do_unlink=True)
        bpy.data.materials.remove(material, do_unlink=True)


main()
