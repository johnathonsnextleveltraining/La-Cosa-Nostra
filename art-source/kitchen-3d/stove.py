exec(open('art-source/kitchen-3d/kit.py').read())
W=.56;room(W)
# body
for s in(-1,1):box(*sorted((s*.475,s*W)),0,.66,.11,.9,STEEL,.006)
box(-.475,.475,0,.66,.11,.262,STEEL,.004);box(-.475,.475,.0,.1,.775,.9,STEEL,.004);box(-W,W,.08,.6,.03,.11,BLACK,0)
for x in(-.5,.5):lathe([(0,0),(.028,0),(.024,.012),(.02,.1),(0,.1)],CHROME,(x,.04,0))
# cavity
E1=ENAMEL
box(-.48,-.47,.01,.58,.25,.79,E1,0);box(.47,.48,.01,.58,.25,.79,E1,0);box(-.48,.48,.57,.58,.25,.79,E1,0);box(-.48,.48,.01,.58,.255,.265,E1,0);box(-.48,.48,.01,.58,.772,.782,E1,0)
for s in(-1,1):
    for z in(.33,.40,.47,.54,.61,.68):rod((s*.462,.03,z),(s*.462,.55,z),.005,WIRE)
for z in(.405,.615):
    for y in(.03,.2,.38,.54):rod((-.46,y,z),(.46,y,z),.0045,WIRE)
    for i in range(27):x=-.45+i*.9/26;rod((x,.03,z+.005),(x,.54,z+.005),.0024,WIRE,None,8)
    rod((-.46,.028,z+.018),(.46,.028,z+.018),.0045,WIRE)
# fan plate + bulb
lathe([(0,0),(.12,0),(.125,.006),(.125,.012),(0,.012)],IRON,(0,.566,.52),(math.pi/2,0,0))
for i in range(10):
    t=i*math.pi/5;box(-.004,.004,-.001,.001,.04,.1,BLACK,0,None).matrix_world=__import__('mathutils').Matrix.Translation((0,.552,.52))@__import__('mathutils').Matrix.Rotation(t,4,'Y')@__import__('mathutils').Matrix.Translation((0,0,.07))
for x in(-.3,.3):
    b=mat('bulb',(1,.8,.5));P(b).inputs['Emission Color'].default_value=(1,.62,.28,1);P(b).inputs['Emission Strength'].default_value=1.4;lathe([(0,0),(.026,0),(.026,.008),(0,.012)],b,(x,.568,.73),(math.pi/2,0,0))
light((0,.28,.765),(0,.28,.3),.8,7,(1,.64,.32),.4)
el=mat('el',(.2,.03,.015),0,.5);P(el).inputs['Emission Color'].default_value=(1,.08,.01,1);P(el).inputs['Emission Strength'].default_value=.16
for y in(.12,.22,.32,.42):rod((-.4,y,.755),(.4,y,.755),.006,el)
# control panel + knobs
cp=empty((0,-.012,.836));cp.rotation_euler=(-.14,0,0)
box(-W,W,-.03,.05,-.062,.062,STEEL,.014,cp)
for i in range(6):
    x=-.45+i*.18;k=empty((x,-.03,0));k.parent=cp;k.rotation_euler=(math.pi/2,0,0)
    lathe([(0,0),(.043,0),(.043,.006),(.038,.011),(0,.011)],CHROME,(0,0,0),(0,0,0),k);lathe([(0,.01),(.033,.01),(.034,.016),(.031,.044),(.027,.049),(0,.049)],RED,(0,0,0),(0,0,0),k);box(-.0035,.0035,-.028,.028,.046,.056,RED,.002,k);box(-.0018,.0018,.008,.026,.0555,.0568,WHITE,0,k)
