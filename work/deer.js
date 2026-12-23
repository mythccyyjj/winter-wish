// Santa's sleigh team built from clouds of points bound to the bones in sleighRide().
function solstice(pt,random,mark=null) {
  const R=(a,b)=>a+random()*(b-a),G=()=>random()+random()+random()-1.5;
  const {PI,cos,sin,sqrt,max,min,abs,pow}=Math;
  const amber=[1,.42,.048],gold=[1,.674,.215],sun=[1,.912,.58];
  const mul=(c,q)=>[c[0]*q,c[1]*q,c[2]*q];
  const grain=()=>random()<.4?amber:random()<.58?gold:sun;
  let width=1,density=1,shift=0;
  function dot(k,x,y,bone,weight,scale=1,ink=grain()){
    pt(k,x,y,bone,R(1.32,2.62)*scale*width,mul(typeof ink==='function'?ink():ink,weight),random(),random());
  }
  // Ribs in the silhouette of the back, haunch and brisket.
  function shape(bone,keys,amount,energy=1,ink=null){
    function knot(i,j){return keys[max(0,min(keys.length-1,i))][j];}
    amount=Math.round(amount*density);
    for(let i=0;i<amount;i++){
      let x=R(keys[0][0],keys[keys.length-1][0]),j=0;
      while(j<keys.length-2&&x>keys[j+1][0])j++;
      const u=(x-keys[j][0])/(keys[j+1][0]-keys[j][0]);
      const interp=k=>{let a=knot(j-1,k),b=knot(j,k),c=knot(j+1,k),d=knot(j+2,k);
        return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));};
      const low=interp(1),high=interp(2);
      const side=cos(2*PI*random());
      const y=(high+low)*.5+side*(high-low)*.5;
      const rim=abs(side)**12;
      dot(13,x+.009*G(),y+.014*G(),bone+shift,energy*R(.28,1.16)*(.32+.86*rim),1,ink||grain());
    }
  }
  function beam(bone,points,rate=225,power=1,ink=null){
    for(let j=1;j<points.length;j++){
      const [x0,y0,w0]=points[j-1],[x1,y1,w1]=points[j];
      let dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);
      const count=Math.ceil(L*rate*density*(1.+1.9*(w0+w1)));
      for(let i=0;i<count;i++){
        let u=random(),w=(1-u)*w0+u*w1,side=cos(2*PI*random());
        let s=w*side+.006*G();
        dot(13,x0+dx*u+s*dy/L,y0+dy*u-s*dx/L,bone+shift,
          R(.34,1.24)*power*(.52+.48*abs(side)**6),.98,ink||grain());
      }
    }
  }
  // Filled outlines for the sleigh and Santa: soft interior, brighter rim.
  function inside(poly,x,y){
    let hit=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [xi,yi]=poly[i],[xj,yj]=poly[j];
      if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)hit=!hit;
    }
    return hit;
  }
  function patch(bone,poly,amount,ink,energy=1,skip=null){
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
    const x0=min(...xs),x1=max(...xs),y0=min(...ys),y1=max(...ys);
    amount=Math.round(amount*density);
    for(let n=0,tries=0;n<amount&&tries<amount*12;tries++){
      const x=R(x0,x1),y=R(y0,y1);
      if(!inside(poly,x,y)||(skip&&skip(x,y)))continue;
      n++;
      dot(13,x+.005*G(),y+.005*G(),bone,energy*R(.22,.95),.92,ink);
    }
    beam(bone-shift,poly.concat([poly[0]]).map(([x,y])=>[x,y,.012]),300,energy*.95,ink);
  }
  function blob(bone,cx,cy,rx,ry,amount,ink,energy=1,skip=null,flat=false){
    amount=Math.round(amount*density);
    for(let n=0,tries=0;n<amount&&tries<amount*12;tries++){
      const a=2*PI*random(),edge=random()<(flat?.1:.3),r=edge?R(.88,1.):sqrt(random());
      const x=cx+rx*r*cos(a),y=cy+ry*r*sin(a);
      if(skip&&skip(x,y))continue;
      n++;
      dot(13,x+.005*G(),y+.005*G(),bone,energy*R(.26,1.02)*(flat?.85+.3*r**6:.5+.7*r**6),.92,ink);
    }
  }
  const inEllipse=(cx,cy,rx,ry)=>(x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<1;
  // A reindeer: the original stag, re-bound to a bone offset so two can fly together.
  function stag(off,glow){
    shift=off;
    shape(0,[[-.884,1.22,1.24],[-.83,1.045,1.429],[-.68,.962,1.531],[-.49,.956,1.557],
      [-.27,.982,1.522],[.08,.903,1.491],[.38,.878,1.517],[.56,.895,1.548],[.725,.975,1.552],
      [.835,1.122,1.442],[.86,1.256,1.283]],9800,glow);
    shape(1,[[.28,1.45,1.496],[.45,1.323,1.55],[.567,1.19,1.66],[.66,1.054,1.818],
      [.762,1.012,1.979],[.846,1.091,2.075],[.91,1.29,2.115],[.996,1.612,2.06],
      [1.072,1.854,1.919]],5100,.82*glow);
    shape(2,[[.824,1.99,2.067],[.907,1.88,2.161],[1.041,1.822,2.207],[1.158,1.819,2.158],
      [1.256,1.81,2.045],[1.423,1.784,1.959],[1.508,1.826,1.931],[1.514,1.876,1.888]],3200,.85*glow);
    shape(3,[[-1.167,1.483,1.49],[-1.09,1.443,1.52],[-.976,1.378,1.538],[-.865,1.286,1.48],
      [-.795,1.317,1.411]],580,1.06*glow);
    beam(2,[[.982,2.047,.027],[.833,2.138,.075],[.671,2.219,.034],[.612,2.26,.001]],610,.93*glow);
    beam(2,[[1.041,2.113,.025],[1.118,2.265,.054],[1.144,2.371,.002]],465,.86*glow);
    beam(2,[[1.022,1.842,.004],[1.144,1.85,.006],[1.37,1.826,.003],[1.487,1.866,.003]],235,.95*glow);
    function antler(path,far=false){
      beam(2,path,far?312:440,(far?.73:1.18)*glow,far?amber:null);
    }
    antler([[1.055,2.153,.036],[1.003,2.335,.032],[.865,2.521,.026],[.753,2.72,.018],[.744,2.888,.012],[.795,3.04,.001]],true);
    antler([[.945,2.394,.021],[1.131,2.502,.012],[1.217,2.663,.001]],true);
    antler([[.865,2.525,.019],[.957,2.69,.011],[.96,2.843,.001]],true);
    antler([[.768,2.696,.017],[.665,2.808,.01],[.62,2.955,.001]],true);
    antler([[.995,2.112,.042],[.869,2.329,.035],[.706,2.422,.035],[.439,2.491,.031],
      [.222,2.612,.026],[.118,2.776,.019],[.119,2.945,.009],[.16,3.018,.001]]);
    antler([[.887,2.3,.025],[.906,2.451,.02],[.848,2.602,.001]]);
    antler([[.674,2.431,.024],[.56,2.58,.021],[.514,2.762,.013],[.548,2.904,.001]]);
    antler([[.417,2.499,.022],[.337,2.642,.015],[.344,2.82,.001]]);
    antler([[.226,2.61,.02],[.046,2.65,.014],[-.07,2.747,.009],[-.123,2.87,.001]]);
    antler([[.115,2.767,.013],[.012,2.887,.008],[-.007,2.977,.001]]);
    for(let i=0;i<4;i++){
      const near=i%2===0,front=i>=2,first=4+4*i;
      const lengths=front?[.355,.415,.43,.14]:[.46,.46,.40,.145];
      const widths=front?[.155,.079,.044,.026]:[.209,.104,.043,.027];
      for(let j=0;j<4;j++){
        const r=widths[j],len=lengths[j];
        let path=j!==3?[[0,.038,r*.78],[.005,-.024,r],[-.012,-len*.53,r*(j===2?.64:.86)],
           [0,-len*.94,widths[j+1]],[0,-len-.02,widths[j+1]*.87]]:
           [[0,.023,r],[.007,-.058,.035],[.015,-.106,.052],[.032,-.14,.036]];
        beam(first+j,path,j===0?1330:j===1?999:735,(near?1.:.55)*glow,near?null:amber);
      }
    }
    // Burgundy harness with a breast strap, a gold bell, the eye and a glowing nose.
    beam(1,[[.689,1.826,.033],[.792,1.727,.035],[.921,1.675,.035],[1.009,1.655,.024]],1280,1.02,[1,.009,.01]);
    beam(0,[[.36,1.5,.03],[.52,1.33,.034],[.66,1.18,.03],[.78,1.06,.02]],900,.9,[1,.02,.015]);
    beam(0,[[-.55,1.52,.026],[-.2,1.55,.03],[.36,1.5,.03]],700,.8,[1,.02,.015]);
    pt(14,1.17,2.03,2+off,10.2,[.058,.014,.004],1);
    pt(14,1.485,1.915,2+off,off?18:13,off?[.72,.012,.018]:[.16,.06,.03],1);
    pt(14,1.011,1.589,1+off,16,[.98,.44,.03],1);
    pt(14,.79,1.07,off,13,[1,.62,.12],1);
    if(off)pt(14,1.504,1.93,2+off,49,[1,.035,.022],0);
    for(const [x,y,b] of [[.172,3.018,2],[.55,2.90,2],[1.217,2.66,2],[-.123,2.87,2],[.225,2.614,2],[.667,2.45,2],[.96,2.835,2],[1.006,1.622,1],[.79,1.07,0],[-.81,1.36,0]])
      pt(14,x,y,b+off,33,sun,0);
    shift=0;
  }
  width=.86;density=.5;
  stag(0,.92);
  stag(20,1.);
  // The sleigh (bone 40), Santa's waving arm (bone 41).
  const S=40,ruby=()=>random()<.7?[1,.035,.045]:[1,.16,.07],wine=()=>random()<.6?[.72,.018,.03]:[1,.07,.05];
  const fur=()=>random()<.7?[1,.93,.8]:[.86,.95,1],skin=()=>[1,.56+.06*random(),.38],sack=()=>random()<.6?[.92,.44,.13]:[1,.62,.22];
  density=.72;width=.84;
  const runner=[[-1.42,.3,.012],[-1.38,.14,.03],[-1.2,.04,.04],[-.4,.02,.042],[.5,.02,.042],[.95,.06,.04],[1.25,.22,.038],
    [1.42,.48,.034],[1.44,.74,.03],[1.33,.9,.026],[1.18,.88,.022],[1.13,.76,.018],[1.2,.68,.01]];
  beam(S,runner,560,1.25);
  for(const x of [-.85,-.1,.6])beam(S,[[x,.03,.032],[x+.04,.24,.022],[x+(x>.5?.1:0),.47,.032]],520,1.1);
  const tub=[[-1.12,.5],[-.6,.42],[.2,.42],[.72,.5],[.98,.72],[1.06,1.0],[.85,.98],[.5,.93],[.0,.95],[-.5,1.02],
    [-.85,1.25],[-1.02,1.6],[-1.16,1.72],[-1.24,1.4],[-1.22,.9]];
  patch(S,tub,7800,wine,1.);
  beam(S,[[1.06,1.0,.03],[.85,.98,.032],[.5,.93,.034],[0,.95,.034],[-.5,1.02,.034],[-.85,1.25,.032],[-1.02,1.6,.03],[-1.16,1.72,.026],
    [-1.3,1.84,.022],[-1.44,1.8,.018],[-1.46,1.66,.014],[-1.36,1.6,.01],[-1.3,1.67,.006]],520,1.2);
  beam(S,[[1.06,1.0,.02],[1.18,1.1,.018],[1.16,1.22,.014],[1.05,1.22,.01],[1.0,1.13,.006]],520,1.15);
  beam(S,[[-1.12,.5,.03],[-.6,.42,.034],[.2,.42,.034],[.72,.5,.03],[.98,.72,.026],[1.06,1.0,.02]],520,1.05);
  // Gold filigree scrolls on the sleigh panel.
  function spiral(cx,cy,r0,turns,dir,lead){
    const path=lead.slice();
    for(let i=0;i<=40;i++){
      const q=i/40,a=dir*(q*turns*2*PI)+PI*.9,r=r0*(1-q*.88);
      path.push([cx+r*cos(a),cy+r*sin(a),.018*(1-q)+.004]);
    }
    beam(S,path,480,1.05);
  }
  spiral(-.2,.7,.2,1.5,-1,[[-1.0,.88,.012],[-.75,.64,.016],[-.45,.62,.018]]);
  spiral(.56,.72,.12,1.3,1,[[.2,.56,.01],[.42,.6,.014]]);
  // Santa: coat, fur trim, beard, hat with pompom, a hand on the reins and one waving.
  const beard=inEllipse(-.17,1.86,.2,.25),face=inEllipse(-.2,2.1,.13,.14);
  const torso=inEllipse(-.3,1.45,.34,.45),hat=[[-.36,2.21],[.01,2.21],[-.06,2.43],[-.25,2.6],[-.5,2.58],[-.66,2.42]];
  blob(S,-.3,1.45,.34,.45,3600,ruby,1.05,(x,y)=>beard(x,y)||y<.98);
  beam(S,[[-.02,1.02,.035],[-.04,1.4,.04],[-.08,1.72,.035]],420,1.05,fur);
  blob(S,-.17,1.84,.2,.26,2600,fur,1.,face,true);
  blob(S,-.13,1.66,.09,.09,300,fur,.95,null,true);
  beam(S,[[-.34,1.99,.018],[-.2,1.965,.032],[-.05,1.995,.018]],520,1.05,fur);
  blob(S,-.2,2.1,.13,.14,1300,skin,1.25,null,true);
  patch(S+0,hat,1500,ruby,1.05);
  beam(S,[[-.4,2.2,.045],[-.18,2.225,.055],[.04,2.2,.045]],420,1.1,fur);
  blob(S,-.7,2.37,.075,.075,320,fur,1.1);
  beam(S,[[-.12,1.68,.075],[.12,1.43,.066],[.33,1.5,.058]],600,1.,ruby);
  beam(S,[[.31,1.49,.07],[.37,1.52,.07]],520,1.05,fur);
  blob(S,.43,1.53,.07,.07,260,fur,1.);
  beam(S+1,[[0,0,.075],[.08,.3,.065],[.14,.5,.058]],600,1.,ruby);
  beam(S+1,[[.13,.49,.07],[.16,.56,.07]],520,1.05,fur);
  blob(S+1,.19,.66,.075,.085,280,fur,1.);
  pt(14,-.13,2.13,S,5.2,[.04,.02,.02],1);
  pt(14,-.05,2.06,S,8.5,[1,.32,.26],1);
  pt(14,-.7,2.37,S,26,sun,0);
  pt(14,.19,.66,S+1,22,sun,0);
  // The sack of presents behind him.
  const hidden=(x,y)=>torso(x,y)||beard(x,y)||face(x,y)||inside(hat,x,y);
  blob(S,-.82,1.92,.36,.42,2900,sack,.85,hidden,true);
  beam(S,[[-.98,2.3,.03],[-.82,2.35,.032],[-.66,2.3,.03]],520,1.1);
  for(const [cx,cy,w,h,ink] of [[-.97,2.5,.2,.18,ruby],[-.72,2.54,.16,.2,()=>[.1,.85,.4]],[-1.12,2.36,.16,.14,()=>[1,.68,.2]]]){
    patch(S,[[cx-w/2,cy-h/2],[cx+w/2,cy-h/2],[cx+w/2,cy+h/2],[cx-w/2,cy+h/2]],w*h*16000,ink,.95,hidden);
    beam(S,[[cx,cy-h/2,.012],[cx,cy+h/2,.012]],520,1.05);
    beam(S,[[cx-w/2,cy,.012],[cx+w/2,cy,.012]],520,1.05);
  }
  // Reins: bones 42-45 stretch unit segments between sleigh, Santa and both reindeer.
  for(let r=42;r<46;r++){
    const red=r>43,count=red?900:700;
    for(let i=0;i<count;i++){
      const u=random();
      pt(13,u,-.05*sin(PI*u)+.0035*G(),r,R(1.1,2.1)*width,mul(red?[1,.03,.03]:grain(),R(.45,1.05)),random(),random());
    }
  }
  for(const [u,r] of [[.45,42],[.5,43],[.3,44]])pt(14,u,-.05*sin(PI*u),r,24,sun,0);
  width=1;density=1;
  // Gold dust thrown by each hoof, and the flowing wake behind the sleigh.
  for(let i=0;i<9000;i++){
    let j=i%4, u=random(), spread=G(), wake=i>=4600;
    pt(15,u,spread,7+4*j+(i%8<4?0:20),R(1.15,3.4),mul(grain(),R(.48,1.14)),wake?1:0,random());
  }
  // Ink is just a small run-length map of the five handwritten characters.
  const ink=mark?'':atob(goldInk);
  const rail=mark?Math.max(1.,mark.halfWidth+.27):2.64;
  if(mark){
    const {coords,weight}=mark;
    for(let i=0;i<coords.length;i+=2){
      pt(16,coords[i]+.0035*G(),coords[i+1]+.0035*G(),0,
        R(1.27,2.)*weight,mul(grain(),R(.52,1.04)),random(),random());
    }
  }
  for(let i=0;i<ink.length;i+=4){
    const glyph=ink.charCodeAt(i),y=ink.charCodeAt(i+1),l=ink.charCodeAt(i+2),r=ink.charCodeAt(i+3);
    for(let j=l;j<r;j+=1.06){
      if(random()>.78)continue;
      const x=(glyph-2)*1.01+(j-120)*.00483;
      const vy=(123-y)*.00483;
      const weight=R(.52,1.04);
      pt(16,x+.003*G(),vy+.003*G(),glyph,R(1.27,2.00),mul(grain(),weight),random(),random());
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<450;i++){
      let u=random(),x=side*(rail+Math.min(.91,3.34-rail)*u);
      pt(16,x,.024+.01*G(),2+2*side,R(1.39,2.45),mul(gold,.69*(1-u)),random(),random());
    }
    pt(17,side*(rail-.014),.024,0,52,gold,0,random());
  }
  for(let i=0;i<1600;i++){
    let x=R(-3.,3.);
    pt(18,x,.68*G(),0,1.06+random()**3*2.6,mul(grain(),R(.2,.7)),random(),random());
  }
}
