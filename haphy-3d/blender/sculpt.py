"""Haphy: original stylized lop sculpt, generated offline; no paid assets.
Run: blender -b -t 2 -P haphy-3d/blender/sculpt.py -- /path/to/haphy-rigged.glb
Blender Z up, front -Y (glTF +Z). Separate anatomical limbs, original custom rig.
"""
import bpy, math, random, sys, os
from mathutils import Vector
from math import sin, cos, pi, sqrt
random.seed(42)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
out = sys.argv[sys.argv.index('--')+1]
os.makedirs(os.path.dirname(os.path.abspath(out)),exist_ok=True)
GREY=(0.39,0.405,0.44)
CREAM=(0.88,0.82,0.70)
PINK=(0.52,0.29,0.26)
def mix(a,b,t): return tuple(x*(1-t)+y*t for x,y in zip(a,b))
def smooth(t):
    t=max(0,min(1,t)); return t*t*(3-2*t)
def material(name,c,rough=.8):
    m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough
    return m
furmat=material('Soft fur / vertex colour',GREY)
nodes=furmat.node_tree.nodes; attr=nodes.new('ShaderNodeVertexColor');attr.layer_name='FurColor'
furmat.node_tree.links.new(attr.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
eye=material('Glossy espresso eyes',(.021,.013,.009),.17)
iris=material('Warm dark iris',(.09,.047,.025),.22)
nosemat=material('Soft rose nose',(.45,.23,.20),.48)
mouthmat=material('Mouth and nostrils',(.17,.09,.08),.77)
whiskermat=material('Fine cream whiskers',(.78,.74,.67),.8)
bpy.ops.object.armature_add(location=(0,0,0))
rig=bpy.context.object;rig.name='Haphy_Rig';bpy.ops.object.mode_set(mode='EDIT')
eb=rig.data.edit_bones;eb.remove(eb[0])
def bone(name,head,parent=None):
    b=eb.new(name); b.head=head;b.tail=Vector(head)+Vector((0,0,.20))
    if parent: b.parent=eb[parent]
bone('Root',(0,0,0))
bone('Chest',(0,-.07,.64),'Root')
bone('Head',(0,-.20,1.00),'Chest')
for s,n in [(-1,'L'),(1,'R')]:
    bone('Fore.'+n,(s*.245,-.34,.65),'Chest')
    bone('Hind.'+n,(s*.39,.15,.39),'Root')
    bone('Ear.'+n,(s*.405,-.16,1.40),'Head')
bone('Tail',(0,.58,.32),'Root')
bpy.ops.object.mode_set(mode='OBJECT')
def bind(o,name):
    g=o.vertex_groups.new(name=name);g.add(list(range(len(o.data.vertices))),1.0,'REPLACE')
    mod=o.modifiers.new('Haphy skin','ARMATURE');mod.object=rig;o.parent=rig
def uv(name,loc,scale):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=24,location=loc)
    o=bpy.context.object;o.name=name;o.scale=scale
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    return o
def flat(o,mat,b):
    o.data.materials.append(mat)
    for p in o.data.polygons:p.use_smooth=True
    bind(o,b);return o
def field(part,p):
    x,y,z=p
    if part=='Head':
        stripe=.14+.12*smooth((1.40-z)/.36)
        white=smooth((stripe-abs(x))/.09+.5)*smooth((.13-y)/.32)
        muzzle=smooth((1.22-z)/.18)*smooth((-.30-y)/.24)
        return mix(GREY,CREAM,max(white,muzzle))
    if part=='Chest':
        return mix(GREY,CREAM,smooth((.32-abs(x))/.16)*smooth((-.01-y)/.25))
    if part.startswith('Fore'):
        return mix(GREY,CREAM,smooth((.34-z)/.18))
    if part.startswith('Hind'):
        return mix(GREY,CREAM,smooth((.19-z)/.12)*smooth((.10-y)/.15))
    if part.startswith('Ear'):
        # A soft dusky inner ear, with the outer rim retaining grey fur.
        s=1 if part.endswith('R') else -1
        t=smooth((-.24-y)/.055)*smooth((z-.69)/.18)*smooth((1.36-z)/.14)
        t*=smooth((.16-abs(abs(x)-(.46+.15*(1.42-z))))/.10)
        return mix(GREY,PINK,t*.76)
    if part=='Tail': return CREAM
    return GREY
