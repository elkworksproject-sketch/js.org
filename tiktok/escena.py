# Blender 4.0 — "FUNERARIA LOW COST" · Capítulo 1: El muerto equivocado   (vertical 9:16)
# Uso: blender -b -P escena.py -- <ruta_frames> <escala_res> <muestras> [frame_ini frame_fin]
import bpy, bmesh, math, sys, random, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = argv[0] if argv else "/tmp/frames/f_"
RES = float(argv[1]) if len(argv) > 1 else 0.5
SAMPLES = int(argv[2]) if len(argv) > 2 else 16
FPS = 24
DUR = 51.2
def F(t): return int(round(t * FPS)) + 1

FONT_B = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
FONT_S = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'
ee = sc.eevee
ee.taa_render_samples = SAMPLES
ee.use_bloom = True; ee.bloom_threshold = 0.9; ee.bloom_intensity = 0.06; ee.bloom_radius = 5.5
ee.use_gtao = True; ee.gtao_distance = 0.6; ee.gtao_factor = 1.2
ee.use_ssr = True; ee.use_ssr_refraction = False; ee.ssr_quality = 0.5
ee.use_soft_shadows = True; ee.shadow_cube_size = '1024'; ee.shadow_cascade_size = '2048'
ee.use_volumetric_lights = True; ee.volumetric_start = 0.5; ee.volumetric_end = 45
ee.volumetric_tile_size = '8'; ee.volumetric_samples = 24; ee.use_volumetric_shadows = True
ee.use_motion_blur = False
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.resolution_percentage = int(RES * 100)
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, F(DUR)
if len(argv) > 4: sc.frame_start, sc.frame_end = int(argv[3]), int(argv[4])
sc.render.image_settings.file_format = 'JPEG'
sc.render.image_settings.quality = 93
sc.render.filepath = OUT
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Punchy'
sc.render.use_motion_blur = False

fb = bpy.data.fonts.load(FONT_B) if os.path.exists(FONT_B) else None
fs = bpy.data.fonts.load(FONT_S) if os.path.exists(FONT_S) else fb

