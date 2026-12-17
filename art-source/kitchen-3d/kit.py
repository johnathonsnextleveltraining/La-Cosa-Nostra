import bpy,math,random,sys
from mathutils import Vector
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;C=bpy.context.collection
def mat(n,col,met=0,rough=.5,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=met;b.inputs['Roughness'].default_value=rough
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m
def N(m,t,**k):
    n=m.node_tree.nodes.new(t)
    for a,v in k.items():
        if a in n.inputs:n.inputs[a].default_value=v
        else:setattr(n,a,v)
    return n
def L(m,a,b):m.node_tree.links.new(a,b)
def P(m):return m.node_tree.nodes['Principled BSDF']
def coords(m,scale):
    c=N(m,'ShaderNodeTexCoord');mp=N(m,'ShaderNodeMapping');mp.inputs['Scale'].default_value=scale;L(m,c.outputs['Object'],mp.inputs[0]);return mp.outputs[0]
def brushed(n,col,rough,scale,bump=.02):
    m=mat(n,col,1,rough);v=coords(m,scale);t=N(m,'ShaderNodeTexNoise',Scale=1.0,Detail=4.0);L(m,v,t.inputs['Vector'])
    r=N(m,'ShaderNodeMapRange');r.inputs[3].default_value=rough-.07;r.inputs[4].default_value=rough+.1;L(m,t.outputs[0],r.inputs[0]);L(m,r.outputs[0],P(m).inputs['Roughness'])
    b=N(m,'ShaderNodeBump',Strength=bump,Distance=.002);L(m,t.outputs[0],b.inputs['Height']);L(m,b.outputs[0],P(m).inputs['Normal']);return m
STEEL=brushed('steel',(.62,.62,.61),.27,(3,200,260),.10)
STEELV=brushed('steelv',(.60,.605,.61),.27,(260,200,2.5),.10)
CHROME=mat('chrome',(.78,.78,.78),1,.12)
WIRE=mat('wire',(.7,.69,.66),1,.22)
IRON=mat('iron',(.018,.018,.019),.2,.5)
BLACK=mat('blk',(.006,.006,.007),0,.25)
BRASS=mat('brass',(.75,.5,.18),1,.3)
COPPER=mat('copper',(.78,.36,.2),1,.24)
def worn(m,a,b,sc):
    t=N(m,'ShaderNodeTexNoise',Scale=sc,Detail=6.0);L(m,coords(m,(1,1,1)),t.inputs['Vector']);r=N(m,'ShaderNodeValToRGB');r.color_ramp.elements[0].position=.35;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].position=.68;r.color_ramp.elements[1].color=(*b,1);L(m,t.outputs[0],r.inputs[0]);L(m,r.outputs[0],P(m).inputs['Base Color']);return m