# cooktop
box(-W,W,-.005,.66,.895,.915,STEEL,.006);box(-W+.03,W-.03,.04,.6,.914,.918,BLACK,0);box(-W,W,.62,.67,.9,1.0,STEEL,.006)
for gx in(-.355,0,.355):
    a=.17
    for x in(-a,a):box(gx+x-.007,gx+x+.007,.05,.6,.936,.952,IRON,.004)
    for y in(.05,.325,.6):box(gx-a,gx+a,y-.007,y+.007,.936,.952,IRON,.004)
    for y in(.19,.46):
        for k in range(8):
            t=k*math.pi/4;ux,uy=math.cos(t),math.sin(t);rr=.035;r2=min(.165/max(abs(ux),.01),.132/max(abs(uy),.01));o=box(-(r2-rr)/2,(r2-rr)/2,-.005,.005,-.009,.009,IRON,.003);o.location=(gx+ux*(rr+r2)/2,y+uy*(rr+r2)/2,.944);o.rotation_euler=(0,0,t)
        lathe([(0,0),(.056,0),(.052,.012),(.04,.016),(0,.016)],BRASS,(gx,y,.917));lathe([(0,.015),(.036,.015),(.036,.022),(0,.024)],IRON,(gx,y,.917))
    for x in(-a,a):
        for y in(.06,.59):box(gx+x-.008,gx+x+.008,y-.008,y+.008,.917,.94,IRON,.002)
# skillet with a steak, copper pot
sk=empty((.355,.19,.953));lathe([(0,0),(.115,0),(.122,.005),(.14,.045),(.145,.047),(.137,.045),(.116,.01),(0,.008)],IRON,(0,0,0),(0,0,0),sk);h=box(-.014,.014,-.17,0,-.006,.006,IRON,.004,sk);h.location=(.06,-.2,.04);h.rotation_euler=(0,0,.35)
st=worn(mat('steak',(.12,.035,.015),0,.35,Coat_Weight=.5),(.04,.012,.006),(.2,.065,.03),45);me=lathe([(0,0),(.07,.002),(.082,.012),(.078,.026),(.06,.032),(0,.031)],st,(0,0,.009),(0,0,.5),sk);me.scale=(1.08,.72,1)
pt=empty((-.355,.46,.953));lathe([(0,0),(.1,0),(.108,.008),(.11,.15),(.114,.153),(.106,.152),(.103,.01),(0,.008)],COPPER,(0,0,0),(0,0,0),pt);lathe([(0,.185),(.02,.183),(.07,.172),(.112,.155),(.113,.151),(0,.15)],COPPER,(0,0,0),(0,0,0),pt);lathe([(0,.184),(.01,.184),(.008,.2),(.018,.208),(.015,.218),(0,.22)],BRASS,(0,0,0),(0,0,0),pt)
for s in(-1,1):rod((s*.108,-.03,.11),(s*.15,-.03,.115),.006,BRASS,pt);rod((s*.108,.03,.11),(s*.15,.03,.115),.006,BRASS,pt);rod((s*.15,-.034,.115),(s*.15,.034,.115),.007,BRASS,pt)
fl=mat('fl',(0,0,0));P(fl).inputs['Emission Color'].default_value=(.05,.22,1,1);P(fl).inputs['Emission Strength'].default_value=5
for x,y in((.355,.19),(-.355,.46)):
    for k in range(22):t=k*math.pi/11;lathe([(0,0),(.0045,.003),(.003,.012),(0,.02)],fl,(x+.05*math.cos(t),y+.05*math.sin(t),.93),(.5*math.sin(t)*-1,.5*math.cos(t),0),None,8)
# hood
def prism(a,b,c,d,z0,z1,m):
    v=[(-a,b,z0),(a,b,z0),(a,.7,z0),(-a,.7,z0),(-c,d,z1),(c,d,z1),(c,.7,z1),(-c,.7,z1)];me=bpy.data.meshes.new('h');me.from_pydata(v,[],[(0,1,5,4),(1,2,6,5),(3,0,4,7),(0,3,2,1),(4,5,6,7)]);o=bpy.data.objects.new('h',me);me.materials.append(m);C.objects.link(o);d=o.modifiers.new('v','BEVEL');d.width=.008;d.segments=3
