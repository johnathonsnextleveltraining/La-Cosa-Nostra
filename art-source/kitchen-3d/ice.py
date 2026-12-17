exec(open('art-source/kitchen-3d/kit.py').read())
W=.53;TOP=1.98
room(W+.03)
for s in(-1,1):box(*sorted((s*(W+.004),s*(W+.03))),.02,.7,0,TOP+.02,WOOD,.003)
box(-W-.03,W+.03,.04,.7,TOP+.012,TOP+.4,WOOD,.004)
LIN=mat('liner',(.62,.68,.71),0,.35)
t=N(LIN,'ShaderNodeTexNoise',Scale=38.0,Detail=7.0);L(LIN,coords(LIN,(1,1,1)),t.inputs['Vector']);b=N(LIN,'ShaderNodeBump',Strength=.35,Distance=.006);L(LIN,t.outputs[0],b.inputs['Height']);L(LIN,b.outputs[0],P(LIN).inputs['Normal'])
FROST=mat('frost',(.86,.92,.95),0,.6,Subsurface_Weight=.3);t=N(FROST,'ShaderNodeTexNoise',Scale=90.0,Detail=6.0);L(FROST,coords(FROST,(1,1,1)),t.inputs['Vector']);b=N(FROST,'ShaderNodeBump',Strength=.8,Distance=.006);L(FROST,t.outputs[0],b.inputs['Height']);L(FROST,b.outputs[0],P(FROST).inputs['Normal'])
ICE=mat('ice',(.78,.9,.96),0,.12,Transmission_Weight=.75,IOR=1.31)
SHELF=mat('shelf',(.7,.82,.86),0,.3,Transmission_Weight=.55,IOR=1.2)
r=N(LIN,'ShaderNodeValToRGB');t2=N(LIN,'ShaderNodeTexNoise',Scale=7.0,Detail=9.0,Roughness=.68);L(LIN,coords(LIN,(1,1,1)),t2.inputs['Vector']);r.color_ramp.elements[0].position=.44;r.color_ramp.elements[0].color=(.40,.49,.54,1);r.color_ramp.elements[1].position=.6;r.color_ramp.elements[1].color=(.86,.92,.95,1);L(LIN,t2.outputs[0],r.inputs[0]);L(LIN,r.outputs[0],P(LIN).inputs['Base Color'])
# shell
for s in(-1,1):box(*sorted((s*.485,s*W)),0,.66,.1,TOP,STEELV,.004)
box(-.49,.49,0,.66,.1,.17,STEELV,.003);box(-.49,.49,.0,.66,1.80,TOP,STEELV,.003);box(-W+.01,W-.01,.06,.6,.0,.1,BLACK,0)
for i in range(6):b=box(-.47,.47,-.006,.012,-.0085,.0085,STEELV,.002);b.location=(0,-.006,1.832+i*.024);b.rotation_euler=(.6,0,0)
box(-.485,.485,-.002,.001,1.815,1.965,BLACK,0)
# cavity
for s in(-1,1):box(*sorted((s*.476,s*.486)),.005,.58,.165,1.805,LIN,0)
box(-.48,.48,.57,.58,.165,1.805,LIN,0);box(-.48,.48,.005,.58,.165,.175,LIN,0);box(-.48,.48,.005,.58,1.79,1.80,LIN,0)
led=mat('led',(1,1,1));P(led).inputs['Emission Color'].default_value=(.8,.93,1,1);P(led).inputs['Emission Strength'].default_value=4
for s in(-1,1):box(*sorted((s*.466,s*.475)),.05,.062,.3,1.7,led,0)
box(-.38,.38,.12,.15,1.786,1.791,led,0)
light((0,.14,1.78),(0,.3,.3),.8,11,(.84,.94,1),.15);light((0,.04,1.0),(0,.5,1.0),.7,3.2,(.84,.94,1),1.2)
SH=[.62,.93,1.24,1.52]
for z in SH:
    box(-.472,.472,.05,.565,z-.004,z+.004,SHELF,.001);box(-.474,.474,.036,.052,z-.013,z+.013,CHROME,.004)
    for i in range(46):
        x=-.46+i*.0204+random.uniform(-.006,.006);h=random.choice([.006,.01,.014,.02,.034])*random.uniform(.7,1.3);lathe([(0,-h),(.0012,-h*.8),(.0042,-.003),(.005,0),(0,.002)],ICE if h>.016 else FROST,(x,.046,z-.011),(0,0,0),None,8)
    for i in range(30):
        r=random.uniform(.008,.022);lathe([(0,r*.35),(r*.6,r*.28),(r,0),(0,0)],FROST,(random.uniform(-.46,.46),random.choice([.06,.555])+random.uniform(-.006,.006),z+.003),(0,0,random.random()*6),None,10)
# frost build-up around the top and corners
for i in range(95):
    h=random.uniform(.015,.075);x=random.uniform(-.46,.46);lathe([(0,-h),(.002,-h*.8),(.007,-.004),(.009,0)],ICE,(x,.02+random.uniform(0,.05),1.792),(0,0,0),None,10)