# ---------------- mundo: noche azulada ----------------
w = bpy.data.worlds.new("W"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes["Background"]
bg.inputs[0].default_value = (0.012, 0.016, 0.04, 1); bg.inputs[1].default_value = 1.0
vol = w.node_tree.nodes.new("ShaderNodeVolumePrincipled")
vol.inputs["Density"].default_value = 0.035; vol.inputs["Anisotropy"].default_value = 0.45
vol.inputs["Color"].default_value = (0.75, 0.8, 1.0, 1)
w.node_tree.links.new(vol.outputs[0], w.node_tree.nodes["World Output"].inputs["Volume"])

# ---------------- materiales ----------------
def mat(name, col, rough=0.5, emit=None, strength=0.0, metal=0.0, sss=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Radius"].default_value = (0.3, 0.12, 0.08)
        b.inputs["Subsurface Scale"].default_value = 0.03
    if coat: b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m

def wood(name, c1, c2, scale=18):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1, scale, 1)
    wv = nt.nodes.new("ShaderNodeTexWave"); wv.inputs["Scale"].default_value = 2.5
    wv.inputs["Distortion"].default_value = 6; wv.inputs["Detail"].default_value = 3
    cr = nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].color = (*c1, 1); cr.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs[0], wv.inputs["Vector"])
    nt.links.new(wv.outputs["Fac"], cr.inputs["Fac"]); nt.links.new(cr.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.28; b.inputs["Coat Weight"].default_value = 0.6
    return m

M_WOOD   = wood("caoba", (0.09, 0.025, 0.01), (0.25, 0.08, 0.03))
M_PINE   = wood("pino_barato", (0.35, 0.22, 0.11), (0.55, 0.38, 0.2), 10)
M_GOLD   = mat("oro", (1.0, 0.72, 0.3), 0.22, metal=1)
M_FLOOR  = mat("marmol", (0.06, 0.055, 0.06), 0.12, coat=0.5)
M_WALL   = mat("pared", (0.16, 0.11, 0.14), 0.85)
M_CURT   = mat("cortina", (0.22, 0.02, 0.04), 0.7)
M_BLACK  = mat("luto", (0.012, 0.012, 0.016), 0.55)
M_SUIT   = mat("traje", (0.02, 0.02, 0.028), 0.45, coat=0.2)
M_SKIN   = mat("piel", (0.86, 0.6, 0.46), 0.45, sss=0.25)
M_SKIN2  = mat("piel2", (0.62, 0.42, 0.3), 0.45, sss=0.25)
M_HAIR   = mat("pelo", (0.05, 0.03, 0.02), 0.5)
M_GREY   = mat("canas", (0.75, 0.74, 0.72), 0.6)
M_EYE    = mat("ojo", (0.95, 0.95, 0.95), 0.15)
M_PUPIL  = mat("pupila", (0.005, 0.005, 0.005), 0.05)
M_RED    = mat("corbata", (0.75, 0.02, 0.03), 0.4)
M_SHIRT  = mat("camisa", (0.9, 0.9, 0.88), 0.6)
M_STONE  = mat("piedra", (0.3, 0.31, 0.33), 0.92)
M_GRASS  = mat("hierba", (0.02, 0.06, 0.03), 0.95)
M_DIRT   = mat("tierra", (0.08, 0.045, 0.025), 1.0)
M_LABEL  = mat("etiqueta", (0.95, 0.92, 0.82), 0.6)
M_INK    = mat("tinta", (0.02, 0.02, 0.02), 0.5)
M_STAR   = mat("estrella", (1, 0.8, 0.1), 0.3, emit=(1, 0.72, 0.08), strength=9)
M_NEONR  = mat("neon_rojo", (1, 0.05, 0.05), 0.4, emit=(1, 0.04, 0.06), strength=14)
M_NEONW  = mat("neon_blanco", (1, 1, 1), 0.4, emit=(1, 0.93, 0.85), strength=7)
M_HALO   = mat("halo", (1, 0.9, 0.5), 0.3, emit=(1, 0.85, 0.4), strength=12)
M_FLAME  = mat("llama", (1, 0.6, 0.2), 0.5, emit=(1, 0.45, 0.12), strength=40)
M_WAX    = mat("cera", (0.92, 0.88, 0.78), 0.5, sss=0.4)
M_FLOWER = mat("lirio", (0.95, 0.95, 0.97), 0.6, sss=0.3)
M_LEAF   = mat("hoja", (0.05, 0.2, 0.06), 0.6)
M_CHAIR  = mat("silla", (0.2, 0.03, 0.05), 0.6)
M_JACKET = mat("chaqueta", (0.35, 0.27, 0.15), 0.8)
M_CAP    = mat("gorra", (0.1, 0.15, 0.3), 0.7)
M_PAPER  = mat("papel", (0.95, 0.95, 0.9), 0.7)
M_MOON   = mat("luna", (1, 1, 1), 1, emit=(0.8, 0.88, 1), strength=8)
M_TIE_B  = mat("corbata_jefe", (0.35, 0.3, 0.05), 0.4)

# ---------------- utilidades ----------------
def active(): return bpy.context.view_layer.objects.active

def smooth(o):
    for p in o.data.polygons: p.use_smooth = True

def box(name, loc, size, m, rot=(0, 0, 0), bev=0.0):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = active(); o.name = name; o.scale = (size[0]/2, size[1]/2, size[2]/2)
    o.data.materials.append(m)
    if bev:
        md = o.modifiers.new("b", 'BEVEL'); md.width = bev; md.segments = 3; md.affect = 'EDGES'
        smooth(o)
    return o

def sph(loc, r, m, scale=(1, 1, 1), seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg//2)
    o = active(); o.scale = scale; o.data.materials.append(m); smooth(o); return o

def cyl(loc, r, d, m, rot=(0, 0, 0), v=24):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, location=loc, rotation=rot, vertices=v)
    o = active(); o.data.materials.append(m); smooth(o); return o

def caps(loc, r, d, m, rot=(0, 0, 0)):
    """cápsula = cilindro + 2 esferas, unidas."""
    c = cyl(loc, r, d, m, rot)
    a = sph((0, 0, d/2), r, m); b = sph((0, 0, -d/2), r, m)
    for s in (a, b): s.parent = c
    return c

def text(body, loc, size, m, rot=(math.radians(90), 0, 0), font=None, extrude=0.02, align='CENTER', bev=0.004):
    bpy.ops.object.text_add(location=loc, rotation=rot)
    o = active(); d = o.data; d.body = body; d.size = size
    d.align_x = align; d.align_y = 'CENTER'; d.extrude = extrude; d.bevel_depth = bev
    if font or fb: d.font = font or fb
    d.materials.append(m); return o

def parent(children, root):
    for c in children:
        if c.parent is None: c.parent = root

def empty(name, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); e.location = loc; return e

def const(o):
    if o.animation_data and o.animation_data.action:
        for fc in o.animation_data.action.fcurves:
            for k in fc.keyframe_points: k.interpolation = 'CONSTANT'

def show(o, t_on, t_off):
    objs = [o] + list(o.children_recursive)
    for ob in objs:
        for fr, vis in ((1, False), (F(t_on), True), (F(t_off), False)):
            ob.hide_render = not vis; ob.keyframe_insert("hide_render", frame=fr)
        for fc in ob.animation_data.action.fcurves:
            if fc.data_path == "hide_render":
                for k in fc.keyframe_points: k.interpolation = 'CONSTANT'

def pop(o, t, s=1.0, dur=0.28):
    o.scale = (0.001,)*3; o.keyframe_insert("scale", frame=max(1, F(t) - 1))
    o.scale = (s*1.22,)*3; o.keyframe_insert("scale", frame=F(t + dur*0.65))
    o.scale = (s,)*3; o.keyframe_insert("scale", frame=F(t + dur))

def wobble(o, t0, t1, amp=3, every=3, axis=1, seed=1):
    rnd = random.Random(seed); base = o.rotation_euler.copy()
    for fr in range(F(t0), F(t1), every):
        r = base.copy(); r[axis] += math.radians(rnd.uniform(-amp, amp)); o.rotation_euler = r
        o.keyframe_insert("rotation_euler", frame=fr)
    o.rotation_euler = base; o.keyframe_insert("rotation_euler", frame=F(t1))

def candle(loc, h=0.5, energy=18):
    cyl((loc[0], loc[1], loc[2] + h/2), 0.035, h, M_WAX, v=16)
    f = sph((loc[0], loc[1], loc[2] + h + 0.035), 0.02, M_FLAME, (1, 1, 2.1), 12)
    bpy.ops.object.light_add(type='POINT', location=(loc[0], loc[1], loc[2] + h + 0.12))
    L = active(); L.data.energy = energy; L.data.color = (1, 0.55, 0.25); L.data.shadow_soft_size = 0.04
    # parpadeo
    rnd = random.Random(int(loc[0]*100 + loc[1]*10))
    for fr in range(1, F(DUR), 5):
        L.data.energy = energy * rnd.uniform(0.75, 1.15); L.data.keyframe_insert("energy", frame=fr)
    return L

def star(name, loc, r=0.12):
    me = bpy.data.meshes.new(name); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    bm = bmesh.new(); vs = []
    for i in range(10):
        a = math.pi/2 + i*math.pi/5; rr = r if i % 2 == 0 else r*0.42
        vs.append(bm.verts.new((math.cos(a)*rr, 0, math.sin(a)*rr)))
    f = bm.faces.new(vs); res = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in res["geom"] if isinstance(g, bmesh.types.BMVert)]: v.co.y += 0.035
    bm.to_mesh(me); bm.free(); o.location = loc; me.materials.append(M_STAR); return o

def coffin(name, loc, m, rot_z=0, lid_text=None):
    root = empty(name, (0, 0, 0))
    me = bpy.data.meshes.new(name + "_m"); o = bpy.data.objects.new(name + "_caja", me); sc.collection.objects.link(o)
    bm = bmesh.new()
    # silueta clásica hexagonal (vista en planta), extruida
    pts = [(-0.24, -1.0), (0.24, -1.0), (0.36, 0.45), (0.26, 1.0), (-0.26, 1.0), (-0.36, 0.45)]
    vs = [bm.verts.new((x, y, -0.2)) for x, y in pts]
    f = bm.faces.new(vs); res = bmesh.ops.extrude_face_region(bm, geom=[f])
    for v in [g for g in res["geom"] if isinstance(g, bmesh.types.BMVert)]: v.co.z += 0.42
    bm.to_mesh(me); bm.free(); me.materials.append(m)
    md = o.modifiers.new("b", 'BEVEL'); md.width = 0.03; md.segments = 4
    o.parent = root
    # tapa con moldura
    lid = box(name + "_tapa", (0, 0.05, 0.25), (0.5, 1.75, 0.08), m, bev=0.03); lid.parent = root
    cruz1 = box(name + "_c1", (0, 0.35, 0.3), (0.05, 0.42, 0.015), M_GOLD); cruz1.parent = root
    cruz2 = box(name + "_c2", (0, 0.45, 0.3), (0.24, 0.05, 0.015), M_GOLD); cruz2.parent = root
    for sx in (-1, 1):
        a = cyl((sx*0.35, -0.2, 0.0), 0.018, 1.0, M_GOLD, rot=(math.radians(90), 0, 0), v=12); a.parent = root
    root.location = loc; root.rotation_euler.z = rot_z
    return root

