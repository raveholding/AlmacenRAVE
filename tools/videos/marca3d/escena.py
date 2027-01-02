import bpy,math,random,sys,os
from mathutils import Vector,Euler,Quaternion
import numpy as np
R=random.Random(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=5;C.diffuse_bounces=2;C.glossy_bounces=3;C.transmission_bounces=2;C.caustics_reflective=False;C.caustics_refractive=False;C.use_adaptive_sampling=True;C.adaptive_threshold=.06;C.sample_clamp_indirect=4
S.render.use_persistent_data=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.render.film_transparent=False
def mat(n,col,rough=.4,metal=0,coat=0,emi=None,es=0,img=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.05
    if emi:b.inputs['Emission Color'].default_value=(*emi,1);b.inputs['Emission Strength'].default_value=es
    if img:
        t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img);m.node_tree.links.new(t.outputs[0],b.inputs['Base Color'])
        if es:m.node_tree.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=es
    return m
NAR=(1,.19,.01)
M=dict(blanco=mat('blanco',(.85,.85,.86),.22,0,.8),naranja=mat('naranja',(1,.15,.002),.25,0,.8,(1,.14,.002),.3),onda=mat('onda',NAR,.4,0,0,(1,.14,.002),3.2),carton=mat('carton',(.42,.24,.12),.75),cinta=mat('cinta',(.75,.55,.33),.35),oro=mat('oro',(1,.42,.09),.24,1),negro=mat('negro',(.012,.012,.014),.25,0,1),papel=mat('papel',(.9,.89,.86),.7),piso=mat('piso',(.012,.011,.012),.28,0,.3))
def malla(n,v,f,m,uv=None,liso=False):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.materials.append(m)
    if uv:
        l=me.uv_layers.new()
        for i,lp in enumerate(me.loops):l.data[i].uv=uv[lp.vertex_index]
    if liso:me.polygons.foreach_set('use_smooth',[True]*len(f))
    o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o
def bevel(o,w,s=3):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=s;b.limit_method='ANGLE';o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
def caja(n,x,y,z,m,w=.02):
    v=[(a*x/2,b*y/2,c*z/2) for a in(-1,1) for b in(-1,1) for c in(-1,1)];return bevel(malla(n,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m),w)
def redondo(n,x,z,y,r,m,w=.012,uvz=None):  # placa de esquinas redondeadas mirando a -Y
    p=[]
    for cx,cz,a0 in((x/2-r,z/2-r,0),(-x/2+r,z/2-r,90),(-x/2+r,-z/2+r,180),(x/2-r,-z/2+r,270)):
        for k in range(9):a=math.radians(a0+k*90/8);p.append((cx+r*math.cos(a),cz+r*math.sin(a)))
    N=len(p)
    if y==0:return malla(n,[(a,0,b) for a,b in p],[tuple(range(N))],m,uv=[(.5+a/x,(.5+b/z)) for a,b in p])
    v=[(a,-y/2,b) for a,b in p]+[(a,y/2,b) for a,b in p];f=[tuple(range(N)),tuple(range(2*N-1,N-1,-1))]+[(i,i+N,(i+1)%N+N,(i+1)%N) for i in range(N)]
    return bevel(malla(n,v,f,m),w)
def hijo(o,p,loc=(0,0,0)):o.parent=p;o.location=loc;return o
def cil(n,r,h,m,w=.015,N=48):
    v=[(r*math.cos(2*math.pi*i/N),s*h/2,r*math.sin(2*math.pi*i/N)) for s in(-1,1) for i in range(N)];f=[tuple(range(N)),tuple(range(2*N-1,N-1,-1))]+[(i,i+N,(i+1)%N+N,(i+1)%N) for i in range(N)];return bevel(malla(n,v,f,m),w)
def anillo(n,r,g,m,a0=0,a1=360,N=72):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=g;cu.bevel_resolution=8;sp=cu.splines.new('POLY');ce=a1-a0>=360;k=N if ce else N+1;sp.points.add(k-1)
    for i in range(k):a=math.radians(a0+(a1-a0)*i/N);sp.points[i].co=(r*math.cos(a),0,r*math.sin(a),1)
    sp.use_cyclic_u=ce;cu.materials.append(m);o=bpy.data.objects.new(n,cu);S.collection.objects.link(o);return o
def esfera(n,r,m):
    me=bpy.data.meshes.new(n);import bmesh;bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=40,v_segments=24,radius=r);bm.to_mesh(me);bm.free();me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(n,me);S.collection.objects.link(o);return o
