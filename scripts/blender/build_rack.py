"""用 Blender 5.3 无头建模一块「LD-2026」机架面板并导出 GLB。

用法:
    "G:/AI TOOLS/Blender 5.3/blender.exe" -b --python scripts/blender/build_rack.py

坐标:宽 X=3.6,高 Z=1.5,厚 Y=0.16;正面朝 -Y(导出 glTF 后对应 +Z)。
屏幕贴图: C:/Users/dange/AppData/Local/Temp/rack-screen.png(由 make_screen_png.py 生成)
输出: public/models/rack-unit.glb
"""

import math
import os

import bpy

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "models", "rack-unit.glb")
SCREEN_PNG = r"C:/Users/dange/AppData/Local/Temp/rack-screen.png"
FONT_BOLD = r"C:/Windows/Fonts/consolab.ttf"
FONT_REG = r"C:/Windows/Fonts/consola.ttf"


# ---------- 基础工具 ----------
def activate(ob):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob


def hex2lin(h):
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i : i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return tuple(out)


def make_mat(name, hexcol, metallic=0.0, roughness=0.5, emission=None, emit_strength=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*hex2lin(hexcol), 1.0)
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    if emission:
        b.inputs["Emission Color"].default_value = (*hex2lin(emission), 1.0)
        b.inputs["Emission Strength"].default_value = emit_strength
    if coat:
        try:
            b.inputs["Coat Weight"].default_value = coat
            b.inputs["Coat Roughness"].default_value = 0.08
        except Exception as e:  # noqa: BLE001
            print("coat input err:", e)
    return m


def add_bevel(ob, width, segments=2, angle=40):
    m = ob.modifiers.new("Bevel", "BEVEL")
    m.width = width
    m.segments = segments
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(angle)
    return m


def smooth(ob, angle=35):
    activate(ob)
    try:
        bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    except Exception:  # noqa: BLE001
        try:
            bpy.ops.object.shade_auto_smooth(angle=math.radians(angle))
        except Exception:  # noqa: BLE001
            bpy.ops.object.shade_smooth()


def box(name, size, loc, mat, bevel=0.0, seg=2, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    activate(ob)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.data.materials.append(mat)
    if bevel > 0:
        add_bevel(ob, bevel, seg)
    return ob


def cyl(name, r, depth, loc, mat, rot=(math.pi / 2, 0, 0), verts=64, bevel=0.0, seg=2):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    ob.data.materials.append(mat)
    if bevel > 0:
        add_bevel(ob, bevel, seg)
    return ob


def boolean_cut(target, cutter, delete_cutter=True):
    m = target.modifiers.new("CUT", "BOOLEAN")
    m.operation = "DIFFERENCE"
    m.object = cutter
    try:
        m.solver = "EXACT"
    except Exception:  # noqa: BLE001
        pass
    activate(target)
    bpy.ops.object.modifier_apply(modifier=m.name)
    if delete_cutter:
        bpy.data.objects.remove(cutter, do_unlink=True)


def silk_text(name, text, target_w, loc_x, loc_z, y, mat, font=FONT_BOLD):
    cu = bpy.data.curves.new(name, type="FONT")
    cu.body = text
    cu.font = bpy.data.fonts.load(font)
    cu.size = 0.2
    cu.align_x = "LEFT"
    cu.align_y = "CENTER"
    cu.extrude = 0.0012
    cu.resolution_u = 4
    ob = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(ob)
    ob.rotation_euler = (math.pi / 2, 0, 0)
    activate(ob)
    bpy.ops.object.convert(target="MESH")
    ob = bpy.context.active_object
    w = ob.dimensions.x
    if w > 0:
        s = target_w / w
        ob.scale = (s, s, s)
        activate(ob)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.location = (loc_x, y, loc_z)
    ob.data.materials.append(mat)
    return ob


def join(name, objs):
    for o in bpy.context.selected_objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    ob = bpy.context.active_object
    ob.name = name
    return ob


# ---------- 清场 + 材质 ----------
bpy.ops.wm.read_factory_settings(use_empty=True)

MAT_BODY = make_mat("body_anodized", "#23262c", 1.0, 0.34)
MAT_PLATE = make_mat("plate_anodized", "#2b2f36", 1.0, 0.28)
MAT_STEEL = make_mat("steel", "#b6bac0", 1.0, 0.2)
MAT_DARK = make_mat("dark_matte", "#0a0b0d", 0.6, 0.48)
MAT_BEZEL = make_mat("bezel", "#0c0d10", 0.7, 0.4)
MAT_SILK = make_mat("silk", "#ddd8cb", 0.0, 0.55)
MAT_AMBER = make_mat("amber_emit", "#ffb224", 0.0, 0.4, emission="#ffb224", emit_strength=1.3)
MAT_GREEN = make_mat("green_emit", "#5ee08a", 0.0, 0.4, emission="#5ee08a", emit_strength=1.2)
MAT_LED_OFF = make_mat("led_off", "#22242a", 0.2, 0.32)
MAT_KNOB = make_mat("knob_metal", "#2a2d33", 1.0, 0.3)
MAT_KNOB_CAP = make_mat("knob_cap", "#343943", 1.0, 0.22)
MAT_HOLE = make_mat("hole", "#030304", 0.0, 0.62)


def screen_mat():
    m = bpy.data.materials.new("screen")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    img = bpy.data.images.load(SCREEN_PNG)
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 2.2
    bsdf.inputs["Roughness"].default_value = 0.14
    bsdf.inputs["Metallic"].default_value = 0.0
    return m


MAT_SCREEN = screen_mat()

# ---------- 1. 机身 ----------
chassis = box("Chassis", (3.6, 0.16, 1.5), (0, 0, 0), MAT_BODY, bevel=0.05, seg=3)
smooth(chassis)

# ---------- 2. 前面板(略凸一层的二次阳极氧化板) ----------
plate = box("Faceplate", (3.16, 0.02, 1.3), (0, -0.085, 0), MAT_PLATE)

# 顶部散热槽(布尔切 6 条)
for i in range(6):
    x = 0.42 + i * 0.15
    cutter = box("vent_cut", (0.1, 0.06, 0.018), (x, -0.085, 0.5), MAT_DARK)
    boolean_cut(plate, cutter)
add_bevel(plate, 0.012, 2)
smooth(plate)
# 槽内衬一块深色小板,让散热槽看起来是“洞”
backing = box("vent_backing", (1.0, 0.004, 0.1), (0.80, -0.0795, 0.5), MAT_HOLE)

# ---------- 3. 四角螺丝(内六角沉孔) ----------
screws = []
for sx, sz in [(-1.68, 0.6), (1.68, 0.6), (-1.68, -0.6), (1.68, -0.6)]:
    head = cyl("screw", 0.058, 0.026, (sx, -0.085, sz), MAT_STEEL, verts=48)
    hexcut = cyl("hexcut", 0.03, 0.06, (sx, -0.098, sz), MAT_STEEL, verts=6)
    boolean_cut(head, hexcut)
    add_bevel(head, 0.005, 2, angle=30)
    smooth(head)
    screws.append(head)

# ---------- 4. 丝印文字 ----------
silk_text("silk_brand", "DanJuan · LD-2026", 1.2, -1.48, 0.5, -0.0985, MAT_SILK)
silk_text("silk_pwr", "PWR", 0.24, -1.46, -0.44, -0.0985, MAT_SILK)
silk_text("silk_out", "OUT", 0.22, 0.82, -0.44, -0.0985, MAT_SILK)

# ---------- 5. OLED 屏 ----------
bezel = box("bezel", (1.2, 0.05, 0.66), (0.86, -0.106, 0.11), MAT_BEZEL, bevel=0.02, seg=3)
smooth(bezel)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0.86, -0.1322, 0.11), rotation=(math.pi / 2, 0, 0))
screen = bpy.context.active_object
screen.name = "Screen"
screen.scale = (1.08, 0.54, 1)
activate(screen)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
screen.data.materials.append(MAT_SCREEN)

