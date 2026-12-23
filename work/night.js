const blur=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 frag;
uniform sampler2D src;
void main(){
  vec2 d=1./vec2(textureSize(src,0));
  vec2 q=d*1.38;
  vec3 s=texture(src,uv).rgb*.2;
  s+=.12*(texture(src,uv+vec2(q.x,0)).rgb+texture(src,uv-vec2(q.x,0)).rgb+
           texture(src,uv+vec2(0,q.y)).rgb+texture(src,uv-vec2(0,q.y)).rgb);
  s+=.08*(texture(src,uv+q).rgb+texture(src,uv-q).rgb+
           texture(src,uv+vec2(q.x,-q.y)).rgb+texture(src,uv+vec2(-q.x,q.y)).rgb);
  frag=vec4(s,1.);
}`;
const finish=`#version 300 es
precision highp float;
uniform sampler2D src, b1, b2, b3, b4, b5;
uniform vec2 viewport;
uniform vec4 clockwork;
uniform float zoom;
uniform float visit;
uniform float encore;
in vec2 uv;
out vec4 frag;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 g=floor(p); vec2 u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(g),hash(g+vec2(1,0)),u.x),
             mix(hash(g+vec2(0,1)),hash(g+vec2(1,1)),u.x),u.y);
}
float fog(vec2 v){
  mat2 m=mat2(1.8,1.28,-1.28,1.8);
  float n=noise(v)*.55;
  v=m*v+4.3;n+=noise(v)*.26;
  v=m*v+4.3;n+=noise(v)*.135;
  v=m*v+4.3;n+=noise(v)*.055;
  return n;
}
float sq(float a){return a*a;}
void main(){
  float f=zoom*min(viewport.y/10.48,viewport.x/7.15);
  float unveil=max(encore,smoothstep(.1,1.94,visit));
  vec2 p=((uv-.5)*viewport/f-vec2(0.,(.245+.78*unveil)/zoom))/(1.-.163*unveil);
  float t=clockwork.x;
  vec2 wind=vec2(cos(t),sin(t));
  float n=fog(p*vec2(.44,.52)+wind*.21);
  float body=exp(-.045*sq(p.x)-.067*sq(p.y+1.9));
  float haze=pow(.39+.95*n,2.);
  float horizon=exp(-1.74*sq(p.y+3.36));
  vec3 sky=vec3(.008,.021,.058)+vec3(.017,.053,.083)*haze;
  sky+=body*vec3(.025,.117,.16)*haze;
  sky+=vec3(.062,.14,.23)*horizon*(.15+.81*n);
  sky+=vec3(.006,.062,.086)*exp(-.06*sq(p.x+.83*p.y+1.8))*haze;
  sky*=1.-.67*smoothstep(2.6,7.1,length(p*vec2(.88,1)));
  sky+=vec3(.22,.115,.023)*(1.-sin(clockwork.w*3.14159))*exp(-1.68*dot(p-vec2(0,3.68),p-vec2(0,3.68)));
  vec3 center=texture(src,uv).rgb;
  vec3 s1=texture(b1,uv).rgb, s2=texture(b2,uv).rgb;
  vec3 s3=texture(b3,uv).rgb, s4=texture(b4,uv).rgb, s5=texture(b5,uv).rgb;
  vec3 glow=(s1*.19+s2*.19+s3*.23+s4*.24+s5*.28);
  if(p.y< -3.49){
    float y=-p.y-3.49;
    float v=noise(vec2(p.x*3.6+wind.x*1.5,y*115.+wind.y*3.));
    vec2 water=vec2(uv.x+(v-.5)*.036, .5+(-3.64+3.16*y+.95*(v-.5))*f/viewport.y);
    vec3 rays=texture(b3,water).rgb*.65+texture(b4,water).rgb*.38;
    sky+=(1.-unveil*.87)*smoothstep(.23,.58,y)*rays*(.38+.27*v)*exp(-1.27*y);
  }
  vec3 color=sky+center*.97+glow*vec3(1.12,1.05,.95);
  color=mix(color,1.-.36*exp(-(color-.64)*2.78),step(vec3(.64),color));
  color+=(hash(gl_FragCoord.xy)-.5)*.008;
  frag=vec4(color,1.);
}`;
