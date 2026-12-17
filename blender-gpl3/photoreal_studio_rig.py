# SPDX-License-Identifier: GPL-3.0-or-later
"""
Antigravity Creative Studio — Upgraded Photorealistic Blender 5.3+ Production Template (v2 Refined)
(Requires Blender `bpy` Python API — distributed under GPL-3.0-or-later)
Improvements from visual critique:
- Real hollow stepped lens hood + matte black anti-reflective inner baffle + recessed multi-element glass
- Fine bead-blasted anodized micro-grain (Scale=320) instead of blotchy macro noise
- Calibrated 52mm camera framing with clean breathing room around the architectural oak plinth
"""

from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

import bmesh
import bpy

ASSETS_ROOT = Path(r"D:\antigravity-tools\creative-assets")


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_agx_color_management(scene: bpy.types.Scene, exposure: float = 0.2) -> None:
    scene.view_settings.view_transform = "AgX"
    for look_candidate in ("AgX - Medium High Contrast", "AgX - Punchy", "None"):
        try:
            scene.view_settings.look = look_candidate
            break
        except Exception:
            continue
    scene.view_settings.exposure = exposure


def setup_hdri_world(scene: bpy.types.Scene, hdri_name: str, strength: float = 1.15, rotation_z_deg: float = 42.0) -> None:
    world = bpy.data.worlds.new("PhotorealWorld")
    scene.world = world
    if not world.use_nodes:
        world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    hdri_path = ASSETS_ROOT / "hdri" / hdri_name
    if hdri_path.exists():
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(rotation_z_deg))
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(str(hdri_path))
        nt.links.new(tex_coord.outputs["Generated"], mapping.inputs["Vector"])
        nt.links.new(mapping.outputs["Vector"], env.inputs["Vector"])
        nt.links.new(env.outputs["Color"], bg.inputs["Color"])


def make_pbr_textured_material(name: str, tex_slug: str, uv_scale: float = 2.0, roughness_mult: float = 1.0):
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex_dir = ASSETS_ROOT / "pbr" / tex_slug

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
    nt.links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])

    diff_files = list(tex_dir.glob("*_diffuse_*")) if tex_dir.exists() else []
    rough_files = list(tex_dir.glob("*_rough_*")) if tex_dir.exists() else []
    nor_files = list(tex_dir.glob("*_nor_gl_*")) if tex_dir.exists() else []

    if diff_files and bsdf:
        img_node = nt.nodes.new("ShaderNodeTexImage")
        img_node.image = bpy.data.images.load(str(diff_files[0]))
        img_node.projection = "BOX"
        img_node.projection_blend = 0.25
        nt.links.new(mapping.outputs["Vector"], img_node.inputs["Vector"])
        nt.links.new(img_node.outputs["Color"], bsdf.inputs["Base Color"])

    if rough_files and bsdf:
        r_node = nt.nodes.new("ShaderNodeTexImage")
        r_node.image = bpy.data.images.load(str(rough_files[0]))
        r_node.image.colorspace_settings.name = "Non-Color"
        r_node.projection = "BOX"
        r_node.projection_blend = 0.25
        math_node = nt.nodes.new("ShaderNodeMath")
        math_node.operation = "MULTIPLY"
        math_node.inputs[1].default_value = roughness_mult
        nt.links.new(mapping.outputs["Vector"], r_node.inputs["Vector"])
        nt.links.new(r_node.outputs["Color"], math_node.inputs[0])
        nt.links.new(math_node.outputs["Value"], bsdf.inputs["Roughness"])

    if nor_files and bsdf:
        n_node = nt.nodes.new("ShaderNodeTexImage")
        n_node.image = bpy.data.images.load(str(nor_files[0]))
        n_node.image.colorspace_settings.name = "Non-Color"
        n_node.projection = "BOX"
        n_node.projection_blend = 0.25
        nmap = nt.nodes.new("ShaderNodeNormalMap")
        nmap.inputs["Strength"].default_value = 0.6
        nt.links.new(mapping.outputs["Vector"], n_node.inputs["Vector"])
        nt.links.new(n_node.outputs["Color"], nmap.inputs["Color"])
        nt.links.new(nmap.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def make_metal_material(name: str, color: tuple[float, float, float, float], roughness: float, grain_scale: float = 320.0, coat: float = 0.0):
    mat = bpy.data.materials.new(name=name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = color
        bsdf.inputs["Metallic"].default_value = 1.0
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = coat
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = grain_scale
        noise.inputs["Detail"].default_value = 8.0
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (max(0.05, roughness - 0.03), 0, 0, 1)
        ramp.color_ramp.elements[1].color = (min(0.85, roughness + 0.03), 0, 0, 1)
        nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
        nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], bsdf.inputs["Roughness"])
    return mat