def label(name, loc, body):
    lb = box(name, (0, 0, 0), (0.46, 0.16, 0.012), M_LABEL, bev=0.004)
    t = text(body, (0, 0, 0.008), 0.075, M_INK, rot=(0, 0, 0), font=fb, extrude=0.001, bev=0)
    t.parent = lb; t.scale = (1/lb.scale[0], 1/lb.scale[1], 1/lb.scale[2]); t.location = (0, 0, 1.15)
    lb.location = loc; return lb

# ---------------- personajes (frente = -Y) ----------------
def face(root, z_head, r, brows="worry", pupil_dx=0.0, mouth="o", skin=M_SKIN):
    head = sph((0, 0, 0), r, skin, (1, 0.95, 1.08)); z = 0
    for sx in (-1, 1):
        e = sph((sx*r*0.36, -r*0.84, z + r*0.12), r*0.24, M_EYE, (1, 0.6, 1.15), 16); e.parent = head
        p = sph((sx*r*0.36 + pupil_dx, -r*1.0, z + r*0.1), r*0.11, M_PUPIL, (1, 0.5, 1), 12); p.parent = head
        ang = {"worry": sx*20, "angry": -sx*22, "happy": 0}[brows]
        b = box("ceja", (sx*r*0.36, -r*0.9, z + r*0.42), (r*0.36, r*0.08, r*0.08), M_HAIR if skin == M_SKIN else M_GREY,
                rot=(0, math.radians(ang), 0), bev=0.006); b.parent = head
        ear = sph((sx*r*0.98, 0, z), r*0.2, skin, (0.5, 1, 1.2), 12); ear.parent = head
    nose = sph((0, -r*1.0, z - r*0.05), r*0.14, skin, (1, 1, 1.2), 12); nose.parent = head
    if mouth == "o":
        mo = sph((0, -r*0.9, z - r*0.42), r*0.11, M_PUPIL, (1.1, 0.5, 1.4), 12)
    elif mouth == "smile":
        bpy.ops.mesh.primitive_torus_add(location=(0, -r*0.9, z - r*0.32), major_radius=r*0.26, minor_radius=r*0.035,
                                         rotation=(math.radians(90), 0, 0))
        mo = active(); mo.data.materials.append(M_PUPIL)
        bm = bmesh.new(); bm.from_mesh(mo.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > -r*0.05], context='VERTS')  # media sonrisa
        bm.to_mesh(mo.data); bm.free(); smooth(mo)
    else:
        mo = box("boca", (0, -r*0.9, z - r*0.42), (r*0.4, r*0.06, r*0.06), M_PUPIL, bev=0.005)
    mo.parent = head
    head.parent = root; head.location = (0, 0, z_head)
    return head

def make_leo(name, loc, rot_z=0):
    root = empty(name)
    for sx in (-1, 1):
        l = cyl((sx*0.09, 0, 0.42), 0.075, 0.8, M_SUIT); l.parent = root
        s = sph((sx*0.09, -0.06, 0.04), 0.085, M_BLACK, (1, 1.8, 0.6)); s.parent = root
    body = caps((0, 0, 1.08), 0.2, 0.45, M_SUIT); body.scale = (1, 0.72, 1); body.parent = root
    sh = box("camisa", (0, -0.14, 1.28), (0.14, 0.02, 0.24), M_SHIRT, rot=(math.radians(-8), 0, 0)); sh.parent = root
    tie = box("corbata", (0, -0.155, 1.2), (0.055, 0.02, 0.34), M_RED, rot=(math.radians(-6), 0, math.radians(4)), bev=0.008); tie.parent = root
    bd = box("chapa", (0.11, -0.15, 1.24), (0.1, 0.01, 0.045), M_PAPER, bev=0.003); bd.parent = root
    bt = text("LEO", (0.11, -0.157, 1.24), 0.03, M_RED, extrude=0.001, bev=0); bt.parent = root
    for sx in (-1, 1):  # brazos (mangas largas: el traje le queda grande)
        a = caps((sx*0.27, 0, 1.0), 0.065, 0.48, M_SUIT, rot=(0, math.radians(sx*8), 0)); a.parent = root
        h = sph((sx*0.3, 0, 0.7), 0.06, M_SKIN); h.parent = root
    neck = cyl((0, 0, 1.5), 0.06, 0.12, M_SKIN); neck.parent = root
    headpiv = empty(name + "_cabeza", (0, 0, 1.55)); headpiv.parent = root
    hd = face(headpiv, 0.22, 0.24, "worry", 0.0, "o")
    rnd = random.Random(3)
    for i in range(16):  # pelo despeinado
        a = rnd.uniform(0, 2*math.pi); rr = rnd.uniform(0.05, 0.17)
        x, y = math.cos(a)*rr, math.sin(a)*rr*0.9 + 0.03
        hs = sph((x, y, 0.4 + rnd.uniform(-0.02, 0.05)), rnd.uniform(0.07, 0.11), M_HAIR, (1, 1, 0.8), 12)
        hs.parent = headpiv
    fr = sph((0.03, -0.17, 0.42), 0.1, M_HAIR, (1.6, 0.6, 0.6), 12); fr.rotation_euler.y = 0.3; fr.parent = headpiv
    root.location = loc; root.rotation_euler.z = rot_z
    return root, headpiv