# logo: mismas medidas que el archivo final (1 unidad = 50)
K=1/38;LX=lambda x:(x-99.25)*K;LZ=lambda y:(93.5-y)*K
logo=bpy.data.objects.new('logo',None);S.collection.objects.link(logo)
NS,NC=28,9
def barrido_malla(P,g):
    P=[Vector(p) for p in P];V=[];n=len(P)
    def aro(c,t,rr):
        u=Vector((0,1,0));w=t.cross(u)
        for k in range(NS):a=2*math.pi*k/NS;V.append(c+(u*math.cos(a)+w*math.sin(a))*rr)
    tg=[(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized() for i in range(n)]
    for k in range(NC):a=math.pi/2*(1-(k+.02)/NC);aro(P[0]-tg[0]*g*math.sin(a),tg[0],g*math.cos(a))
    for i in range(n):aro(P[i],tg[i],g)
    for k in range(NC-1,-1,-1):a=math.pi/2*(1-(k+.02)/NC);aro(P[-1]+tg[-1]*g*math.sin(a),tg[-1],g*math.cos(a))
    m=len(V)//NS;F=[tuple(range(NS-1,-1,-1)),tuple(range((m-1)*NS,m*NS))]+[(a*NS+k,a*NS+(k+1)%NS,(a+1)*NS+(k+1)%NS,(a+1)*NS+k) for a in range(m-1) for k in range(NS)]
    return V,F
def tubo(n,pts,g,m):
    o=bpy.data.objects.new(n,bpy.data.meshes.new(n));S.collection.objects.link(o);o.parent=logo;return dict(o=o,g=g,m=m,p=[Vector((x,0,z)) for x,z in pts],k=None)
T=[tubo('v1',[(LX(38),LZ(62)),(LX(76),LZ(140))],10.5*K,M['blanco']),tubo('v2',[(LX(76),LZ(140)),(LX(114),LZ(62))],10.44*K,M['blanco'])]
for j,r in enumerate((45,67)):T.append(tubo(f'o{j}',[(LX(98+r*math.cos(math.radians(a))),LZ(82+r*math.sin(math.radians(a)))) for a in np.linspace(36,-36,49)],6*K,M['naranja']))
def dibujar(t,k):  # k 0..1
    k=min(1,max(0,k));o=t['o'];o.hide_render=k<=.002
    if o.hide_render or t['k']==k:return
    t['k']=k;p=t['p'];n=len(p)-1;u=max(k,.01)*n;i=min(n-1,int(u));P=p[:i+1]+[p[i].lerp(p[i+1],u-i)]
    if (P[-1]-P[-2]).length<1e-4:P.pop()
    V,F=barrido_malla(P,t['g']);me=bpy.data.meshes.new('t');me.from_pydata(V,[],F);me.materials.append(t['m']);me.polygons.foreach_set('use_smooth',[True]*len(F));v=o.data;o.data=me;bpy.data.meshes.remove(v)
# objetos del negocio
def celu(img):
    p=redondo('celu',.72,1.48,.085,.11,M['negro'],.02);hijo(redondo('pant',.66,1.42,0,.085,mat('p'+img,(1,1,1),.25,0,.5,(1,1,1),.3,img=f'/home/claude/marca3d/{img}.png')),p,(0,-.0445,0));return p
def paquete():
    p=caja('caja',.8,.8,.7,M['carton'],.02);hijo(caja('cinta',.16,.815,.712,M['cinta'],.004),p);return p
def moneda():
    p=cil('moneda',.36,.085,M['oro']);hijo(anillo('mr',.27,.018,M['oro']),p,(0,-.045,0));s=M['oro'];hijo(caja('m1',.07,.03,.26,s,.01),p,(0,-.05,0));return p
def tarjeta():
    p=redondo('tarj',1.06,.67,.03,.07,M['blanco'],.008);hijo(redondo('tb',1.0,.13,0,.01,M['negro']),p,(0,-.0165,.16));hijo(redondo('tc',.2,.15,0,.03,M['oro']),p,(-.34,-.0165,-.08));return p
def ticket():
    N=24;W=.62;H=1.15;v=[];uv=[]
    for i in range(N+1):
        t=i/N;y=.16*math.sin(t*3.6)
        for s in(0,1):v.append(((s-.5)*W,y*.6-.08,(.5-t)*H));uv.append((s,1-t))
    return malla('ticket',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(N)],TK,uv=uv,liso=True)
