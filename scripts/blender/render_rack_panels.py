"""Render clean Manley-inspired rack faceplates for the portfolio UI.

The render is a static material layer. HTML remains responsible for text,
links, accessibility and responsive layout. No fake controls are rendered.
"""

import math
import os

import bpy
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT_DIR = os.path.join(ROOT, "public", "panels")
GLB_OUT = os.path.join(ROOT, "public", "models", "rack-panel-3u.glb")


def srgb_to_linear(value: int) -> float:
    c = value / 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgb(hex_value: str):
    value = hex_value.lstrip("#")
    return tuple(srgb_to_linear(int(value[i : i + 2], 16)) for i in (0, 2, 4))


def material(name: str, color: str, metallic: float, roughness: float, coat: float = 0.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb(color), 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if coat:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.12
    return mat


def image_material(name: str, image_path: str):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    image = bpy.data.images.load(image_path)
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    links.new(texture.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Metallic"].default_value = 0.25
    bsdf.inputs["Roughness"].default_value = 0.42
    return mat


def box(name, size, location, mat, bevel=0.0, segments=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel:
        modifier = obj.modifiers.new("precision edge", "BEVEL")
        modifier.width = bevel
        modifier.segments = segments
        modifier.limit_method = "ANGLE"
    return obj


def cylinder(name, radius, depth, location, mat, vertices=64):
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=radius,
        depth=depth,
        location=location,
        rotation=(math.pi / 2, 0, 0),
    )
    obj = bpy.context.object
    obj.name = name
    obj.data.materials.append(mat)
    modifier = obj.modifiers.new("edge", "BEVEL")
    modifier.width = min(radius * 0.18, 0.03)
    modifier.segments = 3
    return obj


def look_at(camera, target):
    direction = Vector(target) - camera.location
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def setup_world():
    world = bpy.data.worlds.new("dark studio")
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (*rgb("#07080a"), 1.0)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.32


def area_light(name, location, energy, color, size, target=(0, 0, 0)):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.color = color
    data.shape = "DISK"
    data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    look_at(obj, target)
    return obj


def build_panel(unit: int):
    width = 12.0
    height = unit * 1.1
    depth = 0.56
    body = material("graphite anodized aluminum", "#222a33", 0.84, 0.34, 0.28)
    edge = material("machined edge", "#3a4652", 0.9, 0.24, 0.38)
    inset = material("recessed black panel", "#11151a", 0.45, 0.36)
    screw_mat = material("screw steel", "#737982", 0.92, 0.22, 0.2)
    hole_mat = material("rack hole", "#020304", 0.0, 0.6)

    # Chassis and front faceplate. The main body is slightly thicker than the faceplate.
    box("chassis", (width, depth, height), (0, 0, 0), body, 0.08, 5)
    box("faceplate", (width - 0.14, 0.08, height - 0.12), (0, -depth / 2 - 0.01, 0), edge, 0.045, 4)

    # Large recessed black area, leaving the metal mounting ears visible.
    inner_width = width - 0.72
    inner_height = height - 0.34
    box("recessed face", (inner_width, 0.05, inner_height), (0, -depth / 2 - 0.055, 0), inset, 0.16, 6)

    # Rack ears and countersunk holes.
    ear_x = width / 2 - 0.22
    for x in (-ear_x, ear_x):
        for z in (-height / 2 + 0.2, height / 2 - 0.2):
            cylinder("mount hole", 0.095, 0.025, (x, -depth / 2 - 0.075, z), hole_mat, 48)
            cylinder("mount screw", 0.052, 0.032, (x, -depth / 2 - 0.092, z), screw_mat, 48)

    # Two recessed windows provide the content zones for the HTML layer.
    if unit >= 3:
        window_height = 0.78
        for x in (-3.65, 3.65):
            box("content window", (3.85, 0.026, window_height), (x, -depth / 2 - 0.09, 0.03), hole_mat, 0.09, 5)
            box("window lip", (3.55, 0.018, window_height - 0.18), (x, -depth / 2 - 0.11, 0.03), inset, 0.06, 4)
    elif unit == 2:
        for x in (-2.8, 2.8):
            box("content window", (4.65, 0.026, 0.62), (x, -depth / 2 - 0.09, 0.0), hole_mat, 0.08, 5)
    else:
        box("content window", (9.9, 0.026, 0.46), (0, -depth / 2 - 0.09, 0.0), hole_mat, 0.08, 5)

    # Warm studio lighting creates the material read. The shadow side stays present.
    area_light("warm key", (-4.8, -5.5, 6.0), 520, (1.0, 0.72, 0.48), 5.0, (0, 0, 0))
    area_light("front softbox", (0.0, -6.0, 0.4), 460, (1.0, 0.86, 0.72), 7.0, (0, 0, 0))
    area_light("soft fill", (5.5, -4.0, 2.0), 360, (0.48, 0.6, 0.78), 4.0, (0, 0, 0))
    area_light("top rim", (0.0, 1.5, 6.5), 360, (1.0, 0.78, 0.56), 3.5, (0, 0, 0))

    # Camera is slightly above center, like the reference product photo, with a restrained perspective.
    camera_data = bpy.data.cameras.new("camera")
    camera = bpy.data.objects.new("camera", camera_data)
    bpy.context.collection.objects.link(camera)
    bpy.context.scene.camera = camera
    camera.location = (0, -15.0, 0.12)
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = height * 1.2
    look_at(camera, (0, 0, 0))

    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 2400
    scene.render.resolution_y = round(2400 / (width / height))
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.film_transparent = True
    scene.render.filepath = os.path.join(OUT_DIR, f"rack-{unit}u.webp")
    scene.view_settings.look = "AgX - Medium High Contrast"
    bpy.ops.render.render(write_still=True)
    if unit == 3:
        # The Blender geometry supplies thickness and lighting. The product render
        # supplies the high-frequency faceplate finish without stretching it.
        photo_mat = image_material("product faceplate finish", scene.render.filepath)
        bpy.ops.mesh.primitive_plane_add(
            size=2,
            location=(0, -depth / 2 - 0.11, 0),
            rotation=(math.pi / 2, 0, 0),
        )
        photo = bpy.context.object
        photo.name = "product_faceplate_finish"
        photo_aspect = photo_mat.node_tree.nodes.get("Image Texture").image.size[0] / photo_mat.node_tree.nodes.get("Image Texture").image.size[1]
        photo.dimensions = (width - 0.08, 0.01, (width - 0.08) / photo_aspect)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        photo.data.materials.append(photo_mat)
        os.makedirs(os.path.dirname(GLB_OUT), exist_ok=True)
        bpy.ops.object.select_all(action="DESELECT")
        for obj in bpy.context.scene.objects:
            if obj.type == "MESH":
                obj.select_set(True)
        bpy.ops.export_scene.gltf(filepath=GLB_OUT, export_format="GLB", use_selection=True, export_apply=True)
        print("exported", GLB_OUT)
    print("rendered", scene.render.filepath)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    for unit in (3, 2, 1):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        setup_world()
        build_panel(unit)


main()