def color_mesh(o,part):
    mesh=o.data; a=mesh.color_attributes.new(name='FurColor',type='FLOAT_COLOR',domain='POINT')
    for v in mesh.vertices:
        c=field(part,v.co);a.data[v.index].color=(*c,1)
    mesh.materials.clear();mesh.materials.append(furmat)
    for p in mesh.polygons:p.use_smooth=True
def fuzz(o,part,b,count,length):
    mesh=o.data;mesh.calc_loop_triangles()
    tris=list(mesh.loop_triangles);areas=[t.area for t in tris]
    selected=random.choices(tris,weights=areas,k=max(1, int(count*.55)))
    verts=[];faces=[];colors=[]
    for t in selected:
        vs=[mesh.vertices[i] for i in t.vertices]
        u=random.random();v=random.random()
        if u+v>1:u,v=1-u,1-v
        w=1-u-v
        p=vs[0].co*w+vs[1].co*u+vs[2].co*v
        if p.z<.035:continue
        n=(vs[0].normal*w+vs[1].normal*u+vs[2].normal*v).normalized()
        if n.length<.01:continue
        if part=='Head' and p.y<-.45 and abs(p.x)>.25 and p.z>1.25:continue
        tangent=Vector((random.uniform(-1,1),random.uniform(-1,1),-.65))
        tangent=(tangent-n*tangent.dot(n)).normalized()
        side=n.cross(tangent).normalized()
        L=length*random.uniform(.55,1.55);W=L*random.uniform(.085,.16)
        c=field(part,p);c=mix(c,CREAM,random.uniform(0,.12))
        d=random.uniform(.90,1.06);c=tuple(min(1,x*d) for x in c)
        base=len(verts);q=p-n*.001; mid=q+n*L*.50+tangent*L*.16;tip=q+n*L*.72+tangent*L*.52
        verts.extend([q-side*W,q+side*W,mid-side*W*.65,mid+side*W*.65,tip])
        faces.extend([(base,base+1,base+3,base+2),(base+2,base+3,base+4)])
        colors.extend([(*c,1)]*5)
    m=bpy.data.meshes.new(part+'_fur');m.from_pydata(verts,[],faces);m.update()
    f=bpy.data.objects.new(part+'_fur',m);bpy.context.collection.objects.link(f)
    a=m.color_attributes.new(name='FurColor',type='FLOAT_COLOR',domain='POINT')
    a.data.foreach_set('color',[q for c in colors for q in c])
    m.materials.append(furmat);bind(f,b)
def sculpt(part,b,ellips,count,length=.036,voxel=.023):
    obs=[uv(part,p,s) for p,s in ellips]
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join()
    o=obs[0];o.name=part
    if len(obs)>1:
        rem=o.modifiers.new('Sculpt union','REMESH');rem.mode='VOXEL';rem.voxel_size=voxel;rem.use_smooth_shade=True
        bpy.ops.object.modifier_apply(modifier=rem.name)
        sm=o.modifiers.new('Soft sculpt transitions','SMOOTH');sm.factor=.8;sm.iterations=5
        bpy.ops.object.modifier_apply(modifier=sm.name)
    color_mesh(o,part);fuzz(o,part,b,count,length);bind(o,b)
    return o
