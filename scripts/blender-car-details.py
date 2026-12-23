import bpy
import math
from pathlib import Path
from mathutils import Vector

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

def material(name, color, metallic=0.0, roughness=0.4, emission=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    node = mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value = (*color, 1)
    node.inputs['Metallic'].default_value = metallic
    node.inputs['Roughness'].default_value = roughness
    if emission:
        node.inputs['Emission Color'].default_value = (*color, 1)
        node.inputs['Emission Strength'].default_value = emission
    return mat

led = material('Porsche_LED', (0.78, 0.9, 1.0), roughness=0.16, emission=2.0)
steel = material('Brake_disc', (0.34, 0.36, 0.38), metallic=0.92, roughness=0.34)
bolt = material('Caliper_bolt', (0.18, 0.18, 0.19), metallic=0.85, roughness=0.28)

# Coordinates use the original model's world space, converted from glTF Y-up.
def location(x, y, z):
    return (x, -z, y)

def disc_with_holes(side, z):
    vertices, faces = [], []
    center_y, disc_x = 0.305, side * 0.794
    # Each annular cell has an eight-sided hole. Adjacent cells meet at their edges.
    for radius_inner, radius_outer in [(0.105, 0.15), (0.155, 0.201)]:
        count = 28
        for i in range(count):
            start, end = 2 * math.pi * i / count, 2 * math.pi * (i + 1) / count
            angle = (start + end) / 2
            radius = (radius_inner + radius_outer) / 2
            outline = [(radius_inner, start), ((radius_inner+radius_outer)/2, start), (radius_outer, start), (radius_outer, angle), (radius_outer, end), ((radius_inner+radius_outer)/2, end), (radius_inner, end), (radius_inner, angle)]
            center = Vector((radius * math.cos(angle), radius * math.sin(angle)))
            points = []
            for r, a in outline:
                p = Vector((r * math.cos(a), r * math.sin(a)))
                points.append(p)
            for p in points:
                vertices.append(location(disc_x, center_y + p.y, z + p.x))
            for p in points:
                direction = (p - center).normalized()
                hole = center + direction * 0.005
                vertices.append(location(disc_x, center_y + hole.y, z + hole.x))
            base = len(vertices) - 16
            for j in range(8):
                n = (j + 1) % 8
                faces.append((base+j, base+n, base+8+n, base+8+j))
    mesh = bpy.data.meshes.new('Perforated brake surface')
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    obj = bpy.data.objects.new('Perforated brake surface', mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(steel)

for side in (-1, 1):
    for wheel_z, caliper_z in ((1.166, 0.975), (-1.289, -1.482)):
        disc_with_holes(side, wheel_z)
        for height in (0.205, 0.405):
            bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.008, depth=0.004, location=location(side*0.873, height, caliper_z))
            obj = bpy.context.object
            obj.name = 'Caliper fastener'
            obj.rotation_euler[1] = math.pi / 2
            obj.data.materials.append(bolt)

# Keep the upper lenses behind the sloping cover on both body variants.
led_rows = ((0.720, 1.641), (0.633, 1.685))
for side in (-1, 1):
    for height, depth in led_rows:
        for x in (0.659, 0.735):
            bpy.ops.mesh.primitive_uv_sphere_add(
                segments=12, ring_count=8, location=location(side * x, height, depth)
            )
            obj = bpy.context.object
            obj.name = 'Headlamp LED lens'
            obj.scale = (0.014, 0.008, 0.014)
            obj.data.materials.append(led)
            for face in obj.data.polygons:
                face.use_smooth = True

output = Path(__file__).resolve().parent.parent / 'public' / 'car-details.glb'
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB', export_apply=True, export_yup=True)
