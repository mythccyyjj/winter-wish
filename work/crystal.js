const qvert=`#version 300 es
precision highp float;
out vec2 uv;
void main(){
  uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
  gl_Position=vec4(uv*2.-1.,0,1);
}`;
const pvert=`#version 300 es
precision highp float;
layout(location=0) in vec4 point;
layout(location=1) in vec4 pigment;
layout(location=2) in vec4 seed;
uniform vec2 viewport;
uniform vec4 clockwork; // time in radians, azimuth, downward tilt, phase of the wish
uniform float zoom;
uniform float visit;
uniform float encore;
uniform vec4 skeleton[48];
out vec3 light;
out vec3 extra;
flat out int kind;
const float pi=3.14159265, tau=6.28318531;
float sq(float v){return v*v;}
float wave(float v){return .5+.5*sin(v);}
mat2 roll(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float skyPath(float x,float hw){float n=x/hw;return -1.575+1.75*n-.425*cos(pi*n);}
float segment(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
void main() {
  int k=int(pigment.a);
  kind=k;
  vec3 pos=point.xyz, col=pigment.rgb;
  float size=point.w, a=seed.x,b=seed.y,c=seed.z,d=seed.w, t=clockwork.x;
  float elev=clockwork.z, spin=clockwork.y;
  float f=zoom*min(viewport.y/10.48,viewport.x/7.15);
  float pixel=f/115., un=t/tau;
  float flutter=wave(t*(6.+floor(18.*b))+a*62.83);
  float flash=pow(wave(t*(11.+floor(12.*a))+b*62.83),15.);
  float burst=clockwork.w;
  float open=smoothstep(.017+.11*a,.315+.096*b,burst)*(1.-smoothstep(.59+.106*b,.868+.131*a,burst));
  float magic=sin(pi*open);
  float nearSide=1., glint=0.;
  vec2 ndc=vec2(0.);
  bool screen=k==-3 || k>=11;
  float unveil=max(encore,smoothstep(.10,1.94,visit));
  float world=1.-.163*unveil;
  float lift=.245+.78*unveil;
  float unit=min(viewport.y/10.48,viewport.x/7.15);
  float hw=.5*viewport.x/unit;
  vec4 hub=skeleton[46], pair=skeleton[47];
  float sleighX=hub.w, team=hub.z;
  bool flying=visit>=0.&&visit<9.6;
  if(k==-3) {
    ndc=pos.xy*2.-1.;
    ndc.x+=.007*pos.z*sin(t+3.*b);
    col*=.28+.56*flutter+flash*.6;
    col*=1.-smoothstep(.55,.83,-ndc.y);
    if(b>.953){size*=7.; glint=1.; col*=1.9;}
  }
  if(k==-2){
    pos.y+=.035*sin(pos.x*2.+pos.z*8.+t*3.);
    col*=1.36*(.49+flutter*.6+flash)*(.72+.28*sin(2.*pos.x+4.*pos.z-t*2.));
    if(b>.97){col*=2.;size*=1.65;}
    if(b>.992){size*=4.7;glint=1.;}
  }
  if(k==-1){
    if(a>.986){glint=1.;size*=6.;col*=.59;}
    pos.xz=roll(t)*pos.xz;
    pos.y+=.064*sin(c*4.+t*2.+d);
    col*=(1.17+flutter+1.35*flash)*(.79+.21*cos(c*4.+t));
    size*=1.17;
  }
  if(k==2||k==6){
    float u=pos.x, angle=3.93*tau*u+.37+spin;
    float radius=.20+2.94*pow(1.-u,1.02);
    float arch=sin(3.*angle-3.*spin+t*2.+u*8.);
    float riff=.043*sin(31.*u+t*3.+d*1.72)+.027*cos(u*57.-t*4.+d);
    float y=-3.30+6.55*u+pos.y+riff+.06*arch;
    radius+=pos.z+.079*cos(43.*u-t*2.+d*1.49)+.062*sin(t*3.+u*18.);
    pos=vec3(sin(angle)*radius,y,cos(angle)*radius);
    nearSide=smoothstep(-.38,.34,cos(angle));
    float chaser=fract(u-3.*un);
    float rush=exp(-sq((chaser-.89)/.044));
    col*=(.85+.59*flutter+flash*.58+rush*1.14)*mix(.065,1.,nearSide)*(1.-.77*smoothstep(.78,1.,u));
    col.g+=col.r*rush*.12;
    col.rb*=vec2(1.12,.75);
    col.b+=col.r*rush*.28;
    size*=1.+.4*rush;
  }
  if(k==0||k==1||k==3||k==4||k==5){
    pos.xz=roll(-spin)*pos.xz;
    float r=.19+2.74*clamp((3.28-pos.y)/6.48,0.,1.);
    float under=clamp(length(pos.xz)/r,0.,1.);
    pos.x+=.026*sin(pos.y*1.6+t*2.+pos.z)*under;
    pos.y+=.037*cos(t*3.+pos.x*1.65+pos.z)*under;
    float face=pos.z/(.055+length(pos.xz));
    nearSide=smoothstep(-.20,.73,face);
    if(k==1){
      float moving=wave(3.7*pos.y-4.*t+pos.x+pos.z*1.5);
      col*=mix(.15,1.,nearSide)*(.46+.54*under)*(.43+flutter*.37+.75*flash+.34*moving);
      col*=(.68+.23*c)*(.66+.79*smoothstep(-2.8,1.6,pos.y));
      col.rb*=vec2(.73,.81);
      if(a>.996){size*=1.85; col+=vec3(.39,.44,.37)*flash;}
    }
    if(k==0)col*=.045+.72*(1.-smoothstep(-3.68,-3.,pos.y));
    if(k==4||k==3){
      nearSide=smoothstep(-.13,.23,face);
      col*=nearSide;
      if(nearSide<.02)size=0.;
    }
    if(k==5){
      col*=mix(.075,1.,nearSide)*(.45+.44*flutter+1.48*flash);
      size*=1.+flash*.54;
    }
  }
  if(k==8){
    float angle=pos.z+2.*t, rad=fract(2.*un+c);
    pos=vec3(cos(angle),sin(angle),a-.5)*rad*rad*1.04;
    pos.y+=3.64+.24*rad;
    col*=(1.-rad)*(.45+flutter+flash)*.92;
  }
  if(k==7||k==9) {
    pos.y-=3.64;
    pos.xy=roll(.029*sin(t*3.))*pos.xy;
    pos.xz=roll(.34*sin(t*2.))*pos.xz;
    pos*=1.+.029*sin(5.*t);
    pos.y+=3.64;
    if(k==7) col*=.84+.4*flutter+.62*flash;
    else {
      col*=(.8+flash*.82+flutter*.25)*(1.-open);
      size*=1.+.24*sin(t*4.)+.38*flash+1.7*magic;
      glint=1.;
    }
  }
  if(k==5||k==6){
    glint=b>.77?.81:0.;
    size*=5.8;
  }
  if(k>=0&&k<=9&&burst>0.){
    float ang=a*tau+.11*sin(2.*a*tau);
    float y=b*2.-1., rnd=fract(113.31*a+52.98*b);
    float v=fract(276.43*a+843.29*b);
    float dist=(.96+.08*v)*sqrt(1.-y*y);
    float heart=.992+.04*pow(wave(t*22.),3.)+.022*pow(wave(t*44.),5.);
    float cs=cos(ang),sn=sin(ang);
    float mx=sn*sn*sn, my=(13.*cs-5.*cos(2.*ang)-2.*cos(3.*ang)-cos(4.*ang))/16.+.14;
    vec3 goal=vec3(mx*3.02*dist,my*3.02*dist,1.10*y);
    goal.x+=.22*(fract(319.*b+715.*a)-.5)*(.30+1.-dist);
    goal.y+=.128*(fract(734.*b+499.*a)-.5);
    goal.xz=roll(.35*sin(3.*t))*goal.xz;
    goal*=heart;
    vec3 sparkCol=mix(vec3(1.,.026,.112),vec3(1.,.63,.117),pow(rnd,5.));
    sparkCol*=(.055+pow(v,3.)*.33+flash*.38)*(.32+.68*dist);
    if(k==5||k==6)sparkCol=mix(vec3(1.,.025,.105),vec3(1.,.64,.21),rnd*rnd)*(.56+flash);
    if(k==7)sparkCol=vec3(.75,.31,.046);
    sparkCol*=.3+.7*smoothstep(0.,.4,abs(sn));
    if(rnd>.91)goal*=1.+2.6*sq((rnd-.91)/.09);
    goal.y+=.095*sin(t*5.)+.14;
    pos.xz=roll((1.2+1.7*b)*open)*pos.xz;
    pos=mix(pos,goal,open);
    pos+=magic*vec3(3.5*(rnd-.5),3.8*(v-.5),2.8*y);
    col=mix(col,sparkCol,open);
    if(k==1)col*=1.+.12*magic-.22*open;
    if(k==4||k==9)size*=1.-open;
    if(k==7)col*=1.+.28*open;
  }
  if(k==10){
    float rad=pow(pos.z,1.55), angle=11.*pos.x+tau*a+t;
    float rise=fract(pos.y+un);
    float r=.36+2.88*(1.-rise)+2.37*rad;
    pos=vec3(cos(angle)*r,-3.66+rise*7.95,sin(angle)*r);
    pos.x+=.16*sin(rise*23.+b*6.); pos.y+=.055*sin(angle*6.+t*5.);
    col*=(.12+flutter*.52+.86*flash)*smoothstep(0.,.085,rise)*(1.-smoothstep(.71,1.,rise));
  }
  if(k==11){
    float depth=pos.z;
    float h=fract(pos.y-un*(1.+floor(depth*2.)));
    ndc=vec2(pos.x*2.12-1.06+.051*sin(t*2.+a*31.)+.064*cos(h*5.+t+b*9.),h*2.16-1.08);
    col*=(.37+.56*flutter)*(.26+.68*depth);
    if(depth>.91)col*=.40;
  }
  if(k==12){
    float h=fract(un*2.+pos.y*.324);
    float r=pos.x;
    float u=h*6.5-r*.32;
    ndc.x=(1.25-1.62*u)*(pos.y==1.?-1.:1.);
    ndc.y=1.11-.72*u-pos.y*.18+pos.z*.004;
    col*=smoothstep(0.,.35,u)*(1.-smoothstep(.52,1.05,u))*sq(1.-r)*.45;
    size*=1.-.58*r;
    if(h>.25)size=0.;
  }
  if(!screen){
    pos.zy=roll(-elev)*pos.zy;
    float persp=17.8/(17.8-pos.z);
    vec2 plane=pos.xy*persp*world*zoom+vec2(0.,lift);
    ndc=2.*plane*unit/viewport;
    pixel*=world;
    float gap=min(min(segment(plane,hub.xy-vec2(.85,.05)*team,hub.xy),segment(plane,hub.xy,pair.xy)),
                  segment(plane,pair.xy,pair.zw+vec2(.55,.2)*team));
    float mask=flying?1.-smoothstep(.32*team,1.05*team,gap):0.;
    col*=1.-.86*mask;
    if(k==4)nearSide*=1.-.86*mask;
    if(k<0)col*=1.-.8*unveil*(1.-smoothstep(-4.1,-2.8,plane.y));
    pixel*=persp;
    if(k==-2) col*=smoothstep(-8.,-1.,pos.z);
  }
  if(k>=13){
    pixel=unit/115.;
    if(k<=15) {
      if(!flying){gl_Position=vec4(4.,4.,0.,1.);gl_PointSize=1.;return;}
      vec4 m=skeleton[int(point.z)];
      vec2 local=point.xy;
      if(k==15)local=vec2(.035,-.125);
      vec2 plane=m.xy+mat2(m.z,m.w,-m.w,m.z)*local;
      if(k==13){
        col*=(.78+.58*flutter+.94*flash);
        if(a>.994){glint=1.;size*=9.6;col*=.9;}
        if((point.z==2.||point.z==22.)&&point.y>2.22){size*=1.37;col*=1.24;}
      }
      if(k==14){
        if(c<.5)glint=1.;
        else glint=-1.;
      }
      if(k==15){
        float u=fract(point.x+visit*(.77+.43*b));
        if(c<.5) {
          plane.x-=u*(.5+a*1.1);
          plane.y+=-.3*u+(.06+.3*b)*sin(pi*u)+u*point.y*.3;
          col*=sq(1.-u)*(.68+.73*flutter+flash);
        }else{
          plane.x=sleighX-.9*team-u*7.2;
          plane.y=skyPath(plane.x,hw)-.56*team+.16*u*sin(7.8*u+visit*2.5)+.09*u*sin(15.*u-visit*7.+b*6.28)+point.y*(.05+.42*u);
          col*=1.35*sq(1.-u)*(.62+.5*flutter+flash)*(1.-smoothstep(8.6,9.6,visit));
        }
        if(a>.987){size*=6.;glint=1.;}
      }
      ndc=2.*plane*unit/viewport;
    }else{
      float lag=sleighX-point.x;
      if(encore>.5 && lag<0.)lag=-lag*1.22;
      if(lag<.7||visit<0.){gl_Position=vec4(4.,4.,0.,1.);gl_PointSize=1.;return;}
      float settled=smoothstep(.75,2.6,lag-(.46*a));
      vec2 plane=point.xy+vec2(0.,-3.95);
      float haze=1.-settled;
      float v=fract(visit*.38+a);
      if(k==18){
        plane.y+=v*.68-.19;
        plane.x+=.25*sin(7.*v+6.3*b);
        col*=sin(pi*v)*(.49+.57*flutter+flash);
      }else if(k==17){
        glint=1.;col*=.86+.29*flutter+flash;
      }else{
        float shine=exp(-sq((point.x-7.*sin(3.*t))/.28));
        col*=(.76+.31*flutter+.68*flash+shine*.56);
        if(d>.998){size*=8.;glint=1.;}
      }
      vec2 drop=vec2(point.x+.5*(a-.5),skyPath(point.x,hw)-.56*team+.3*(b-.5));
      float fall=settled*settled*(3.-2.*settled);
      plane=mix(drop,plane,fall)+haze*vec2(.32*sin(lag*5.+b*6.28),.22*cos(lag*6.3+tau*a));
      col*=smoothstep(.7,1.3,lag)*(.35+.65*settled);
      ndc=2.*plane*unit/viewport;
    }
  }
  float px=size*pixel;
  float radius=max(px,1.6);
  if(k!=4)col*=min(1.,sq(px/radius)*1.25);
  if(px<=.015)ndc+=vec2(10.);
  gl_Position=vec4(ndc,0.,1.);
  gl_PointSize=radius;
  light=col;
  extra=vec3(glint,nearSide,k==11?point.z:flash);
}`;
const pfrag=`#version 300 es
precision highp float;
in vec3 light;
in vec3 extra;
flat in int kind;
out vec4 result;
float sq(float v){return v*v;}
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float r2=dot(p,p);
  if(r2>=1.)discard;
  float r=sqrt(r2);
  vec3 rgb=light;
  float cover=0.;
  if(kind==14&&extra.x<0.){
    cover=1.-smoothstep(.72,.99,r);
    rgb*=cover*(.42+.52*sqrt(1.-r2));
    rgb+=vec3(1.,.89,.67)*exp(-86.*dot(p+vec2(.21,.28),p+vec2(.21,.28)));
  }else if(kind==4){
    float z=sqrt(1.-r2);
    vec3 n=vec3(p,z);
    float rim=pow(1.-z,2.);
    float gloss=dot(n,normalize(vec3(-.39,-.55,.72)));
    float spark=pow(max(0.,gloss),48.);
    float f=dot(n,normalize(vec3(-.6,-.75,.35)));
    vec3 warm=vec3(1.,.76,.39);
    rgb*=.14+.53*max(0.,f)+.34*exp(-sq((p.y-.66)/.25))+.46*rim;
    rgb+=extra.y*(vec3(1.,.97,.8)*spark*1.36+warm*(.068*exp(-sq((p.y+.47)/.084))+.38*rim));
    rgb+=warm*extra.y*pow(max(0.,dot(n,normalize(vec3(.73,.3,.58)))),90.)*.88;
    cover=(1.-smoothstep(.86,1.,r))*extra.y;
    rgb*=cover;
  } else if(kind==5||kind==6||kind==9||extra.x>.98){
    float peak=kind==9?.058:.115;
    float core=exp(-sq(r/peak));
    float halo=exp(-4.8*r)*.39+exp(-r*11.5)*.7;
    vec2 q=abs(p);
    float crossGlow=exp(-min(q.x,q.y)*83.)+exp(-abs(q.x-q.y)*54.)*.41;
    float ray=extra.x*crossGlow*sq(1.-r);
    rgb=(light*(halo+ray*1.35)+core*mix(light,vec3(min(1.,max(light.r,max(light.b,light.g))*2.38)),.57)*1.24)*(1.-smoothstep(.77,1.,r));
  } else if(kind==11&&extra.z>.91){
    rgb*=.63*exp(-2.75*r2)+.14*exp(-sq((r-.76)/.17));
  } else {
    rgb*=(exp(-3.65*r2)-.0267)*1.045;
  }
  result=vec4(rgb,cover);
}`;