# ---------- 6. 旋钮(裙边 + 机身 + 帽 + 琥珀指示条,合并成 Knob 便于旋转) ----------
kx, kz = -0.98, -0.04
skirt = cyl("Knob", 0.235, 0.02, (kx, -0.102, kz), MAT_DARK, bevel=0.005, seg=2)
kbody = cyl("Knob", 0.2, 0.09, (kx, -0.14, kz), MAT_KNOB, bevel=0.011, seg=3)
kcap = cyl("Knob", 0.148, 0.02, (kx, -0.192, kz), MAT_KNOB_CAP, bevel=0.007, seg=2)
kind = box("Knob", (0.02, 0.008, 0.105), (0, 0, 0), MAT_AMBER)
kind.location = (kx, -0.2035, kz + 0.062)
for o in (skirt, kbody, kcap, kind):
    smooth(o)
# 合并后原点在裙边中心(kx, -0.102, kz),绕深度轴旋转即可摆动
knob = join("Knob", [skirt, kbody, kcap, kind])

# ---------- 7. LED 指示灯 ----------
leds = [(-1.1, MAT_AMBER), (-0.98, MAT_AMBER), (-0.86, MAT_GREEN), (-0.74, MAT_LED_OFF)]
for lx, mat in leds:
    led = cyl("led", 0.034, 0.024, (lx, -0.105, -0.44), mat, verts=32)
    add_bevel(led, 0.006, 2, angle=30)
    smooth(led)

# ---------- 8. 插孔 ----------
for jx in (-0.3, 0.0, 0.3, 0.6):
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.06,
        minor_radius=0.016,
        major_segments=36,
        minor_segments=10,
        location=(jx, -0.098, -0.44),
        rotation=(math.pi / 2, 0, 0),
    )
    ring = bpy.context.active_object
    ring.name = "jack_ring"
    ring.data.materials.append(MAT_STEEL)
    smooth(ring)
    hole = cyl("jack_hole", 0.046, 0.012, (jx, -0.1, -0.44), MAT_HOLE, verts=32)

# ---------- 9. 导出 ----------
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", export_apply=True)
print("EXPORTED:", OUT, os.path.getsize(OUT), "bytes")