HOOD=worn(mat('hood',(.5,.24,.13),1,.34),(.36,.15,.075),(.72,.36,.2),5)
RED=mat('red',(.42,.012,.01),0,.22,Coat_Weight=.6)
WHITE=mat('white',(.8,.8,.78),0,.4)
ENAMEL=worn(mat('enamel',(.03,.028,.035),0,.3),(.016,.015,.02),(.045,.04,.048),14)
GLASS=bpy.data.materials.new('glass');GLASS.use_nodes=True
nt=GLASS.node_tree;nt.nodes.clear();o=nt.nodes.new('ShaderNodeOutputMaterial');mx=nt.nodes.new('ShaderNodeMixShader');tr=nt.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.16,.13,.11,1);gl=nt.nodes.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.03;fr=nt.nodes.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.6
nt.links.new(fr.outputs[0],mx.inputs[0]);nt.links.new(tr.outputs[0],mx.inputs[1]);nt.links.new(gl.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0])
def wood(n,a,b,sc):
    m=mat(n,a,0,.42,Coat_Weight=.25);t=N(m,'ShaderNodeTexNoise',Scale=1.0,Detail=8.0,Distortion=1.2);L(m,coords(m,sc),t.inputs['Vector']);r=N(m,'ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[0].color=(*a,1);r.color_ramp.elements[1].position=.72;r.color_ramp.elements[1].color=(*b,1);L(m,t.outputs[0],r.inputs[0]);L(m,r.outputs[0],P(m).inputs['Base Color'])
    bp=N(m,'ShaderNodeBump',Strength=.15,Distance=.004);L(m,t.outputs[0],bp.inputs['Height']);L(m,bp.outputs[0],P(m).inputs['Normal']);return m
WOOD=wood('wood',(.045,.019,.008),(.17,.075,.03),(9,9,1.3));WOODH=wood('woodh',(.05,.021,.009),(.2,.09,.035),(1.3,9,9))
BRICK=mat('brick',(.3,.1,.05),0,.85)
c=N(BRICK,'ShaderNodeTexCoord');mp=N(BRICK,'ShaderNodeMapping');mp.inputs['Rotation'].default_value=(math.pi/2,0,0);L(BRICK,c.outputs['Object'],mp.inputs[0]);bk=N(BRICK,'ShaderNodeTexBrick',Scale=1.0);bk.inputs['Brick Width'].default_value=.21;bk.inputs['Row Height'].default_value=.075;bk.inputs['Mortar Size'].default_value=.006;bk.inputs['Mortar Smooth'].default_value=.3;bk.inputs['Color1'].default_value=(.2,.07,.036,1);bk.inputs['Color2'].default_value=(.095,.033,.02,1);bk.inputs['Mortar'].default_value=(.09,.068,.052,1);L(BRICK,mp.outputs[0],bk.inputs['Vector'])
no=N(BRICK,'ShaderNodeTexNoise',Scale=28.0,Detail=6.0);L(BRICK,c.outputs['Object'],no.inputs['Vector']);mc=N(BRICK,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');mc.inputs[0].default_value=.75;L(BRICK,bk.outputs['Color'],mc.inputs[6]);rr=N(BRICK,'ShaderNodeMapRange');rr.inputs[3].default_value=.45;rr.inputs[4].default_value=1.45;L(BRICK,no.outputs[0],rr.inputs[0]);L(BRICK,rr.outputs[0],mc.inputs[7]);L(BRICK,mc.outputs[2],P(BRICK).inputs['Base Color'])
ad=N(BRICK,'ShaderNodeMath',operation='MULTIPLY_ADD');L(BRICK,no.outputs[0],ad.inputs[0]);ad.inputs[1].default_value=.35;iv=N(BRICK,'ShaderNodeMath',operation='SUBTRACT');iv.inputs[0].default_value=1;L(BRICK,bk.outputs['Fac'],iv.inputs[1]);L(BRICK,iv.outputs[0],ad.inputs[2]);bb=N(BRICK,'ShaderNodeBump',Strength=.9,Distance=.008);L(BRICK,ad.outputs[0],bb.inputs['Height']);L(BRICK,bb.outputs[0],P(BRICK).inputs['Normal'])
STONE=worn(mat('stone',(.1,.09,.085),0,.22),(.035,.032,.03),(.13,.12,.11),22)
TILE=mat('tile',(.12,.1,.085),0,.4);c=N(TILE,'ShaderNodeTexCoord');bk=N(TILE,'ShaderNodeTexBrick',Scale=1.0);bk.inputs['Brick Width'].default_value=.46;bk.inputs['Row Height'].default_value=.46;bk.inputs['Mortar Size'].default_value=.006;bk.inputs['Color1'].default_value=(.1,.075,.06,1);bk.inputs['Color2'].default_value=(.055,.042,.036,1);bk.inputs['Mortar'].default_value=(.02,.016,.013,1);L(TILE,c.outputs['Object'],bk.inputs['Vector']);L(TILE,bk.outputs['Color'],P(TILE).inputs['Base Color'])
def par(o,p):
    if p:o.parent=p
    return o
def box(x0,x1,y0,y1,z0,z1,m,bev=.004,p=None):
    me=bpy.data.meshes.new('b');cx,cy,cz=(x0+x1)/2,(y0+y1)/2,(z0+z1)/2;a,b,c=(x1-x0)/2,(y1-y0)/2,(z1-z0)/2
    v=[(sx*a,sy*b,sz*c) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);o=bpy.data.objects.new('b',me);o.location=(cx,cy,cz);C.objects.link(o);me.materials.append(m)
    if bev:
        d=o.modifiers.new('v','BEVEL');d.width=min(bev,a*.9,b*.9,c*.9);d.segments=4 if bev>.006 else 2;d.harden_normals=True
        for f in me.polygons:f.use_smooth=True
    return par(o,p)
def lathe(prof,m,loc=(0,0,0),rot=(0,0,0),p=None,seg=48,sm=True):
    v=[];f=[]
    for r,z in prof:
        for i in range(seg):
            t=2*math.pi*i/seg;v.append((r*math.cos(t),r*math.sin(t),z))
    for j in range(len(prof)-1):
        for i in range(seg):
            a=j*seg+i;b=j*seg+(i+1)%seg;f.append((a,b,b+seg,a+seg))
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.materials.append(m);o=bpy.data.objects.new('l',me);o.location=loc;o.rotation_euler=rot;C.objects.link(o)
    if sm:
        for q in me.polygons:q.use_smooth=True
        me.set_sharp_from_angle(angle=math.radians(40))
    return par(o,p)
def rod(a,b,r,m,p=None,seg=16):
    a,b=Vector(a),Vector(b);d=b-a;o=lathe([(0,0),(r*.8,0),(r,r*.25),(r,d.length-r*.25),(r*.8,d.length),(0,d.length)],m,a,(0,0,0),p,seg);o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');return o
def light(loc,tgt,size,e,col,sy=None,vis=True):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.color=col;l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();C.objects.link(o);o.visible_camera=False;return o
def text(s,size,loc,m,p=None):
    t=bpy.data.curves.new('t','FONT');t.body=s;t.size=size;t.align_x='CENTER';t.align_y='CENTER';t.extrude=.001;t.space_character=1.25;o=bpy.data.objects.new('t',t);o.location=loc;o.rotation_euler=(math.pi/2,0,0);t.materials.append(m);C.objects.link(o);return par(o,p)
def empty(loc):
    o=bpy.data.objects.new('e',None);o.location=loc;C.objects.link(o);return o
# ---- room
def room(gap):
    box(-4,4,.70,.8,-.1,3.2,BRICK,0);box(-4,4,-4,.8,-.1,0,TILE,0)
    for s in(-1,1):
        x=s*(gap+.005);a,b=sorted((x,s*2.6));box(a,b,.06,.7,.1,.9,WOOD,0);box(a,b,.1,.7,0,.1,BLACK,0);box(*sorted((x,s*2.6)),0,.7,.9,.945,STONE,.008)
        for i in range(4):
            u=gap+.012+i*.47;l,r=sorted((s*u,s*(u+.455)))
            for z0,z1 in((.115,.69),(.705,.885)):
                box(l,r,.035,.06,z0,z1,WOOD if z1<.7 else WOODH,.003);t=.055 if z1<.7 else .035
                for q in((l+t,r-t,z0,z0+t),(l+t,r-t,z1-t,z1),(l,l+t,z0,z1),(r-t,r,z0,z1)):box(q[0],q[1],.022,.036,q[2],q[3],WOOD if q[3]-q[2]>.2 else WOODH,.003)
            hx=(l+r)/2;rod((hx-.06,-.005,.795),(hx+.06,-.005,.795),.006,BRASS)
            for d in(-.045,.045):rod((hx+d,-.005,.795),(hx+d,.03,.795),.004,BRASS)
    w=S.world=bpy.data.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.07,.05,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
    light((-2.6,-2.6,2.5),(0,0,.8),1.3,95,(1,.80,.58));light((2.9,-2.0,2.0),(0,.1,.8),.9,48,(.72,.82,1),1.8);light((0,-3.6,2.7),(0,0,.9),2.2,40,(1,.88,.74),.5)
def bottle(x,y,h=.26):
    g=mat('oil',(.10,.13,.02),0,.05,Coat_Weight=1);lathe([(0,0),(.034,0),(.036,.01),(.036,h*.6),(.012,h*.78),(.012,h*.95),(0,h*.95)],g,(x,y,.945));lathe([(0,0),(.014,0),(.014,.03),(0,.03)],BRASS,(x,y,.945+h*.95))
def lemons(x,y):
    lathe([(0,0),(.05,0),(.11,.05),(.125,.085),(.118,.085),(.1,.05),(0,.012)],WOODH,(x,y,.945));m=mat('lem',(.75,.46,.03),0,.4)
    for a,b,c in((-.045,0,.075),(.04,.03,.075),(.02,-.045,.078),(0,.0,.115)):lathe([(0,-.045),(.014,-.038),(.03,-.02),(.035,0),(.03,.02),(.014,.038),(0,.045)],m,(x+a,y+b,.945+c),(1.2,a*20,b*20),None,24)
def pan(x,z,r):
    o=empty((x,.655,z));lathe([(0,0),(r*.86,0),(r*.9,.008),(r,.045),(r*.98,.047),(r*.87,.012),(0,.006)],COPPER,(0,0,0),(math.pi/2,0,0),o);box(-.009,.009,-.032,-.024,r*.95,r*.95+.17,IRON,.003,o);return o
def cam(lens):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);C.objects.link(o);S.camera=o;return o
def aim(o,loc,t):o.location=loc;o.rotation_euler=(Vector(t)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def setup(w,h,spp):
    S.render.engine='CYCLES';y=S.cycles;y.device='CPU';y.samples=spp;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.use_denoising=True;y.denoiser='OPENIMAGEDENOISE';y.max_bounces=7;y.diffuse_bounces=3;y.glossy_bounces=4;y.transmission_bounces=5;y.transparent_max_bounces=8;y.caustics_reflective=False;y.caustics_refractive=False;y.sample_clamp_indirect=4
    S.render.resolution_x=w;S.render.resolution_y=h;S.render.resolution_percentage=100;S.render.image_settings.file_format='PNG';S.render.use_persistent_data=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.22
def ease(t):return t*t*(3-2*t)