def make_boss(name, loc, rot_z=0):
    root = empty(name)
    for sx in (-1, 1):
        l = cyl((sx*0.12, 0, 0.4), 0.09, 0.78, M_SUIT); l.parent = root
        s = sph((sx*0.12, -0.06, 0.04), 0.1, M_BLACK, (1, 1.8, 0.6)); s.parent = root
    belly = sph((0, -0.02, 1.08), 0.36, M_SUIT, (1, 0.9, 1.05)); belly.parent = root
    sh = box("camisa", (0, -0.3, 1.3), (0.14, 0.02, 0.2), M_SHIRT, rot=(math.radians(-25), 0, 0)); sh.parent = root
    tie = box("corbata", (0, -0.31, 1.18), (0.07, 0.02, 0.3), M_TIE_B, rot=(math.radians(-25), 0, 0), bev=0.008); tie.parent = root
    for sx in (-1, 1):
        a = caps((sx*0.4, 0, 1.05), 0.08, 0.42, M_SUIT, rot=(0, math.radians(sx*12), 0)); a.parent = root
        h = sph((sx*0.45, -0.02, 0.78), 0.075, M_SKIN2); h.parent = root
    headpiv = empty(name + "_cabeza", (0, 0, 1.62)); headpiv.parent = root
    hd = face(headpiv, 0.0, 0.22, "happy", 0.0, "smile", skin=M_SKIN2)
    mus = sph((0, -0.215, -0.04), 0.07, M_GREY, (2.0, 0.6, 0.7), 12); mus.parent = headpiv
    for sx in (-1, 1):
        g = sph((sx*0.2, 0.02, 0.05), 0.07, M_GREY, (0.6, 1.2, 1), 12); g.parent = headpiv
    bpy.ops.mesh.primitive_torus_add(location=(-0.077, -0.205, 0.035), major_radius=0.06, minor_radius=0.007, rotation=(math.radians(90), 0, 0))
    g1 = active(); g1.data.materials.append(M_GOLD); g1.parent = headpiv
    bpy.ops.mesh.primitive_torus_add(location=(0.077, -0.205, 0.035), major_radius=0.06, minor_radius=0.007, rotation=(math.radians(90), 0, 0))
    g2 = active(); g2.data.materials.append(M_GOLD); g2.parent = headpiv
    root.location = loc; root.rotation_euler.z = rot_z
    return root, headpiv

def make_person(name, loc, rot_z=0, m=M_BLACK, h=1.0, skin=M_SKIN, hat=None, face_on=True, brows="worry", mouth="line", hair=M_HAIR):
    root = empty(name)
    for sx in (-1, 1):
        l = cyl((sx*0.1, 0, 0.4*h), 0.08, 0.8*h, M_BLACK); l.parent = root
    body = caps((0, 0, 1.05*h), 0.22, 0.42*h, m); body.scale = (1, 0.75, 1); body.parent = root
    for sx in (-1, 1):
        a = caps((sx*0.29, 0, 1.0*h), 0.07, 0.45*h, m, rot=(0, math.radians(sx*8), 0)); a.parent = root
    headpiv = empty(name + "_cabeza", (0, 0, 1.5*h + 0.18)); headpiv.parent = root
    if face_on:
        hd = face(headpiv, 0.0, 0.19, brows, 0.0, mouth, skin=skin)
        hr = sph((0, 0.04, 0.08), 0.2, hair, (1.02, 1.0, 0.85), 16); hr.parent = headpiv
    else:
        hd = sph((0, 0, 0), 0.19, m); hd.parent = headpiv
    if hat == "cap":
        c = sph((0, 0.0, 0.1), 0.2, M_CAP, (1, 1, 0.6), 16); c.parent = headpiv
        v = box("visera", (0, -0.2, 0.08), (0.26, 0.18, 0.02), M_CAP, bev=0.01); v.parent = headpiv
    if hat == "veil":
        v = sph((0, 0.02, 0.12), 0.215, M_BLACK, (1, 1, 0.9), 16); v.parent = headpiv
    root.location = loc; root.rotation_euler.z = rot_z
    return root, headpiv

def lilies(cx, cy, cz, n=18, spread=1.2, seed=1):
    rnd = random.Random(seed)
    for i in range(n):
        x = cx + rnd.uniform(-spread, spread); y = cy + rnd.uniform(-0.15, 0.15); z = cz + rnd.uniform(0, 0.7)
        sph((x, y, z), rnd.uniform(0.08, 0.12), M_FLOWER, (1, 1, 0.8), 12)
        sph((x + 0.1, y + 0.05, z - 0.05), 0.07, M_LEAF, (1.6, 0.5, 0.4), 8)

def room(x0, w=9, d=10, h=4.5, curtains=True):
    box("suelo", (x0, 0, -0.05), (w, d, 0.1), M_FLOOR)
    box("pared", (x0, d/2, h/2), (w, 0.2, h), M_WALL)
    box("paredL", (x0 - w/2, 0, h/2), (0.2, d, h), M_WALL)
    box("paredR", (x0 + w/2, 0, h/2), (0.2, d, h), M_WALL)
    if curtains:
        for i in range(14):
            cyl((x0 - 2.2 + i*0.34, d/2 - 0.25, h/2), 0.17, h, M_CURT, v=12)

# ======================================================================
# TIEMPOS (segundos en el audio final)
# 0.0  Gancho Leo           | 5.3 Título (narrador)  | 10.2 sala ataúdes
# 21.0 funeral              | 31.0 velatorio vacío   | 37.6 jefe
# 43.0 cementerio infinito  | 48.3 PARTE 2
# ======================================================================
random.seed(7)

# ---------------- SET 1 · tumba (x=0) ----------------
X = 0
box("cesped", (X, 4, -0.05), (30, 30, 0.1), M_GRASS)
lap = box("lapida", (X, 1.2, 0.65), (0.95, 0.18, 1.3), M_STONE, bev=0.06)
cyl((X, 1.2, 1.3), 0.475, 0.18, M_STONE, rot=(math.radians(90), 0, 0))
text("D.E.P.", (X, 1.09, 1.15), 0.2, M_INK, font=fs, extrude=0.005)
text("ERNESTO\n1934–2026", (X, 1.09, 0.7), 0.11, M_INK, font=fs, extrude=0.004)
mont = box("monticulo", (X, 0.0, 0.08), (0.95, 2.0, 0.3), M_DIRT, bev=0.12)
pala = cyl((X + 0.85, -0.3, 0.6), 0.02, 1.2, M_PINE, rot=(0, math.radians(15), 0))
box("pala_hoja", (X + 1.0, -0.3, 0.05), (0.22, 0.03, 0.28), M_GOLD, rot=(0, math.radians(15), 0))
for i in range(5):
    candle((X - 0.6 + i*0.3, 0.95, 0), 0.18 + 0.07*(i % 3), 10)