sculpt('Body','Root',[((0,.11,.49),(.51,.56,.52)),((0,.29,.37),(.49,.43,.35))],11000,.045)
sculpt('Chest','Chest',[((0,-.24,.64),(.36,.36,.48)),((0,-.34,.62),(.30,.23,.32))],7500,.048)
sculpt('Head','Head',[((0,-.19,1.25),(.48,.43,.42)),((0,-.38,1.15),(.39,.32,.31)),((-.13,-.53,1.12),(.20,.17,.16)),((.13,-.53,1.12),(.20,.17,.16))],12500,.028)
for s,n in [(-1,'L'),(1,'R')]:
    sculpt('Hind.'+n,'Hind.'+n,[((s*.40,.12,.36),(.24,.35,.33)),((s*.43,-.06,.115),(.18,.29,.115))],5500,.038)
    sculpt('Fore.'+n,'Fore.'+n,[((s*.245,-.34,.42),(.115,.125,.285)),((s*.225,-.43,.115),(.125,.19,.115)),((s*.225,-.52,.10),(.125,.13,.10))],3300,.023,.016)
    # Long floppy lop ears: tapered, gently curved from the crown.
    rings=28;segments=32;vs=[];fs=[]
    for i in range(rings+1):
        t=i/rings;z=1.48-.83*t
        x=s*(.36+.25*sin(t*pi*.70));y=-.14-.035*sin(pi*t)
        w=.16*(sin(pi*max(.01,min(.99,t)))**.43)*(.88+.12*t)+.018
        depth=.095*(sin(pi*max(.01,min(.99,t)))**.45)+.012
        for j in range(segments):
            a=2*pi*j/segments;vs.append((x+w*cos(a),y+depth*sin(a),z))
    for i in range(rings):
        for j in range(segments):
            a=i*segments+j;b=i*segments+(j+1)%segments
            fs.append((a,b,b+segments,a+segments))
    fs.append(tuple(reversed(range(segments))));fs.append(tuple(range(rings*segments,(rings+1)*segments)))
    m=bpy.data.meshes.new('Ear.'+n);m.from_pydata(vs,[],fs);m.update()
    o=bpy.data.objects.new('Ear.'+n,m);bpy.context.collection.objects.link(o)
    # Correct normals after constructing the ear tube.
    bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    color_mesh(o,'Ear.'+n);fuzz(o,'Ear.'+n,'Ear.'+n,5800,.033);bind(o,'Ear.'+n)
    # Slightly lateral dark eyes, inset in the head rather than stuck on top.
    loc=(s*.315,-.465,1.325)
    flat(uv('Eye socket '+n,loc,(.083,.052,.094)),iris,'Head')
    flat(uv('Eye '+n,(s*.325,-.493,1.328),(.066,.046,.076)),eye,'Head')
sculpt('Tail','Tail',[((0,.61,.31),(.18,.20,.19)),((0,.69,.34),(.13,.14,.14))],4200,.045)
flat(uv('Nose',(0,-.69,1.17),(.062,.032,.036)),nosemat,'Head')
def curve(name,points,r,mat,b='Head'):
    cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.resolution_u=10;cu.bevel_depth=r;cu.bevel_resolution=1
    sp=cu.splines.new('BEZIER');sp.bezier_points.add(len(points)-1)
    for bp,p in zip(sp.bezier_points,points):bp.co=p;bp.handle_left_type='AUTO';bp.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cu);bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');flat(o,mat,b)
curve('Philtrum',[(0,-.704,1.157),(0,-.704,1.118),(0,-.694,1.095)],.006,mouthmat)
for s in [-1,1]:
    curve('Mouth smile',[(0,-.694,1.095),(s*.047,-.690,1.082),(s*.09,-.68,1.096)],.004,mouthmat)
    for i in range(3):
        curve('Whisker',[(s*.14,-.66,1.11+i*.025),(s*.29,-.68,1.11+i*.04),(s*.49,-.58,1.09+i*.075)],.0015,whiskermat)
# Export before adding the neutral review-stage lighting.
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
for o in bpy.context.scene.objects:
    if o.type=='MESH':o.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',use_selection=True,export_skins=True,export_animations=False)
assert os.path.getsize(out)>100000
# Neutral front and three-quarter review renders.
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=16;scene.cycles.use_denoising=True
scene.render.resolution_x=640;scene.render.resolution_y=640;scene.render.resolution_percentage=100
scene.world.color=(.25,.25,.25)
floor=material('Review backdrop',(.48,.45,.43),.9)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.004));bpy.context.object.data.materials.append(floor)
def look(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
for loc,power,size in [((-3,-4,5),420,4),((3,-2,3),220,3),((0,3,5),340,3)]:
    bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=size;look(l,(0,0,.8))
bpy.ops.object.camera_add();cam=bpy.context.object;scene.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=2.15
for n,loc in [('front',(0,-5,1.65)),('three-quarter',(3,-5,2.05)),('side',(5,0,1.65))]:
    cam.location=loc;look(cam,(0,0,.82));scene.render.filepath=os.path.join(os.path.dirname(out),'review-'+n+'.png');bpy.ops.render.render(write_still=True)
