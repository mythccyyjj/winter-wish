import json,sys,time,math,subprocess
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent/'renderer'))
import moderngl as gl
import numpy as np
from PIL import Image
TAU=math.tau
ctx=gl.create_standalone_context()
ctx.enable(gl.PROGRAM_POINT_SIZE)
ctx.blend_func=gl.ONE, gl.ONE_MINUS_SRC_ALPHA
def load_shader(s):
    return s.replace('#version 300 es','#version 330 core').replace('precision highp float;', '')
raw=json.loads(Path('shaders.json').read_text())
# Video-only grade: slightly wider bloom radius for 2K/4K and brighter highlights so particles survive platform compression.
raw['blur']=raw['blur'].replace('d*1.38','d*1.85')
raw['finish']=raw['finish'].replace('center*.97+glow*vec3(1.12,1.05,.95)','center*1.12+glow*vec3(1.28,1.18,1.04)')
src={k:load_shader(v) for k,v in raw.items()}
data=Path('pixels.bin').read_bytes()
rides=np.fromfile('rides.bin',dtype=np.float32).reshape(-1,192)
FPS=int(sys.argv[5]) if len(sys.argv)>5 and sys.argv[1]=='video' else 60
def prog(vert,frag):
    return ctx.program(vertex_shader=src[vert], fragment_shader=src[frag])
pp=prog('pvert','pfrag')
scene=ctx.vertex_array(pp,[(ctx.buffer(data),'4f 4f 4f','point','pigment','seed')])
blur=prog('qvert','blur')
down=ctx.vertex_array(blur,[])
comp=prog('qvert','finish')
final=ctx.vertex_array(comp,[])
for i,u in enumerate(('src','b1','b2','b3','b4','b5')):
    comp[u]=i
def resize(w,h):
    global viewport, textures, frames, result
    viewport=(w,h)
    textures=[];frames=[]
    for i in range(6):
        tex=ctx.texture((max(1,w>>i),max(1,h>>i)),4)
        tex.filter=gl.LINEAR,gl.LINEAR
        tex.repeat_x=tex.repeat_y=False
        textures.append(tex)
        frames.append(ctx.framebuffer([tex]))
    result=ctx.simple_framebuffer((w,h),components=4)
def smooth(a,b,x):
    q=max(0.0,min(1.0,(x-a)/(b-a)))
    return q*q*(3.0-2.0*q)
def camera(t,dur,delay):
    # Dynamic 3D camera motion: cosmic reveal zoom, sleigh sweep, supernova pull-back & 3D heart showcase.
    a=TAU*t/20.0
    visit=max(-2.60,min(12.0,t-delay))
    reveal=smooth(0.2,2.55,t)
    heart_start=10.80
    heart_dur=7.20
    event=max(0.0,min(1.0,(t-heart_start)/heart_dur))
    if event>=1.0:event=0.0
    # Pull camera back slightly on supernova bursts (burst ~0.18 and ~0.72) for grand scale, push in on tree & heart!
    burst_pull=math.exp(-((event-0.18)/0.11)**2)+math.exp(-((event-0.72)/0.11)**2) if event>0 else 0.0
    heart_hold=smooth(0.32,0.45,event)*(1.0-smooth(0.56,0.68,event)) if event>0 else 0.0
    angle=a*1.12+0.22-0.55*(1.0-reveal)+0.34*math.sin(t*0.52)+0.36*math.sin(event*TAU)*heart_hold
    pitch=0.095+0.048*math.sin(t*0.62+0.4)-0.065*(1.0-reveal)-0.035*heart_hold
    scale=0.90+0.13*reveal+0.022*math.sin(t*0.82)-0.085*burst_pull+0.035*heart_hold
    return a,angle,pitch,event,scale,visit
def draw(t,evt=0,scale=1,angle=None,pitch=None,visit=None,dur=21.0,delay=2.60):
    ca,cang,cpit,cevt,cscl,cvis=camera(t,dur,delay)
    if angle is None:angle=cang
    if pitch is None:pitch=cpit
    if visit is None:visit=cvis
    if evt is None:evt=cevt
    if scale is None:scale=cscl
    pp['skeleton'].write(rides[min(len(rides)-1,max(0,round(t*FPS)))].astype('f4').tobytes())
    for p in (pp,comp):
        p['viewport']=viewport
        p['clockwork']=(ca,angle,pitch,evt)
        p['zoom']=scale
        p['visit']=visit
    frames[0].use()
    ctx.clear()
    ctx.enable(gl.BLEND)
    scene.render(gl.POINTS)
    ctx.disable(gl.BLEND)
    for i in range(1,6):
        frames[i].use()
        textures[i-1].use(0)
        down.render(vertices=3)
    result.use()
    for i,tex in enumerate(textures):tex.use(i)
    final.render(vertices=3)
def shot(name):
    im=Image.frombytes('RGB',viewport,result.read(components=3,alignment=1))
    im.transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(name)
def animate(out,w,h,fps,top=None,tall=None,dur=21.0,delay=2.60):
    resize(w,h)
    vf='vflip'
    if top is not None:vf+=f',crop={w}:{tall}:0:{top}'
    # Bright luminous entrance bloom + crisp subtle unsharp + smooth outro fade.
    vf+=f",eq=contrast=1.05:saturation=1.08:gamma=1.05,unsharp=3:3:0.38:3:3:0.0,fade=t=out:st={dur-0.90:.2f}:d=0.90"
    enc=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',f'{w}x{h}','-framerate',str(fps),'-i','pipe:0','-vf',vf+',scale=in_range=full:out_range=limited:out_color_matrix=bt709,format=yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','fast','-crf','15','-profile:v','high','-g',str(fps*2),'-movflags','+faststart',out],stdin=subprocess.PIPE)
    st=time.perf_counter()
    total=round(dur*fps)
    for i in range(total):
        t=i/fps
        draw(t,evt=None,scale=None,dur=dur,delay=delay)
        enc.stdin.write(result.read(components=4,alignment=1))
        if i%60==0:print(i,'/',total,round(time.perf_counter()-st,1),'s',flush=True)
    enc.stdin.close()
    assert enc.wait()==0
    print('done',total,'frames in',round(time.perf_counter()-st,1),'s')
if __name__=='__main__':
    if sys.argv[1]=='video':
        out=sys.argv[2];w,h,fps=map(int,sys.argv[3:6])
        top=int(sys.argv[6]) if len(sys.argv)>6 else None
        tall=int(sys.argv[7]) if len(sys.argv)>7 else None
        dur=float(sys.argv[8]) if len(sys.argv)>8 else 21.0
        delay=float(sys.argv[9]) if len(sys.argv)>9 else 2.60
        animate(out,w,h,fps,top,tall,dur,delay)
    else:
        w,h=int(sys.argv[1]),int(sys.argv[2])
        resize(w,h)
        for i,arg in enumerate(sys.argv[3:]):
            draw(float(arg),evt=None,scale=None,dur=21.0,delay=2.60)
            shot('look4k_'+str(i)+'.png')