for j in range(3):  # lápidas de fondo
    for i in range(-3, 4):
        if i == 0 and j == 0: continue
        hgt = random.uniform(0.7, 1.2)
        box("bg", (X + i*1.7 + random.uniform(-0.2, 0.2), 3.5 + j*2.2, hgt/2), (0.7, 0.16, hgt), M_STONE,
            rot=(random.uniform(-0.1, 0.1), 0, random.uniform(-0.1, 0.1)), bev=0.03)
leo1, leo1h = make_leo("leo1", (X - 0.75, -0.6, 0), math.radians(-15))
wobble(leo1h, 0, 5.3, 4, 3, 1, 11)      # tiembla de nervios
stars = [star(f"st{i}", (X - 0.6 + i*0.3, -0.1, 2.15)) for i in range(5)]
for i, s in enumerate(stars): pop(s, 2.6 + i*0.22)
goog = text("RESEÑA: «¡Precioso todo!»", (X, -0.1, 1.88), 0.1, M_NEONW, extrude=0.005)
pop(goog, 3.9); show(goog, 3.8, 5.3)
bpy.ops.object.light_add(type='SPOT', location=(X + 2.5, -3.5, 4.5)); sp = active()
sp.data.energy = 900; sp.data.spot_size = math.radians(40); sp.data.spot_blend = 0.6; sp.data.color = (0.55, 0.68, 1)
sp.rotation_euler = (math.radians(48), 0, math.radians(35)); sp.data.shadow_soft_size = 0.4
bpy.ops.object.light_add(type='AREA', location=(X - 2, 2.5, 2)); rim = active()
rim.data.energy = 300; rim.data.size = 1.5; rim.data.color = (0.4, 0.55, 1); rim.rotation_euler = (math.radians(-110), 0, math.radians(-40))
sph((X - 6, 30, 14), 2.2, M_MOON)

# ---------------- SET 2 · título neón (x=20) ----------------
X = 20
box("muro_ladrillo", (X, 1, 2), (10, 0.3, 6), mat("ladrillo", (0.12, 0.05, 0.05), 0.8))
box("acera", (X, -1, -0.05), (10, 6, 0.1), M_FLOOR)
neon1 = text("FUNERARIA", (X, 0.8, 2.75), 0.55, M_NEONR, extrude=0.04)
neon2 = text("LOW COST", (X, 0.8, 2.05), 0.75, M_NEONW, extrude=0.04)
neon3 = text("«Te enterramos por menos»", (X, 0.8, 1.45), 0.17, M_NEONR, extrude=0.02)
cap1 = text("CAPÍTULO 1", (X, 0.0, 0.95), 0.2, M_NEONW, extrude=0.02)
cap2 = text("El muerto equivocado", (X, 0.0, 0.62), 0.24, M_STAR, font=fs, extrude=0.02)
pop(cap1, 6.9); pop(cap2, 7.6)
# parpadeo del neón "LOW COST"
nb = M_NEONW.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
for fr, v in ((F(5.3), 0), (F(5.5), 7), (F(5.6), 0.5), (F(5.75), 7), (F(6.4), 7), (F(6.45), 1), (F(6.55), 7), (F(48.3), 7)):
    nb.default_value = v; nb.keyframe_insert("default_value", frame=fr)
const(M_NEONW.node_tree)
bpy.ops.object.light_add(type='AREA', location=(X, -0.5, 2.4)); nl = active()
nl.data.energy = 120; nl.data.size = 3; nl.data.color = (1, 0.2, 0.25); nl.rotation_euler = (math.radians(-90), 0, 0)
nl.rotation_euler = (math.radians(90), 0, 0)
cat_body = sph((X + 1.6, -0.4, 0.18), 0.17, M_BLACK, (1.4, 0.8, 0.9))  # gato negro, por supuesto
cat_head = sph((X + 1.38, -0.45, 0.4), 0.11, M_BLACK)
for sx in (-1, 1):
    sph((X + 1.38 + sx*0.04, -0.55, 0.42), 0.022, M_STAR, (1, 0.5, 1), 8)

# ---------------- SET 3 · sala de ataúdes (x=40) ----------------
X = 40
room(X)
cE = coffin("ataud_ernesto", (X - 0.85, 0.6, 0.85), M_WOOD)
cR = coffin("ataud_ramon", (X + 0.85, 0.6, 0.85), M_PINE)
for x in (X - 0.85, X + 0.85):
    box("caballete", (x, 0.6, 0.32), (0.55, 1.6, 0.64), M_CURT, bev=0.02)
lab_E = label("etiq_E", (X - 0.85, -0.15, 1.15), "ERNESTO")
lab_R = label("etiq_R", (X + 0.85, -0.15, 1.15), "RAMÓN")
halo = None
bpy.ops.mesh.primitive_torus_add(location=(X - 0.85, 0.6, 1.75), major_radius=0.25, minor_radius=0.025)
halo = active(); halo.data.materials.append(M_HALO); halo.rotation_euler.x = math.radians(65)
info_E = text("92 años · un santo", (X - 0.85, 0.3, 2.15), 0.13, M_NEONW, extrude=0.01)
info_R = text("Debe: medio barrio", (X + 0.85, 0.3, 2.15), 0.13, M_NEONR, extrude=0.01)
moscas = []
for i in range(5):
    mo = sph((X + 0.85 + random.uniform(-0.3, 0.3), 0.6, 1.6 + random.uniform(-0.1, 0.2)), 0.025, M_PUPIL, (1, 1, 1), 8)
    moscas.append(mo)
    for k, fr in enumerate(range(F(16.0), F(18.8), 4)):
        mo.location = (X + 0.85 + random.uniform(-0.35, 0.35), 0.6 + random.uniform(-0.3, 0.3), 1.55 + random.uniform(-0.1, 0.3))
        mo.keyframe_insert("location", frame=fr)
    show(mo, 16.0, 18.8)
pop(halo, 13.2); show(halo, 13.0, 21.0)
pop(info_E, 13.3); pop(info_R, 16.3)
show(info_E, 13.2, 18.6); show(info_R, 16.2, 18.6)
# intercambio de etiquetas (19.0 → 20.6) en arco
for lb, sx in ((lab_E, +1), (lab_R, -1)):
    x0 = lb.location.x
    lb.keyframe_insert("location", frame=F(19.0)); lb.keyframe_insert("rotation_euler", frame=F(19.0))
    lb.location = (x0 + sx*0.85, -0.6, 1.75); lb.rotation_euler = (0, 0, math.radians(180)); lb.keyframe_insert("location", frame=F(19.8)); lb.keyframe_insert("rotation_euler", frame=F(19.8))
    lb.location = (x0 + sx*1.7, -0.15, 1.15); lb.rotation_euler = (0, 0, math.radians(360)); lb.keyframe_insert("location", frame=F(20.6)); lb.keyframe_insert("rotation_euler", frame=F(20.6))