def make_matte_baffle_material(name: str):
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.025, 0.025, 0.028, 1.0)
        bsdf.inputs["Metallic"].default_value = 0.0
        bsdf.inputs["Roughness"].default_value = 0.88
    return mat


def make_optical_glass(name: str, tint=(0.92, 0.97, 1.0, 1.0), ior: float = 1.54):
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = tint
        bsdf.inputs["Metallic"].default_value = 0.0
        bsdf.inputs["Roughness"].default_value = 0.015
        bsdf.inputs["IOR"].default_value = ior
        if "Transmission Weight" in bsdf.inputs:
            bsdf.inputs["Transmission Weight"].default_value = 0.97
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.55
    return mat


def add_bevel(obj, width: float = 0.012, segments: int = 4) -> None:
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    mod.angle_limit = math.radians(28)


def create_hollow_ring(name: str, r_outer: float, r_inner: float, z0: float, z1: float, mat, root, segments: int = 96):
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)

    bm = bmesh.new()
    profile = [(r_inner, z0), (r_outer, z0), (r_outer, z1), (r_inner, z1)]
    verts = [bm.verts.new((r, 0.0, z)) for r, z in profile]
    edges = [bm.edges.new((verts[i], verts[(i + 1) % len(verts)])) for i in range(len(verts))]
    bmesh.ops.spin(bm, geom=verts + edges, cent=(0, 0, 0), axis=(0, 0, 1), angle=2.0 * math.pi, steps=segments)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    for p in mesh.polygons:
        p.use_smooth = True
    obj.data.materials.append(mat)
    add_bevel(obj, 0.006, 3)
    obj.parent = root
    return obj


def build_precision_lens_assembly(root):
    mat_anodized = make_metal_material("AnodizedGraphite", (0.12, 0.125, 0.135, 1.0), roughness=0.28, grain_scale=320.0, coat=0.12)
    mat_brass = make_metal_material("MachinedBrass", (0.78, 0.58, 0.25, 1.0), roughness=0.20, grain_scale=280.0, coat=0.22)
    mat_titanium = make_metal_material("BrushedTitanium", (0.62, 0.63, 0.66, 1.0), roughness=0.24, grain_scale=260.0)
    mat_baffle = make_matte_baffle_material("MatteOpticalBaffle")
    mat_glass = make_optical_glass("SapphireOptic", tint=(0.90, 0.96, 1.0, 1.0), ior=1.54)
    mat_amber_coat = make_optical_glass("AmberCoatedElement", tint=(0.98, 0.80, 0.62, 1.0), ior=1.62)

    # Rear mount flange
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.64, depth=0.20, location=(0, 0, 0.10))
    flange = bpy.context.active_object
    flange.name = "Lens_MountFlange"
    add_bevel(flange, 0.012, 4)
    flange.data.materials.append(mat_titanium)
    bpy.ops.object.shade_smooth()
    flange.parent = root

    # Main chamfered housing
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.60, depth=0.72, location=(0, 0, 0.54))
    barrel = bpy.context.active_object
    barrel.name = "Lens_MainBarrel"
    add_bevel(barrel, 0.016, 4)
    barrel.data.materials.append(mat_anodized)
    bpy.ops.object.shade_smooth()
    barrel.parent = root

    # Machined brass aperture index ring
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=0.612, depth=0.065, location=(0, 0, 0.30))
    brass_ring = bpy.context.active_object
    brass_ring.name = "Lens_BrassIndexRing"
    add_bevel(brass_ring, 0.008, 3)
    brass_ring.data.materials.append(mat_brass)
    bpy.ops.object.shade_smooth()
    brass_ring.parent = root

    # Knurled focus ring ribs
    knurl_count = 56
    for i in range(knurl_count):
        ang = (2.0 * math.pi * i) / knurl_count
        rx = math.cos(ang) * 0.606
        ry = math.sin(ang) * 0.606
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(rx, ry, 0.60))
        rib = bpy.context.active_object
        rib.scale = (0.014, 0.012, 0.22)
        rib.rotation_euler = (0.0, 0.0, ang)
        add_bevel(rib, 0.0025, 2)
        rib.data.materials.append(mat_anodized)
        rib.parent = root

    # Hollow stepped front bezel & anti-reflective matte inner baffle
    create_hollow_ring("Lens_FrontBezel", r_outer=0.625, r_inner=0.515, z0=0.88, z1=1.08, mat=mat_anodized, root=root)
    create_hollow_ring("Lens_InnerBaffle", r_outer=0.514, r_inner=0.455, z0=0.82, z1=0.98, mat=mat_baffle, root=root)
    create_hollow_ring("Lens_BrassRetainer", r_outer=0.505, r_inner=0.465, z0=0.94, z1=0.965, mat=mat_brass, root=root)

    # Recessed multi-element convex optical glass
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.46, location=(0, 0, 0.78))
    inner_lens = bpy.context.active_object
    inner_lens.name = "Lens_InternalElement"
    inner_lens.scale = (1.0, 1.0, 0.26)
    inner_lens.data.materials.append(mat_amber_coat)
    bpy.ops.object.shade_smooth()
    inner_lens.parent = root

    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.49, location=(0, 0, 0.90))
    front_glass = bpy.context.active_object
    front_glass.name = "Lens_FrontSapphire"
    front_glass.scale = (1.0, 1.0, 0.24)
    front_glass.data.materials.append(mat_glass)
    bpy.ops.object.shade_smooth()
    front_glass.parent = root


