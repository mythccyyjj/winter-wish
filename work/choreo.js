// One gallop, evaluated continuously from joint angles. Distances are in scene units.
function hoofbeat(phase) {
  const {sin,cos,PI}=Math, tau=PI*2, bone=new Float32Array(20*4);
  const rad=PI/180;
  function cubic(q,keys) {
    const n=keys.length;
    let at=(q-Math.floor(q))*n,k=Math.floor(at),u=at-k;
    const a=keys[(k+n-1)%n],b=keys[k],c=keys[(k+1)%n],d=keys[(k+2)%n];
    return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*b-3*c+d-a)));
  }
  function set(index,x,y,angle,ox=0,oy=0) {
    const c=cos(angle),s=sin(angle);
    bone.set([x-ox*c+oy*s,y-ox*s-oy*c,c,s],index*4);
  }
  function at(index,x,y){
    const i=index*4;
    return [bone[i]+x*bone[i+2]-y*bone[i+3],bone[i+1]+x*bone[i+3]+y*bone[i+2]];
  }
  const height=cubic(phase,[1.16,1.31,1.57,1.63,1.44,1.19,1.09,1.145]);
  const pitch=rad*cubic(phase,[7,12,9,2,-6,-9,-5,0]);
  set(0,0,height,pitch,0,1.21);
  const neck=pitch*.46+.053*sin(tau*phase+.64);
  set(1,...at(0,.575,1.365),neck,.575,1.365);
  set(2,...at(1,.985,2.015),neck*.72+.085*sin(phase*tau-1.4),.985,2.015);
  set(3,...at(0,-.795,1.35),pitch+.24*sin(phase*tau-1.9),-.795,1.35);
  // Hind feet push off, fold at the hock and swing forward under the belly.
  const back=[[22,4,-13,-1,39,65,69,53],[-34,-40,-45,-58,-57,-26,-9,-20],
              [6,-27,-56,-75,-59,-3,30,28],[27,-28,-66,-87,-87,-43,12,28]];
  const fore=[[-22,-4,13,18,7,-9,-24,-39],[25,55,59,50,32,13,-9,-21],
              [-82,-64,-4,45,34,11,-16,-60],[-95,-103,-53,40,38,27,0,-64]];
  for(let i=0;i<4;i++){
    const front=i>=2,other=i%2,q=phase+(other?.066:-.066);
    const angles=(front?fore:back).map(keys=>cubic(q,keys)*rad);
    const sizes=front?[.355,.415,.43,.14]:[.46,.46,.4,.145];
    let [x,y]=front?at(0,.576,1.22):at(0,-.57,1.21);
    const start=4+i*4;
    for(let j=0;j<4;j++){
      let a=angles[j];
      set(start+j,x,y,a);
      x+=sizes[j]*sin(a);y-=sizes[j]*cos(a);
    }
    if(y<.015){
      const offset=(.015-y);
      for(let j=1;j<4;j++)bone[(start+j)*4+1]+=offset*j/3;
    }
  }
  return bone;
}
function deerStride(seconds){
  return seconds*.813+.075*Math.sin(seconds*1.3);
}
// Santa's team: two reindeer in a flying gallop pulling the sleigh along a rising arc.
const TEAM={scale:.6,sleigh:.68,gapA:1.95,gapS:4.42,length:5.4,duration:8.,pivot:1.3,seat:1.};
function skyPath(x,hw){
  const n=x/Math.max(hw,8.);
  return -1.575+1.75*n-.34*Math.cos(Math.PI*n);
}
function skySlope(x,hw){
  const span=Math.max(hw,8.),n=x/span;
  return (1.75+.34*Math.PI*Math.sin(Math.PI*n))/span;
}
// One leap of a reindeer in the air: legs reach forward and kick back, then gather under the belly.
function wingbeat(phase){
  const {sin,cos,PI}=Math,tau=PI*2,rad=PI/180,bone=new Float32Array(80);
  function set(i,x,y,a,ox=0,oy=0){const c=cos(a),s=sin(a);bone.set([x-ox*c+oy*s,y-ox*s-oy*c,c,s],i*4);}
  function at(i,x,y){const j=i*4;return [bone[j]+x*bone[j+2]-y*bone[j+3],bone[j+1]+x*bone[j+3]+y*bone[j+2]];}
  const swing=sin(tau*phase);
  const pitch=rad*(4.*swing+1.5);
  set(0,0,1.21+.06*sin(tau*phase+1.1),pitch,0,1.21);
  set(1,...at(0,.575,1.365),pitch+.07+.06*sin(tau*phase+.6),.575,1.365);
  set(2,...at(1,.985,2.015),pitch*.6-.03+.07*sin(tau*phase-1.2),.985,2.015);
  set(3,...at(0,-.795,1.35),pitch+.34+.22*sin(tau*phase-1.9),-.795,1.35);
  const fore=[[52,38],[84,100],[92,-12],[104,-48]], back=[[-34,40],[-76,-34],[-102,6],[-114,28]];
  for(let i=0;i<4;i++){
    const front=i>=2,q=phase+(i%2?.07:-.07);
    let w=.5-.5*cos(tau*q);w=w*w*(3-2*w);w*=w*.82;
    const sizes=front?[.355,.415,.43,.14]:[.46,.46,.4,.145];
    let [x,y]=front?at(0,.576,1.22):at(0,-.57,1.21);
    const keys=front?fore:back;
    for(let j=0;j<4;j++){
      const a=(keys[j][0]+(keys[j][1]-keys[j][0])*w)*rad+pitch;
      set(4+i*4+j,x,y,a);
      x+=sizes[j]*sin(a);y-=sizes[j]*cos(a);
    }
  }
  return bone;
}
// Bones 0-19 rear reindeer, 20-39 lead reindeer, 40 sleigh, 41 Santa's waving arm, 42-45 reins.
// Slot 46 holds (sleigh centre, lead x, sleigh x); slot 47 the two reindeer centres.
function sleighRide(visit,hw){
  const {sin,cos,atan,min,max}=Math, out=new Float32Array(48*4), m=min(1.45,max(.82,hw/4.2)), S=TEAM.scale*m;
  const pack=min(1,max(0,(hw-3.4)/1.6)), gapA=TEAM.gapA*(.88+.12*pack), gapS=TEAM.gapS*(.84+.16*pack);
  const len=gapS+1.05;
  const lead=-hw-1.05*m+(2*hw+(2.1+len)*m)*visit/TEAM.duration;
  function place(src,base,count,x,y,ang,scale,py){
    const c=cos(ang)*scale,s=sin(ang)*scale;
    for(let i=0;i<count;i++){
      const j=i*4,u=src[j],v=src[j+1]-py,bc=src[j+2],bs=src[j+3];
      out.set([x+c*u-s*v,y+s*u+c*v,c*bc-s*bs,s*bc+c*bs],(base+i)*4);
    }
  }
  const centre=[];
  for(const [base,gap,offset] of [[0,gapA*m,0],[20,0,.43]]){
    const x=lead-gap,y=skyPath(x,hw)+.05*m*sin(visit*2.7+offset*5.);
    place(wingbeat(visit*.74+offset),base,20,x,y,atan(skySlope(x,hw)),S,TEAM.pivot);
    centre.push(x,y+.25*m);
  }
  const xs=lead-gapS*m, ys=skyPath(xs,hw)+.06*m*sin(visit*2.7+2.2);
  const tilt=atan(skySlope(xs,hw))+.035*sin(visit*2.3);
  const wave=-.42+.36*sin(visit*6.8);
  place(new Float32Array([0,0,1,0,-.05,1.76,cos(wave),sin(wave)]),40,2,xs,ys,tilt,TEAM.sleigh*m,TEAM.seat);
  function at(i,x,y){const j=i*4;return [out[j]+x*out[j+2]-y*out[j+3],out[j+1]+x*out[j+3]+y*out[j+2]];}
  function rein(i,a,b){out.set([a[0],a[1],b[0]-a[0],b[1]-a[1]],i*4);}
  const hand=at(40,.43,1.53);
  rein(42,at(40,1.12,.96),at(0,.6,1.18));
  rein(43,at(0,.6,1.18),at(20,.6,1.18));
  rein(44,hand,at(1,.8,1.76));
  rein(45,hand,at(21,.8,1.76));
  out.set([xs,ys+.35*m,m,xs],46*4);
  out.set(centre,47*4);
  return out;
}
