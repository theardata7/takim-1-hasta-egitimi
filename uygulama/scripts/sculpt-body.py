"""Rebuild the original educational mannequin with Blender voxel union + smooth remesh.
Usage: blender -b -t 2 --python scripts/sculpt-body.py -- input.json output.json
Input is the original procedural model exported by getBodyGeometry(), not a clinical dataset.
"""
import bpy,bmesh,json,sys,math,struct,base64
from mathutils import Vector
from mathutils.bvhtree import BVHTree
i=sys.argv.index("--"); source, dest=sys.argv[i+1:i+3]
g=json.load(open(source)); p=g["positions"]; vertices=[]; faces=[]; lookup={}; labels=[]
for k in range(0,len(p),9):
    f=[]
    for j in range(3):
        coord=tuple(round(x,4) for x in p[k+j*3:k+j*3+3])
        if coord not in lookup: lookup[coord]=len(vertices);vertices.append(coord)
        f.append(lookup[coord])
    if len(set(f))==3:
        faces.append(f);labels.append((g["regions"][k//3],g["groups"][k//3]))
tree=BVHTree.FromPolygons(vertices,faces,all_triangles=True)
mesh=bpy.data.meshes.new("Original educational silhouette")
mesh.from_pydata(vertices,[],faces);mesh.update()
obj=bpy.data.objects.new("Esenivo sculpt",mesh);bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj;obj.select_set(True)
bm=bmesh.new();bm.from_mesh(mesh)
bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.03)
bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
# Voxel union preserves natural overlaps at shoulder, neck, hip and ankles.
obj.data.remesh_voxel_size=1.4
obj.data.use_remesh_preserve_volume=True
bpy.ops.object.voxel_remesh()
smooth=obj.modifiers.new("Organic joins","SMOOTH");smooth.factor=.65;smooth.iterations=4
bpy.ops.object.modifier_apply(modifier=smooth.name)
# Keep a lightweight deterministic mesh for mobile rendering.
dec=obj.modifiers.new("Mobile budget","DECIMATE");dec.ratio=min(1, 11800 / max(1,len(obj.data.polygons)*2))
bpy.ops.object.modifier_apply(modifier=dec.name)
tri=obj.modifiers.new("Triangles","TRIANGULATE");bpy.ops.object.modifier_apply(modifier=tri.name)
mesh=obj.data;mesh.update()
bm=bmesh.new();bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
nonmanifold=sum(not e.is_manifold for e in bm.edges)
bm.to_mesh(mesh);bm.free();mesh.update()
v=[tuple(round(x*32) for x in pt.co) for pt in mesh.vertices]
assert len(v)<65536
f=[];region_names=[];group_names=[]; tag=[]
for poly in mesh.polygons:
    ids=list(poly.vertices);assert len(ids)==3
    f.extend(ids)
    center=sum((mesh.vertices[j].co for j in ids),Vector())/3
    near=tree.find_nearest(center)
    region,group=labels[near[2]]
    if region not in region_names:region_names.append(region)
    if group not in group_names:group_names.append(group)
    tag.extend([region_names.index(region),group_names.index(group)])
def encode(fmt,items): return base64.b64encode(struct.pack("<"+fmt*len(items),*items)).decode()
result={"version":1,"scale":32,"vertexCount":len(v),"faceCount":len(f)//3,"regions":region_names,"groups":group_names,
        "positions":encode("h",[n for point in v for n in point]),"indices":encode("H",f),"tags":encode("B",tag)}
json.dump(result,open(dest,"w"),ensure_ascii=False,separators=(",",":"))
print("Sculpt:",len(v),"vertices",len(f)//3,"triangles",nonmanifold,"non-manifold edges")