TK=mat('tk',(1,1,1),.7,img='/home/claude/marca3d/ticket.png')
import itertools
fab=[lambda:celu('w4'),paquete,moneda,ticket,tarjeta,paquete,moneda,lambda:celu('aS1'),ticket,moneda,tarjeta,moneda,lambda:celu('z5'),paquete,ticket,moneda,tarjeta,paquete,lambda:celu('aF0'),moneda]
OB=[]
COLS,FIL=4,5
for i,f in enumerate(fab):
    o=f();c,r=i%COLS,i//COLS;o.rotation_mode='QUATERNION'
    g=Vector(((c-1.5)*1.22,0,(2-r)*1.68))
    a=R.uniform(0,6.28);d=Vector((R.uniform(-2.3,2.3),R.uniform(-3.2,3.4),R.uniform(-4.3,4.3)))
    if abs(d.x)<1.1 and abs(d.z)<1.7 and d.y<1:d.x+=1.5*(1 if d.x>0 else -1);d.y=abs(d.y)+.8
    e=Euler((R.uniform(-1.2,1.2),R.uniform(-3,3),R.uniform(-1.2,1.2)));ej=Vector((R.uniform(-1,1),R.uniform(-1,1),R.uniform(-1,1))).normalized()
    OB.append(dict(o=o,g=g,c=d,q=e.to_quaternion(),ej=ej,v=R.uniform(.12,.3)*R.choice((-1,1)),f=R.uniform(0,6.28),tipo=o.name.split('.')[0]))
# protagonista: lector NFC (disco) y tarjeta VB
disco=cil('disco',.95,.16,M['negro'],.05);hijo(anillo('da',.78,.022,M['naranja']),disco,(0,-.085,0))
for j,r in enumerate((.16,.3,.44)):hijo(anillo(f'dd{j}',r,.028,M['naranja'],-38,38,24),disco,(-.24,-.088,0))
tvb=redondo('tvb',1.5,.95,.045,.1,M['negro'],.012)
def minilogo(p,esc,y,loc):
    for t in T:
        V,F=barrido_malla(t['p'],t['g']);me=bpy.data.meshes.new('ml');me.from_pydata(V,[],F);me.materials.append(t['m']);o=bpy.data.objects.new('ml',me);S.collection.objects.link(o);o.parent=p;o.location=(loc[0],y,loc[1]);o.scale=(esc,esc*.12,esc)