def configure_cycles_gpu(scene: bpy.types.Scene, samples: int = 64, res_x: int = 1280, res_y: int = 720) -> str:
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    backend = "CPU"
    for candidate in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = candidate
            prefs.refresh_devices()
            gpu_devs = [d for d in prefs.devices if d.type == candidate]
            if gpu_devs:
                for d in prefs.devices:
                    d.use = (d.type == candidate)
                scene.cycles.device = "GPU"
                backend = candidate
                break
        except Exception:
            continue

    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    return backend


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", type=Path, default=Path(r"D:\antigravity-tools\creative-factory\photoreal-lens"))
    ap.add_argument("--hdri", default="brown_photostudio_02_1k.hdr")
    ap.add_argument("--samples", type=int, default=64)
    ap.add_argument("--export-glb", action="store_true")
    args = ap.parse_args(argv)

    args.out_dir.mkdir(parents=True, exist_ok=True)
    clear_scene()
    scene = bpy.context.scene
    set_agx_color_management(scene, exposure=0.2)
    setup_hdri_world(scene, args.hdri, strength=1.15, rotation_z_deg=42.0)

    mat_oak = make_pbr_textured_material("OakPlinth", "oak_veneer_01", uv_scale=1.2, roughness_mult=1.05)
    mat_concrete = make_pbr_textured_material("ConcreteStage", "concrete_floor_02", uv_scale=0.5, roughness_mult=1.1)

    bpy.ops.mesh.primitive_plane_add(size=20.0, location=(0, 0, -0.14))
    table = bpy.context.active_object
    table.name = "Studio_ConcreteStage"
    table.data.materials.append(mat_concrete)

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, -0.07))
    plinth = bpy.context.active_object
    plinth.name = "Architectural_OakPlinth"
    plinth.scale = (2.1, 2.1, 0.14)
    add_bevel(plinth, 0.015, 3)
    plinth.data.materials.append(mat_oak)

    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0))
    root = bpy.context.active_object
    root.name = "PrecisionOptic_Root"
    build_precision_lens_assembly(root)

    bpy.ops.object.light_add(type="AREA", location=(3.0, -2.8, 3.0))
    key = bpy.context.active_object
    key.data.energy = 280.0
    key.data.size = 2.6
    key.data.color = (1.0, 0.96, 0.91)
    key.rotation_euler = (math.radians(52), 0, math.radians(46))

    bpy.ops.object.light_add(type="AREA", location=(-2.6, 2.8, 2.4))
    rim = bpy.context.active_object
    rim.data.energy = 210.0
    rim.data.size = 1.9
    rim.data.color = (0.86, 0.93, 1.0)
    rim.rotation_euler = (math.radians(-58), 0, math.radians(-135))

    # Calibrated 52mm camera with breathing room around plinth & hollow glass elements
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0.0, 0.0, 0.52))
    target = bpy.context.active_object
    bpy.ops.object.camera_add(location=(3.35, -3.35, 2.35))
    cam = bpy.context.active_object
    cam.data.lens = 52.0
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = target
    cam.data.dof.aperture_fstop = 4.5
    cns = cam.constraints.new(type="TRACK_TO")
    cns.target = target
    cns.track_axis = "TRACK_NEGATIVE_Z"
    cns.up_axis = "UP_Y"
    scene.camera = cam

    backend = configure_cycles_gpu(scene, samples=args.samples, res_x=1280, res_y=720)
    blend_path = args.out_dir / "photoreal_lens.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))

    hero_path = args.out_dir / "hero_render.png"
    scene.render.filepath = str(hero_path)
    bpy.ops.render.render(write_still=True)

    if args.export_glb:
        glb_path = args.out_dir / "photoreal_lens.glb"
        bpy.ops.export_scene.gltf(
            filepath=str(glb_path),
            export_format="GLB",
            export_draco_mesh_compression_enable=False,
        )

    print(f"RENDER_DONE backend={backend} blend={blend_path} hero={hero_path}")


if __name__ == "__main__":
    main()