prism(.62,.1,.34,.36,1.70,2.35,HOOD);box(-.635,.635,.085,.7,1.6,1.715,HOOD,.008);box(-.6,.6,.12,.68,1.597,1.602,BLACK,0)
for i in range(17):lathe([(0,.008),(.006,.006),(.009,0)],BRASS,(-.6+i*.075,.085,1.658),(math.pi/2,0,0),None,16)
light((0,.36,1.59),(0,.34,.95),.7,9,(1,.78,.5),.25)
rod((-1.75,.64,1.6),(-.75,.64,1.6),.008,BRASS);rod((.75,.64,1.6),(1.75,.64,1.6),.008,BRASS)
for x,r in((-1.55,.1),(-1.25,.12),(-.94,.095),(.94,.12),(1.25,.1),(1.55,.085)):pan(x,1.6-r*.95-.17,r)
bottle(.74,.45);bottle(.84,.52,.2);lemons(1.15,.4);b=box(-.16,.16,-.012,.012,0,.36,WOODH,.01);b.location=(-.85,.62,1.12);b.rotation_euler=(-.12,0,0);lathe([(0,0),(.05,0),(.055,.01),(.055,.13),(.05,.13),(.05,.02),(0,.02)],STONE,(-1.15,.45,.945))
for a in range(5):rod((-1.15+.01*a-.02,.45,.96),(-1.15+.05*(a-2)*.6,.43+.01*a,1.22+.02*(a%2)),.006,WOODH)
# door
D=empty((0,-.004,.262));T=.046;Hd=.505;wx,w0,w1=.335,.115,.345
for q in((-.555,.555,0,w0),(-.555,.555,w1,Hd),(-.555,-wx,w0-.002,w1+.002),(wx,.555,w0-.002,w1+.002)):box(q[0],q[1],-T,0,q[2],q[3],STEEL,.0015,D)
box(-.558,.558,-T+.004,-.004,-.003,Hd+.003,STEEL,.006,D).hide_render=True
for q in((-wx,wx,w0,w0+.016),(-wx,wx,w1-.016,w1),(-wx,-wx+.016,w0,w1),(wx-.016,wx,w0,w1)):box(q[0],q[1],-T-.003,-.004,q[2],q[3],BLACK,.002,D)
box(-wx,wx,-T+.006,-T+.009,w0,w1,GLASS,0,D);box(-wx,wx,-.008,-.006,w0,w1,GLASS,0,D)
box(-.47,.47,0,.012,.02,w0-.01,ENAMEL,.005,D);box(-.47,.47,0,.012,w1+.01,Hd-.02,ENAMEL,.005,D);box(-.47,-wx-.005,0,.012,.02,Hd-.02,ENAMEL,.005,D);box(wx+.005,.47,0,.012,.02,Hd-.02,ENAMEL,.005,D)
rod((-.49,-T-.052,.43),(.49,-T-.052,.43),.0165,CHROME,D,32)
for x in(-.44,.44):rod((x,-T-.052,.43),(x,-T+.002,.43),.011,CHROME,D,24);lathe([(0,0),(.02,0),(.018,.006),(0,.006)],CHROME,(x,-T,.43),(math.pi/2,0,0),D)
box(-.085,.085,-T-.004,-T+.001,.045,.075,BLACK,.003,D);text('LA COSA NOSTRA',.0155,(0,-T-.0045,.06),BRASS,D)
K=cam(34)
def pose(t):
    d=ease(min(1,t/.72));D.rotation_euler=(math.radians(89)*d,0,0);c=ease(max(0,(t-.22)/.78));a=Vector((0,-2.45,1.22));b=Vector((0,-.78,.60));aim(K,a.lerp(b,c),Vector((0,.1,.80)).lerp(Vector((0,.5,.50)),c))
