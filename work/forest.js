function winterScene(mark=null) {
  const TAU = Math.PI*2, {sin,cos,exp,pow,sqrt,abs,max,min} = Math;
  let seed = 314159265;
  function random() {
    seed = (Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const R=(a,b)=>a+random()*(b-a), G=()=>random()+random()+random()-1.5;
  const mix=(a,b,q)=>a.map((v,i)=>v+(b[i]-v)*q);
  const mul=(a,q)=>a.map(v=>v*q);
  let data=new Float32Array(480000*12), used=0;
  const counts={};
  function pt(type,x,y,z,size,col,c=0,d=0) {
    if(used===data.length){const bigger=new Float32Array(used*2);bigger.set(data);data=bigger;}
    data[used++]=x;data[used++]=y;data[used++]=z;data[used++]=size;
    data[used++]=col[0];data[used++]=col[1];data[used++]=col[2];data[used++]=type;
    data[used++]=random();data[used++]=random();data[used++]=c;data[used++]=d;
    counts[type]=(counts[type]||0)+1;
  }
  // Background stars and snow, stored in normalized screen space.
  for(let i=0;i<2500;i++){
    let u=random(), frost=random()<.8;
    pt(-3,random(),random(),R(.05,.95),.95+u**5*3,
      mul(frost?[.56,.78,1]:[1,.71,.39],R(.1,.64)),random(),random());
  }
  // Snow dust on the ground and the two whorls of light under the tree.
  for(let i=0;i<26500;i++){
    let x=R(-13,13), z=R(-8,6), far=abs(x);
    const h=-3.78+.023*G()+.1*sin(x*.92+z*1.2)*sin(z*.65)+.018*far;
    let q=random(), light=.18+.82*pow(random(),3);
    pt(-2,x,h,z,1.45+q*q*2.65,mul(random()<.85?[.3,.67,1]:[1,.65,.30],light),random());
  }
  const candle=[1,.52,.115], cream=[1,.83,.45], white=[1,.95,.72];
  for(let i=0;i<14500;i++){
    let a=R(0,TAU), v=random(), b=R(0,TAU);
    let s=(random()<.2?.52:.105)*G(), r=2.87+.14*sin(3*a+b*.24)+.17*cos(2*a)+s;
    const y=-3.69+.045*cos(b)+.065*sin(2*a)+.13*G()*abs(s);
    pt(-1,r*sin(a),y,r*cos(a),1.25+2.45*v**4,
       mul(random()<.57?candle:cream,R(.18,.75)),a,b);
  }
  // Rough bark and little gold embers, visible through the dark undergrowth.
  for(let i=0;i<4500;i++){
    let h=random(), a=R(0,TAU),r=(1-h)*(.16+.06*random());
    pt(0,sin(a)*r,-3.76+h*6.8,cos(a)*r,R(1,3.8),mul([.61,.29,.09],R(.2,.75)));
  }
  const spruce=[.009,.232,.124], pine=[.015,.53,.26], jade=[.055,.89,.38],
        silver=[.69,1,.91], aqua=[.12,.74,.63],lampSpots=[], ornamentSpots=[];
  // Branch whorls, alternating side shoots, and individual sprays of needles.
  const levels=13;
  const baseY=-3.12;
  for(let k=0;k<levels;k++){
    let t=k/levels, h=1-t, Y=baseY+6.36*t, r=.15+2.69*pow(h,.96);
    let n=Math.round(8+13*h), phase=k*2.4+random();
    for(let j=0;j<n;j++){
      let theta=(j+R(-.28,.28))*TAU/n+phase, span=r*R(.87,1.035),
          drift=R(-.135,.135), lean=R(-.125,.12),
          lift=R(.76,1.23)*(.35+.65*h), tip=R(.06,.32)*(.45+h*.55),
          oy=Y+R(-.115,.115), S=sin(theta), C=cos(theta);
      const sway=R(0,TAU);
      function branch(u,side=0,dy=0) {
        let radial=span*(.07+.93*u), lateral=drift*span*u*u+.04*sin(u*8+sway)*u+side;
        let y=oy+lift*max(0,1-u)**1.65+tip*u**6+lean*u+.037*sin(10*u+sway)+dy;
        return [radial*S+lateral*C, y, radial*C-lateral*S];
      }
      const branches=Math.round(12+22*span);
      const shade=R(.63,1.25);
      for(let b=0;b<branches;b++){
        let u=.08+.92*(b+random())/branches, hand=(b%2)*2-1;
        let length=(.085+.12*span)*R(.64,1.28)*(.32+.95*(1-u**3));
        let vert=R(-.25,.75), wing=R(.34,.95)*hand;
        let tufts=7+Math.round(length*12);
        let hue=random(), tint=mix(spruce,hue>.78?aqua:jade,R(.24,.75)),
          snow=random()<.18, tipColor=mix(hue>.78?aqua:pine,silver,snow?R(.6,1):R(0,.24));
        let brightness=shade*R(.55,1.3)*(.53+.47*u);
        for(let l=0;l<tufts;l++){
          let f=(l+random())/tufts, along=f*length, u1=u+along*.68/(.35+span);
          let side=wing*along, dy=along*(vert+f*.32);
          let [x,y,z]=branch(u1,side,dy);
          const points=2+(random()<.4?1:0);
          for(let m=0;m<points;m++){
            let e=random(), sg=(m===0?-1:1)*R(.3,1), w=(.053+.045*h)*(1-.42*f)*e;
            let dx=w*(S+sg*C), dz=w*(C-sg*S), dy1=w*R(-.72,1.50);
            let col=mix(tint,tipColor,f*f*(.5+.5*e));
            let spark=random();
            if(spark>.975) col=mix(col,silver,R(.3,.86));
            pt(1,x+dx+.028*G(),y+dy1+.028*G(),z+dz+.028*G(),
              R(1.65,3.56)+(spark>.975?.95:0),mul(col,brightness*R(.36,1.15)),u,f);
          }
          if(random()<.0078 && u>.35) lampSpots.push([x,y+.028,z]);
        }
      }
      if(j%2===k%2&&k<12){
        let q=R(.76,.98);
        let [x,y,z]=branch(q);
        ornamentSpots.push([x,y,z,theta,k]);
      }
    }
  }
  for(let i=0;i<3600;i++){
    let h=random(), a=R(0,TAU),r=.3*pow(h,.92)*random();
    pt(1,r*sin(a),3.32-h*.92+.12*G(),r*cos(a),R(1.2,3.2),mul(mix(pine,silver,random()**4),R(.2,.9)),.8,random());
  }
  // Spiral filaments. Separate moving streaks and a loose veil of tiny sparks.
  for(let i=0;i<34100;i++){
    const u=random(), w=random(), b=R(0,TAU);
    const strand=Math.floor(R(0,4)), band=w<.49;
    let v=band?(strand-1.5)*.027+.006*G():G()*(w<.82?.076:.26);
    let spread=band?.009*G():G()*(w<.82?.12:.36);
    let col=mul(mix([1,.35,.026],cream,random()**1.5),band?R(.35,.79):R(.32,1.04));
    pt(2,u,v,spread,(band?R(1.64,2.81):1.3+random()**3*3.2),col,b,strand);
  }
  // Droplets of blown glass with brass clasps.
  const ruby=[1,.014,.043], crimson=[.88,.008,.038], amber=[1,.514,.085], lightGold=[1,.728,.22];
  let balls=[];
  for(const [x,y,z,a,k] of ornamentSpots){
    let dia=R(.125,.251)*(1-.031*k), string=R(.065,.195);
    let cy=y-dia*.47-string, cx=x*1.017,cz=z*1.017;
    if (balls.some(p=>Math.hypot(cx-p[0],cy-p[1],cz-p[2])<.32)) continue;
    balls.push([cx,cy,cz]);
    let color=random()<.6?(random()<.5?ruby:crimson):(random()<.4?amber:lightGold);
    for(let i=0;i<16;i++){
      pt(3,cx,cy+dia*.46+i*string/16,cz,i<5?dia*16:1.42,mul(cream,R(.6,1.1)),a);
    }
    pt(4,cx,cy,cz,dia*115,color,a,random());
  }
  for(const [x,y,z] of lampSpots){
    let q=random();
    let color=q<.12?[1,.055,.026]:q<.21?[.51,.96,1]:mix(candle,white,random());
    pt(5,x,y,z,R(2.45,5.77),mul(color,R(.78,1.35)),random(),random());
  }
  for(let i=0;i<290;i++){
    pt(6,random(),G()*.075,G()*.095,R(1.65,4.25),mix(candle,cream,random()),R(0,TAU),random()*4);
  }
  // Five-pointed cut crystal with a double border of individual stars.
  const vertex=j=>{let a=TAU*j/10, r=j%2===0?.492:.219;return [r*sin(a),r*cos(a)]};
  for(let i=0;i<7200;i++){
    let j=Math.floor(R(0,10)), u=random(), v=random(), edge=v<.54, ray=v>.938;
    let a=vertex(j),b=vertex(j+1), q=ray?random():edge?(random()<.72?1:.892):sqrt(random())*.895;
    if(ray)u=.006*G();
    let [x,y]=mul(mix(a,b,u),q);
    let col=mix([1,.39,.026],white,R(.0,.87)), shade=edge||ray?.75:j%2?.37:.13;
    pt(7,x+.006*G(),3.64+y+.006*G(),(1-q)*.18,R(1.4,2.9),mul(col,shade),q,u);
  }
  for(let i=0;i<900;i++){
    let a=R(0,TAU), d=random();
    pt(8,.085+.7*d,d*.3,a,R(1,3.25),mul(mix(candle,cream,random()),.9-.5*d),d,random());
  }
  pt(9,0,3.64,.185,215,[1,.61,.19]);
  for(let j=0;j<5;j++){
    const [x,y]=vertex(j*2);
    pt(9,x,3.64+y,.02,R(40,75),[1,.7,.38],1,j);
  }
  // Drifting fireflies and snow on several focal planes.
  for(let i=0;i<2400;i++){
    let s=random(), q=random();
    pt(10,random(),random(),R(.1,.94),1.1+2.5*s*s,mul(q<.66?[1,.66,.23]:[.33,.93,.92],R(.28,1)),random(),random());
  }
  for(let i=0;i<1000;i++){
    let s=random(), q=random();
    let col=q<.115?[1,.72,.36]:mix([.52,.77,1],[.97,1,1],random());
    pt(11,random(),random(),s,s<.91?R(1.15,3.4)+s*s*3:R(6,22),mul(col,R(.45,.98)),random(),random());
  }
  for(let i=0;i<720;i++){
    pt(12,i%240/240,Math.floor(i/240),G(),R(1.9,3.8),mix([.41,.76,1],white,random()));
  }
  solstice(pt,random,mark);
  return {data:data.subarray(0,used),counts};
}