leo3, leo3h = make_leo("leo3", (X + 0.0, -1.0, 0), 0)
bpy.ops.object.light_add(type='AREA', location=(X, -3.5, 2.2)); fl = active(); fl.data.energy = 90; fl.data.size = 1.5; fl.data.color = (1, 0.8, 0.65); fl.rotation_euler = (math.radians(75), 0, 0)
leo3h.keyframe_insert("rotation_euler", frame=F(10.2))
leo3h.rotation_euler.z = math.radians(25); leo3h.keyframe_insert("rotation_euler", frame=F(13.0))
leo3h.rotation_euler.z = math.radians(-25); leo3h.keyframe_insert("rotation_euler", frame=F(16.2))
leo3h.rotation_euler.z = 0; leo3h.keyframe_insert("rotation_euler", frame=F(18.7))
wobble(leo3h, 18.7, 21.0, 5, 2, 0, 5)
for i in range(3): candle((X - 2.6 + i*0.2, 2.4, 0), 1.0 + 0.1*i, 25)
for i in range(3): candle((X + 2.2 + i*0.2, 2.4, 0), 1.0 + 0.1*i, 25)
lilies(X, 2.6, 0.3, 14, 1.4, 3)
bpy.ops.object.light_add(type='AREA', location=(X, -0.5, 4.0)); a = active()
a.data.energy = 220; a.data.size = 2.5; a.data.color = (0.75, 0.8, 1)
bpy.ops.object.light_add(type='SPOT', location=(X, 0.6, 4.2)); s2 = active()
s2.data.energy = 500; s2.data.spot_size = math.radians(55); s2.data.color = (1, 0.8, 0.6); s2.data.shadow_soft_size = 0.3

# ---------------- SET 4 · funeral lleno (x=60) ----------------
X = 60
room(X, 11, 14)
cF = coffin("ataud_funeral", (X, 2.4, 0.85), M_PINE, rot_z=math.radians(90))
box("caballeteF", (X, 2.4, 0.32), (1.6, 0.55, 0.64), M_CURT, bev=0.02)
lF = label("etiqF", (X, 1.95, 1.15), "ERNESTO")
lF.rotation_euler = (math.radians(70), 0, 0)
retrato = box("marco", (X - 1.35, 2.6, 1.6), (0.55, 0.05, 0.7), M_GOLD, bev=0.02)
text("ERNESTO", (X - 1.35, 2.56, 1.25), 0.07, M_INK, extrude=0.002, bev=0)
box("foto", (X - 1.35, 2.57, 1.62), (0.45, 0.01, 0.58), mat("foto", (0.5, 0.45, 0.4), 0.6))
sph((X - 1.35, 2.555, 1.68), 0.13, M_SKIN, (1, 0.3, 1.1)); sph((X - 1.35, 2.553, 1.8), 0.13, M_GREY, (1.1, 0.3, 0.5))
lilies(X, 3.2, 0.2, 26, 1.8, 9)
priest, priesth = make_person("cura", (X + 1.1, 2.9, 0), math.radians(10), m=mat("sotana", (0.02, 0.02, 0.02), 0.5), brows="happy", mouth="line", hair=M_GREY)
box("alzacuello", (X + 1.1, 2.73, 1.47), (0.12, 0.02, 0.04), M_SHIRT)
wobble(priesth, 24.3, 27.3, 4, 6, 0, 8)
mourners = []
for r in range(4):
    for c in range(6):
        x = X - 2.6 + c*1.05 + random.uniform(-0.12, 0.12); y = -0.2 - r*1.2
        p, ph = make_person(f"m{r}{c}", (x, y, 0), math.radians(180 + random.uniform(-10, 10)),
                            h=random.uniform(0.92, 1.08), hat="veil" if random.random() < 0.35 else None, face_on=True, mouth="o", skin=random.choice((M_SKIN, M_SKIN2)), hair=random.choice((M_HAIR, M_GREY, M_HAIR)))
        mourners.append(ph)
        wobble(ph, 21.0, 24.3, 6, 4, 0, r*10 + c)   # sollozos
        box(f"silla{r}{c}", (x, y - 0.1, 0.25), (0.5, 0.5, 0.5), M_CHAIR, bev=0.03)
gritador, grh = make_person("gritador", (X - 2.2, -5.5, 0), math.radians(150), m=M_JACKET, brows="angry", mouth="o", hat="cap")
grito = text("¡ME DEBE\n600 €!", (X - 2.0, -5.2, 2.65), 0.27, M_NEONR, rot=(math.radians(90), 0, math.radians(150)), extrude=0.03)
pop(grito, 29.1, 1.0, 0.3); show(grito, 29.0, 31.0)
wobble(grh, 29.0, 31.0, 8, 2, 1, 4)
# todos giran la cabeza hacia el gritador
for ph in mourners:
    ph.keyframe_insert("rotation_euler", frame=F(29.2))
    ph.rotation_euler.z = math.radians(160); ph.keyframe_insert("rotation_euler", frame=F(29.6))
for i in range(6): candle((X - 1.8 + i*0.7, 3.9, 0), 1.2, 20)
bpy.ops.object.light_add(type='AREA', location=(X, -1, 4.2)); a = active()
a.data.energy = 900; a.data.size = 5; a.data.color = (0.75, 0.8, 1)
bpy.ops.object.light_add(type='AREA', location=(X, -7, 2.5)); fa = active(); fa.data.energy = 500; fa.data.size = 4; fa.data.color = (1, 0.8, 0.6); fa.rotation_euler = (math.radians(80), 0, 0)
bpy.ops.object.light_add(type='AREA', location=(X, 1.2, 2.6)); fb2 = active(); fb2.data.energy = 250; fb2.data.size = 3; fb2.data.color = (1, 0.75, 0.55); fb2.rotation_euler = (math.radians(-80), 0, 0)
bpy.ops.object.light_add(type='SPOT', location=(X, 1.5, 4.3)); s3 = active()
s3.data.energy = 700; s3.data.spot_size = math.radians(45); s3.data.color = (1, 0.8, 0.55)