minilogo(tvb,.2,-.026,(0,0))
ondas=[anillo(f'w{i}',1,.014,M['onda'],N=128) for i in range(4)]
piso=malla('piso',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],M['piso']);piso.location.z=-2.35
# resplandor de fondo
fm=bpy.data.materials.new('fondo');fm.use_nodes=True;nt=fm.node_tree;nt.nodes.clear();ou=nt.nodes.new('ShaderNodeOutputMaterial');em=nt.nodes.new('ShaderNodeEmission');tc=nt.nodes.new('ShaderNodeTexCoord');gr=nt.nodes.new('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';mp=nt.nodes.new('ShaderNodeMapping');mu=nt.nodes.new('ShaderNodeMath');mu.operation='POWER';mu.inputs[1].default_value=2.2;mx=nt.nodes.new('ShaderNodeMath');mx.operation='MULTIPLY';mx.inputs[1].default_value=.16
mp.inputs['Scale'].default_value=(1/9,1,1/9);nt.links.new(tc.outputs['Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],gr.inputs[0]);nt.links.new(gr.outputs['Fac'],mu.inputs[0]);nt.links.new(mu.outputs[0],mx.inputs[0]);em.inputs[0].default_value=(1,.27,.07,1);nt.links.new(mx.outputs[0],em.inputs[1]);nt.links.new(em.outputs[0],ou.inputs[0])
fondo=malla('fondo',[(-30,0,-30),(30,0,-30),(30,0,30),(-30,0,30)],[(0,1,2,3)],fm);fondo.location=(0,13,0);fondo.visible_shadow=False
# polvo de luz
PO=[];mpo=[mat('pn',NAR,.5,0,0,NAR,5),mat('pb',(.8,.8,.8),.5,0,0,(1,.9,.8),1.6)]
for i in range(70):o=esfera('polvo',R.uniform(.008,.026),mpo[i%3==0]);PO.append((o,Vector((R.uniform(-3.4,3.4),R.uniform(-6,5),R.uniform(-5,5))),R.uniform(0,6.28)))
# luces
def luz(n,loc,mira,t,p,c,ty=None):
    l=bpy.data.lights.new(n,'AREA');l.size=t;l.energy=p;l.color=c
    if ty:l.shape='RECTANGLE';l.size_y=ty
    o=bpy.data.objects.new(n,l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(mira)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
L1=luz('clave',(-4.5,-5,5.5),(0,0,0),3,420,(1,.95,.9));L2=luz('contra',(5,4.5,3),(0,0,0),2.2,620,(1,.38,.1),5);L3=luz('frio',(-5.5,3.5,-.5),(0,0,0),1.6,260,(.55,.72,1),5);L4=luz('tira',(0,-6,7),(0,0,0),6,150,(1,1,1),.6)
barrido=luz('barrido',(0,-3,3),(0,0,0),.5,0,(1,.9,.8),4)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.0045,.004,.005,1);bg.inputs[1].default_value=1
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam'));S.collection.objects.link(cam);S.camera=cam;cam.data.dof.use_dof=True;cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=36
def camara(pos,mira,lente,foco,f,giro=0):
    cam.location=pos;q=(Vector(mira)-Vector(pos)).to_track_quat('-Z','Y');cam.rotation_mode='QUATERNION';cam.rotation_quaternion=q@Quaternion((0,0,1),giro);cam.data.lens=lente;cam.data.dof.focus_distance=(Vector(foco)-Vector(pos)).length;cam.data.dof.aperture_fstop=f
cl=lambda x:min(1,max(0,x));L=lambda a,b,k:a+(b-a)*k
io=lambda x:(lambda x:4*x**3 if x<.5 else 1-(-2*x+2)**3/2)(cl(x));eo=lambda x:1-(1-cl(x))**3;ss=lambda x:(lambda x:x*x*(3-2*x))(cl(x));ba=lambda x:(lambda x:1+2.4*(x-1)**3+1.4*(x-1)**2)(cl(x))
def ver(o,v):
    o.hide_render=not v
    for h in o.children:ver(h,v)
FIN=21.0;TOQUE=6.0
def poner(t):
    """0-4,2 todo suelto · 4,2-7 el toque · 7-10,8 todo vinculado · 10,8-16 nace la V · 16-21 marca"""
    A=t<11.15;B=3.6<t<7.6
    for i,o in enumerate(OB):
        ver(o['o'],A)
        if not A:continue
        dist=(o['c']-Vector((0,-1.5,0))).length;k=io((t-TOQUE-.35-dist*.13)/1.15)
        flo=o['c']+Vector((.18*math.sin(t*.7+o['f']),.15*math.cos(t*.5+o['f']),.22*math.sin(t*.6+2*o['f'])));q=Quaternion(o['ej'],t*o['v']*1.7)@o['q']
        ini=eo((t+.6)/2);flo=flo*(1.25-.25*ini)
        qg={'moneda':Quaternion((0,0,1),io((t-8.2-i*.03)/1)*2*math.pi),'tarj':Quaternion((1,0,0),0),'caja':Euler((.42,0,.62)).to_quaternion()}.get(o['tipo'],Quaternion())
        p=flo.lerp(o['g'],k);q=q.slerp(qg,k);esc=1 if o['tipo']!='celu' else 1
        s=io((t-10.15-.035*((i*7)%20))/.55)
        if s>0:a=s*2.2;p=Vector((p.x*math.cos(a)-p.z*math.sin(a),p.y,p.x*math.sin(a)+p.z*math.cos(a)))*(1-s);esc=1-s*.985
        o['o'].location=p;o['o'].rotation_quaternion=q;o['o'].scale=(esc,)*3
    ver(disco,B);ver(tvb,B)
    if B:
        sal=io((t-6.55)/.8);e=eo((t-3.7)/1.1);disco.location=(0,-2.6-sal*.6,L(-4,-.28,e)-sal*5);disco.rotation_euler=(-.25,0,0)
        b=io((t-4.7)/(TOQUE-4.7));r=eo((t-TOQUE-.12)/.7);tvb.location=(L(2.1,.02,b),L(-3.9,-2.86,b)-r*.35,L(2.3,-.18,b)+r*.5+sal*5);tvb.rotation_euler=(L(.5,-.25,b)+r*.15,L(-.9,-.08,b),L(-.5,0,b))
    for i,o in enumerate(ondas):
        u=(t-TOQUE-i*.16)/1.5;v=0<u<1;u2=(t-17.2-i*.25)/1.7;ver(o,False)
        if v:
            ver(o,True);rr=.5+eo(u)*6.5;o.location=(0,-2.7+2.7*eo(u),-.25*(1-u));o.scale=(rr,rr,rr);o.data.bevel_depth=.03*(1-u)**1.2/max(.4,rr**.35)+.0005
    for o,c,f in PO:
        s=io((t-10.1-.1*f)/.8) if t<12 else 0;o.location=(c+Vector((.25*math.sin(t*.4+f),.2*math.cos(t*.35+f),.12*t*.5-.5+.2*math.sin(t*.5+f))))*(1-s);o.hide_render=s>.97 or(t>=12 and o.location.z<-2.3)
    # la V
    dibujar(T[0],io((t-10.95)/.6));dibujar(T[1],io((t-11.4)/.65));dibujar(T[2],io((t-12.1)/.5));dibujar(T[3],io((t-12.35)/.55))
    pul=sum(math.exp(-((t-x)/.16)**2) for x in(12.9,14.2,17.3,18.9));M['naranja'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.28+.9*pul+(.9*math.exp(-((t-TOQUE)/.18)**2))
    logo.rotation_euler=(0,0,0)
    piso.hide_render=t<10.6
    # luces
    M1=ss((t-10.3)/1);L2.location=(5,4.5,3) if t<10.9 else (6.5,1.5,2.5);L2.rotation_euler=(-Vector(L2.location)).to_track_quat('-Z','Y').to_euler();L1.data.energy=L(420,300,M1);bg.inputs[1].default_value=1
    fl=math.exp(-((t-11.05)/.22)**2);barrido.data.energy=0;L4.data.energy=150+2500*fl
    if t>12.6:
        x=L(-6,6,ss((t-12.8)/2.6)) if t<16 else L(-7,7,ss((t-16.6)/2.2));barrido.location=(x,-3.2,2.2);barrido.rotation_euler=(Vector((0,0,0))-barrido.location).to_track_quat('-Z','Y').to_euler();barrido.data.energy=420
    # cámara
    if t<4.2:
        k=t/4.2;camara((L(-1.3,.35,ss(k)),L(-7.2,-9.0,ss(k)),L(-1.1,.2,ss(k))),(L(.3,0,k),0,L(.3,0,k)),L(42,40,k),(0,L(-1.8,-.4,k),0),1.0,L(.12,0,ss(k)))
    elif t<7.3:
        k=ss((t-4.2)/1.8);h=ss((t-6.15)/1.3);camara((L(.35,0,k),L(L(-9,-7.4,k),-12.6,h),L(.2,-.25,k)*(1-h)),(0,0,L(0,-.2,k)*(1-h)),40,(0,L(L(-.4,-2.8,k),0,h),0),L(1.0,2.5,h))
    elif t<10.9:
        k=ss((t-7.3)/3.4);k2=ss((t-7.1)/1.2);a=.16*math.sin(k*math.pi*.9);camara((12.6*math.sin(a),-12.6*math.cos(a)+.5*k,.15*k+.5*k2),(0,0,.5*k2),40,(0,0,0),3)
    elif t<16:
        k=ss((t-10.9)/5.1);a=L(-.95,.3,k);d=L(5.2,12.2,k);camara((d*math.sin(a),-d*math.cos(a),L(-1.0,.7,k)),(L(-.5,0,k),0,L(-.15,.75,k)),50,(L(-.9,0,k),-.25,L(-.3,0,k)),L(1.1,2.4,k))
    else:
        k=ss((t-16)/4.2);a=L(-.42,0,eo((t-16)/2.6));d=L(12.2,13.2,k);camara((d*math.sin(a),-d*math.cos(a),.55),(0,0,-.95),50,(0,-.2,0),3.5)
    for o,c,f in PO:
        if (o.location-cam.location).length<4:o.hide_render=True
if __name__=='__main__':
    modo=sys.argv[1]
    W,H,sm=map(int,sys.argv[2].split('x'));S.render.resolution_x=W;S.render.resolution_y=H;C.samples=sm;S.render.image_settings.file_format='PNG'
    out=sys.argv[3];os.makedirs(out,exist_ok=True)
    FPS=24
    fr=[round(float(x)*FPS) for x in sys.argv[4].split(',')] if modo=='ver' else range(*map(int,sys.argv[4].split(':')))
    import time
    for f in fr:
        ar=f'{out}/{f:04d}.png'
        if modo!='ver' and os.path.exists(ar):continue
        t0=time.time();poner(f/FPS);S.render.filepath=ar;bpy.ops.render.render(write_still=True);print('F',f,round(time.time()-t0,1),flush=True)
