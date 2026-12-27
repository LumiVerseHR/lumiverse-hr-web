# The simulated image of experiment 49 (12 cube edges, 3 great circles; the script's own sampling), in perspective.
# Usage: python3 design-src/airlaser_image.py <air-laser-physics repo> public/work/air-laser/airlaser-image.jpg
import sys, ast, numpy as np
from PIL import Image, ImageDraw
src=open(sys.argv[1]+'/experiments/49_scanning_display/run.py').read()
fn=next(n for n in ast.parse(src).body if isinstance(n,ast.FunctionDef) and n.name=='wireframe_image')
ns={'np':np}; exec(compile(ast.Module([fn],[]),'exp49','exec'),ns)
P=ns['wireframe_image'](4000); print(len(P),'points')
W,H=1440,900; S=3
ry,rx=np.radians(28),np.radians(16)
Ry=np.array([[np.cos(ry),0,np.sin(ry)],[0,1,0],[-np.sin(ry),0,np.cos(ry)]]); Rx=np.array([[1,0,0],[0,np.cos(rx),-np.sin(rx)],[0,np.sin(rx),np.cos(rx)]])
Q=P@Ry.T@Rx.T; d=8; k=d/(d-Q[:,2]); f=232
im=Image.new('RGB',(W*S,H*S),'#0e0f12')
# lamplight falling from above, as on the gallery wall
yy,xx=np.mgrid[0:H,0:W]; a=np.clip(1-np.hypot((xx-W/2)/(W*.55),yy/(H*.95)),0,1)**1.5*.11
bg=np.array([14,15,18])*(1-a[...,None])+np.array([255,210,166])*a[...,None]
im=Image.fromarray(np.clip(bg+np.random.default_rng(1).uniform(-.5,.5,bg.shape)+.5,0,255).astype('uint8')).resize((W*S,H*S),Image.BICUBIC)
dr=ImageDraw.Draw(im)
is_c=np.arange(len(P))>=12*40
for i in np.argsort(Q[:,2]):
    z=(Q[i,2]+1.75)/3.5; b=.42+.58*np.clip(z,0,1)
    c=np.array([255,214,140]) if is_c[i] else np.array([247,247,246])
    col=tuple(int(v) for v in c*b+np.array([14,15,18])*(1-b)); r=(2.1+2.3*z)*k[i]*S
    x,y=(W/2+Q[i,0]*k[i]*f)*S,(H/2+6-Q[i,1]*k[i]*f)*S; dr.ellipse([x-r,y-r,x+r,y+r],fill=col)
im.resize((W,H),Image.LANCZOS).save(sys.argv[2],quality=90)