# ---------------- SET 5 · velatorio vacío (x=80) ----------------
X = 80
room(X, 11, 14)
cV = coffin("ataud_vacio", (X, 2.4, 0.85), M_WOOD, rot_z=math.radians(90))
box("caballeteV", (X, 2.4, 0.32), (1.6, 0.55, 0.64), M_CURT, bev=0.02)
lV = label("etiqV", (X, 1.95, 1.15), "RAMÓN"); lV.rotation_euler = (math.radians(70), 0, 0)
for r in range(4):
    for c in range(6):
        box(f"sv{r}{c}", (X - 2.6 + c*1.05, -0.3 - r*1.2, 0.25), (0.5, 0.5, 0.5), M_CHAIR, bev=0.03)
casero, caseroh = make_person("casero", (X + 0.75, 1.3, 0), math.radians(200), m=M_JACKET, skin=M_SKIN2, hat="cap", brows="angry", mouth="smile")
rec = box("recibo", (X + 0.55, 1.6, 1.05), (0.2, 0.01, 0.28), M_PAPER, rot=(0, 0, math.radians(20)))
text("RECIBO\nPAGADO", (X + 0.55, 1.61, 1.05), 0.035, M_RED, rot=(math.radians(90), 0, math.radians(200)), extrude=0.001, bev=0)
quieto = text("«Por fin\nte veo quieto»", (X + 0.75, 1.2, 2.3), 0.2, M_NEONW, rot=(math.radians(90), 0, math.radians(180)), font=fs, extrude=0.015)
pop(quieto, 35.8); show(quieto, 35.7, 37.6)
lily_single = sph((X - 0.2, 2.0, 1.12), 0.07, M_FLOWER)  # una sola flor, triste
candle((X - 1.0, 3.2, 0), 1.0, 15)
bpy.ops.object.light_add(type='SPOT', location=(X, 1.6, 4.4)); s4 = active()
s4.data.energy = 650; s4.data.spot_size = math.radians(32); s4.data.spot_blend = 0.4; s4.data.color = (0.8, 0.85, 1)
bpy.ops.object.light_add(type='AREA', location=(X, -4, 3)); a = active(); a.data.energy = 260; a.data.size = 4; a.data.color = (0.45, 0.55, 1); a.rotation_euler = (math.radians(70), 0, 0)
bpy.ops.object.light_add(type='AREA', location=(X + 0.4, 3.0, 2.2)); cf = active(); cf.data.energy = 120; cf.data.size = 1; cf.data.color = (1, 0.75, 0.55); cf.rotation_euler = (math.radians(-75), 0, math.radians(-15))

# ---------------- SET 6 · jefe + cementerio infinito (x=120) ----------------
X = 120
box("campo", (X, 48, -0.05), (60, 116, 0.1), M_GRASS)
box("sendero", (X, 20, -0.04), (1.6, 60, 0.1), M_DIRT)
boss, bossh = make_boss("jefe", (X + 0.45, -1.0, 0), math.radians(-20))
leo6, leo6h = make_leo("leo6", (X - 0.5, -1.1, 0), math.radians(25))
wobble(leo6h, 37.6, 43.0, 4, 3, 1, 21)
bossh.keyframe_insert("rotation_euler", frame=F(39.8))
bossh.rotation_euler.z = math.radians(30); bossh.keyframe_insert("rotation_euler", frame=F(40.4))
# el jefe se gira lentamente hacia el cementerio
boss.keyframe_insert("rotation_euler", frame=F(43.0))
boss.rotation_euler.z = math.radians(180); boss.keyframe_insert("rotation_euler", frame=F(45.5))
for i in range(-17, 18):
    for j in range(1, 40):
        if abs(i) < 1: continue
        x = X + i*1.6 + random.uniform(-0.2, 0.2); y = j*1.8 + random.uniform(-0.2, 0.2)
        hgt = random.uniform(0.6, 1.15)
        if random.random() < 0.2:
            box("cruz", (x, y, hgt*0.6), (0.1, 0.1, hgt*1.2), M_STONE); box("cruzb", (x, y, hgt*0.9), (0.5, 0.1, 0.1), M_STONE)
        else:
            box("t", (x, y, hgt/2), (0.6, 0.15, hgt), M_STONE, rot=(random.uniform(-0.08, 0.08), 0, random.uniform(-0.1, 0.1)))
bpy.ops.object.light_add(type='SUN', location=(X, 0, 10)); sn = active()
sn.data.energy = 1.6; sn.data.color = (0.5, 0.62, 1); sn.rotation_euler = (math.radians(65), 0, math.radians(195)); sn.data.angle = math.radians(3)
sph((X + 14, 95, 28), 4, M_MOON)
bpy.ops.object.light_add(type='AREA', location=(X, -3.5, 2.5)); a = active()
a.data.energy = 250; a.data.size = 2; a.data.color = (1, 0.75, 0.55); a.rotation_euler = (math.radians(70), 0, 0)
etiquetas_vuelan = []
for k in range(12):   # etiquetas sobre tumbas: ninguna cuadra
    t = text(random.choice(["¿ERNESTO?", "¿RAMÓN?", "¿?", "¿PACO?", "¿LOLI?"]),
             (X + random.uniform(-9, 9), random.uniform(4, 22), random.uniform(1.4, 2.2)), 0.85, M_NEONR, rot=(math.radians(60), 0, 0), extrude=0.03)
    pop(t, 45.3 + k*0.12, 1.0); show(t, 45.2, 48.3)

# ---------------- SET 7 · PARTE 2 (x=160) ----------------
X = 160
box("fondo7", (X, 2, 2), (12, 0.2, 10), M_BLACK)
p2 = text("PARTE 2", (X, 0, 1.3), 0.75, M_NEONR, extrude=0.08)
p2b = text("mañana", (X, 0, 0.5), 0.38, M_NEONW, font=fs, extrude=0.03)
p2c = text("(si no nos cierran)", (X, 0, 0.1), 0.14, M_STAR, extrude=0.01)
pop(p2, 48.4, 1.0, 0.35); pop(p2b, 49.6, 1.0, 0.3); pop(p2c, 50.3)
lo, loh = make_leo("leo7", (X + 1.3, 0.3, 0), math.radians(-30))
lo.scale = (0.55, 0.55, 0.55)
bpy.ops.object.light_add(type='AREA', location=(X, -2.5, 3)); active().data.energy = 120

# ======================================================================
# CÁMARA — planos con cortes secos
# ======================================================================
bpy.ops.object.camera_add(); cam = active(); sc.camera = cam
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 3.2
tgt = empty("foco"); cam.data.dof.focus_object = tgt
tc = cam.constraints.new('TRACK_TO'); tc.target = tgt; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'