# bottom: two pull bins full of ice
for s in(-1,1):
    a,b=sorted((s*.012,s*.466));box(a,b,.03,.045,.19,.50,SHELF,.006);box(a,b,.026,.05,.485,.512,CHROME,.006)
    for i in range(150):
        q=.034;o=box(-q/2,q/2,-q/2,q/2,-q/2,q/2,ICE,.006);o.location=(random.uniform(a+.03,b-.03),random.uniform(.075,.5),random.uniform(.40,.515));o.rotation_euler=[random.random()*6 for _ in range(3)]
    box(a+.01,b-.01,.06,.53,.18,.42,FROST,.01)
# wrapped steaks, butcher paper + twine, and boxes
PAP=worn(mat('paper',(.4,.27,.16),0,.8),(.34,.22,.125),(.48,.34,.21),30);TW=mat('twine',(.6,.08,.05),0,.7);LAB=mat('lab',(.75,.7,.6),0,.7)
def pack(x,y,z,w,d,h,r=0):
    o=empty((x,y,z));o.rotation_euler=(0,0,r);box(-w/2,w/2,-d/2,d/2,0,h,PAP,.014,o);e=.0018
    for q in((-.003,.003,-d/2-e,d/2+e,-e,h+e),(-w/2-e,w/2+e,-.003,.003,-e,h+e)):box(*q,TW,.001,o)
    box(w*.12,w*.40,-d/2-.002,-d/2+.002,h*.22,h*.78,LAB,0,o);return o
for z,ps in((SH[0],[(-.3,.2,.22,.17,.07,.05),(-.3,.2,.2,.16,.06,-.04),(-.04,.24,.2,.18,.09,.1),(.28,.2,.26,.18,.065,-.06),(.28,.2,.23,.17,.06,.04),(.28,.21,.2,.16,.05,.1)]),(SH[1],[(-.31,.21,.2,.17,.1,-.05),(-.02,.2,.25,.18,.06,.04),(-.02,.2,.22,.17,.06,-.05),(.31,.22,.2,.18,.08,.08)]),(SH[2],[(-.25,.21,.27,.18,.065,.04),(-.25,.21,.24,.17,.06,-.03),(.1,.22,.19,.17,.08,.1),(.34,.2,.18,.17,.12,-.06)]),(SH[3],[(-.3,.2,.2,.17,.09,.06),(0,.22,.24,.17,.07,-.04),(.3,.2,.22,.17,.06,.05),(.3,.2,.2,.16,.05,-.03)])):
    top={}
    for x,y,w,d,h,r in ([] if __import__('os').environ.get('NOPACK') else ps):pack(x,y,z+.005+top.get(x,0),w,d,h,r);top[x]=top.get(x,0)+h+.002
# doors
DR=[]
for s in(-1,1):
    D=empty((s*.527,-.006,0));T=.06;a,b=sorted((0,-s*.523))
    box(a,b,-T,0,.118,1.806,STEELV,.009,D)
    a2,b2=sorted((-s*.03,-s*.493));box(a2,b2,0,.022,.17,1.75,LIN,.01,D)
    for z in(.24,.56,.88,1.2,1.5):
        a3,b3=sorted((-s*.05,-s*.473));box(a3,b3,.02,.105,z,z+.008,SHELF,.002,D);box(a3,b3,.098,.105,z,z+.085,SHELF,.003,D);box(a3,b3,.094,.109,z+.08,z+.092,CHROME,.003,D)
        for k in range(3):
            if random.random()<.75:lathe([(0,0),(.03,0),(.032,.004),(.032,.1),(.02,.13),(.013,.14),(.013,.16),(0,.16)],random.choice([FROST,ICE,LAB,PAP]),(-s*(.12+k*.14),.06,z+.009),(0,0,0),D,24)
    x=-s*.452;rod((x,-T-.058,.5),(x,-T-.058,1.6),.0165,CHROME,D,32)
    for z in(.56,1.54):rod((x,-T-.058,z),(x,-T+.002,z),.011,CHROME,D,24);lathe([(0,0),(.02,0),(.018,.006),(0,.006)],CHROME,(x,-T,z),(math.pi/2,0,0),D)
    if s<0:box(.06,.23,-T-.004,-T+.001,1.70,1.73,BLACK,.003,D);text('LA COSA NOSTRA',.0155,(.145,-T-.0045,1.715),BRASS,D)
    DR.append((s,D))
for x,r in((-1.6,.1),(-1.25,.12),(1.2,.12),(1.55,.1)):pan(x,1.6-r*.95-.17,r)
rod((-1.8,.64,1.6),(-1.05,.64,1.6),.008,BRASS);rod((1.0,.64,1.6),(1.8,.64,1.6),.008,BRASS)
bottle(.78,.45);bottle(.88,.52,.2);lemons(-.9,.4)
K=cam(34)
def pose(t):
    d=ease(min(1,t/.75))
    for s,D in DR:D.rotation_euler=(0,0,s*math.radians(112)*d)
    c=ease(max(0,(t-.2)/.8));a=Vector((0,-3.35,1.18));b=Vector((0,-.80,1.13));aim(K,a.lerp(b,c),Vector((0,.1,1.02)).lerp(Vector((0,.5,1.085)),c))