shots = [  # (t0, t1, cam0, cam1, foco0, foco1, lente)
    (0.0, 2.45,  (-0.3, -3.3, 1.75), (-0.45, -2.6, 1.7), (-0.75, -0.6, 1.5), (-0.75, -0.6, 1.55), 42),   # Leo CU
    (2.45, 5.3,  (0.3, -3.6, 1.4),  (0.3, -4.2, 1.6),   (0, 0.0, 1.5), (0, 0.0, 1.6), 30),              # estrellas
    (5.3, 10.2,  (20, -4.6, 1.6),   (20, -3.6, 1.6),    (20, 0.6, 1.75), (20, 0.6, 1.75), 32),          # título neón
    (10.2, 13.0, (40, -6.0, 2.3),   (40, -4.8, 2.0),    (40, 0.3, 1.2), (40, 0.3, 1.2), 30),            # sala
    (13.0, 16.2, (38.8, -1.9, 1.7), (38.9, -1.5, 1.7),  (39.15, 0.4, 1.5), (39.15, 0.4, 1.55), 38),     # Ernesto
    (16.2, 18.7, (41.1, -1.9, 1.7), (41.0, -1.5, 1.7),  (40.85, 0.4, 1.5), (40.85, 0.4, 1.55), 38),     # Ramón
    (18.7, 21.0, (40, -1.7, 3.7),   (40, -1.5, 3.5),    (40, -0.15, 1.15), (40, -0.15, 1.2), 30),         # cambio etiquetas
    (21.0, 24.3, (60, -9.5, 2.0),   (60, -7.5, 1.9),    (60, 2.4, 1.1), (60, 2.4, 1.1), 30),            # funeral
    (24.3, 27.3, (61.5, 0.6, 1.75), (61.4, 0.9, 1.75),  (61.1, 2.9, 1.65), (61.1, 2.9, 1.7), 40),       # cura
    (27.3, 29.0, (60.0, 1.6, 2.2),  (60.0, 1.4, 2.2),   (60, -2.0, 1.2), (60, -2.0, 1.2), 28),          # público
    (29.0, 31.0, (59.2, -3.2, 2.0), (59.5, -3.0, 2.1),  (57.9, -5.4, 2.0), (57.9, -5.4, 2.1), 30),      # ¡me debe!
    (31.0, 35.6, (80, -8.5, 2.4),   (80, -6.0, 2.0),    (80, 1.8, 1.0), (80, 1.8, 1.0), 30),            # velatorio vacío
    (35.6, 37.6, (79.9, 3.6, 1.95), (80.0, 3.3, 1.95),  (80.75, 1.3, 1.9), (80.75, 1.3, 1.95), 34),       # casero
    (37.6, 43.0, (120.1, -4.1, 1.75),(120.0, -3.6, 1.75),(120, -1.0, 1.6), (120, -1.0, 1.6), 38),       # Leo + jefe
    (43.0, 48.3, (120, -3.2, 1.8),  (120, -10, 9.5),    (120, -1.0, 1.4), (120, 22, 0.0), 24),          # grúa: cementerio
    (48.3, 51.2, (160, -5.2, 0.95), (160, -4.6, 0.95),  (160, 0, 0.9), (160, 0, 0.9), 35),              # PARTE 2
]
for (t0, t1, c0, c1, f0, f1, lens) in shots:
    a, b = F(t0), max(F(t0) + 1, F(t1) - 1)
    cam.location = c0; cam.keyframe_insert("location", frame=a)
    cam.location = c1; cam.keyframe_insert("location", frame=b)
    tgt.location = f0; tgt.keyframe_insert("location", frame=a)
    tgt.location = f1; tgt.keyframe_insert("location", frame=b)
    cam.data.lens = lens; cam.data.keyframe_insert("lens", frame=a)
for o in (cam, tgt):
    for fc in o.animation_data.action.fcurves:
        for i, k in enumerate(fc.keyframe_points):
            k.interpolation = 'SINE' if i % 2 == 0 else 'CONSTANT'
            k.easing = 'EASE_IN_OUT'
const(cam.data)
# pequeño temblor de cámara en mano (vía ruido en el foco)
for fc in tgt.animation_data.action.fcurves:
    n = fc.modifiers.new('NOISE'); n.scale = 25; n.strength = 0.02

# ---------------- compositor: bloom + viñeta ----------------
sc.use_nodes = True
nt = sc.node_tree; nt.nodes.clear()
rl = nt.nodes.new("CompositorNodeRLayers")
gl = nt.nodes.new("CompositorNodeGlare"); gl.glare_type = 'FOG_GLOW'; gl.quality = 'MEDIUM'; gl.threshold = 1.2; gl.size = 6; gl.mix = -0.85
lens = nt.nodes.new("CompositorNodeLensdist"); lens.inputs["Dispersion"].default_value = 0.012; lens.use_fit = True
ell = nt.nodes.new("CompositorNodeEllipseMask"); ell.width = 0.95; ell.height = 0.8
blur = nt.nodes.new("CompositorNodeBlur"); blur.size_x = blur.size_y = 140; blur.use_relative = False
mix = nt.nodes.new("CompositorNodeMixRGB"); mix.blend_type = 'MULTIPLY'
cb = nt.nodes.new("CompositorNodeColorBalance"); cb.correction_method = 'LIFT_GAMMA_GAIN'
cb.lift = (0.96, 1.0, 1.07); cb.gain = (1.06, 1.0, 0.94)
out = nt.nodes.new("CompositorNodeComposite")
L = nt.links.new
L(rl.outputs["Image"], gl.inputs["Image"]); L(gl.outputs["Image"], lens.inputs["Image"])
L(ell.outputs["Mask"], blur.inputs["Image"])
inv = nt.nodes.new("CompositorNodeMath"); inv.operation = 'MULTIPLY_ADD'
inv.inputs[1].default_value = 0.55; inv.inputs[2].default_value = 0.45
L(blur.outputs["Image"], inv.inputs[0])
L(lens.outputs["Image"], mix.inputs[1]); L(inv.outputs[0], mix.inputs[2])
L(mix.outputs["Image"], cb.inputs["Image"]); L(cb.outputs["Image"], out.inputs["Image"])

bpy.ops.wm.save_as_mainfile(filepath="/home/user/js.org/tiktok/funeraria_ep1.blend")
print("ESCENA OK  frames:", sc.frame_start, "-", sc.frame_end)
