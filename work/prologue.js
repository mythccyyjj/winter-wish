function winterSky(canvas) {
  const seal=canvas.closest('#winter-wish').querySelector('.seal');
  const ctx=canvas.getContext('2d',{alpha:false}), calm=matchMedia('(prefers-reduced-motion: reduce)');
  const PI=Math.PI, TAU=2*PI, {sin,cos,min,max,abs,exp,sqrt}=Math;
  const clamp=x=>max(0,min(1,x));
  let seed=1756;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  function bell(){return random()+random()+random()+random()-2;}
  function layer(w,h=w){
    const c=document.createElement('canvas'); c.width=Math.ceil(w); c.height=Math.ceil(h);
    return c;
  }
  function halo(colors,spikes=false){
    const r=spikes?128:48, c=layer(r*2), g=c.getContext('2d');
    g.translate(r,r);
    const grad=g.createRadialGradient(0,0,0,0,0,r);
    for(const [stop,color] of colors)grad.addColorStop(stop,color);
    g.fillStyle=grad; g.fillRect(-r,-r,2*r,2*r);
    if(spikes){
      for(let i=0;i<8;i++){
        const len=i%2?49:126;
        const p=g.createLinearGradient(0,0,len,0);
        p.addColorStop(0,'#fffffa');p.addColorStop(.28,'#ffe6a7c9');p.addColorStop(1,'#ffbf5700');
        g.fillStyle=p;g.beginPath();g.moveTo(0,-6);g.quadraticCurveTo(6,-1.1,len,0);
        g.quadraticCurveTo(6,1.1,0,6);g.fill();g.rotate(PI/4);
      }
    }
    return c;
  }
  const gold=halo([[0,'#ffffdf'],[.12,'#ffd083ed'],[.29,'#ffad475f'],[.55,'#ff993e18'],[1,'#ff932000']]);
  const flare=halo([[0,'#fffff9'],[.044,'#fff2c5'],[.12,'#ffc466a6'],[.32,'#ff963233'],[1,'#ff9b3000']],true);
  const snow=halo([[0,'#fff'],[.12,'#def3ffed'],[.27,'#9bd2ff52'],[.52,'#78baff14'],[1,'#7cb2ef00']]);
  const haze=halo([[0,'#dfebffb0'],[.36,'#bddcff85'],[.61,'#aaecff32'],[1,'#578ec000']]);
  const glow=halo([[0,'#ffcc69ed'],[.13,'#ffb94b94'],[.4,'#ff901c39'],[.7,'#ff941614'],[1,'#ff961000']]);
  function stamp(c,img,x,y,r,a){
    c.globalAlpha=clamp(a);c.drawImage(img,x-r,y-r,r*2,r*2);
  }
  let w=0,h=0,dpr=1,base,star,cx,cy,radius,stars=[],flakes=[],dust=[],motifs=[];
  let frame=0,last=0,start=0,dead=false;
  const grid=Float32Array.from({length:16384},random);
  function noise(x,y){
    const ix=Math.floor(x),iy=Math.floor(y);
    let a=x-ix,b=y-iy;
    a*=a*(3-2*a); b*=b*(3-2*b);
    const i=(ix+128*iy)&16383;
    return ((1-a)*grid[i]+a*grid[(i+1)&16383])*(1-b)+
      ((1-a)*grid[(i+128)&16383]+a*grid[(i+129)&16383])*b;
  }
  function space(g){
    const f=min(1,480/max(w,h)), small=layer(max(1,w*f),max(1,h*f));
    const s=small.getContext('2d'), field=s.createImageData(small.width,small.height);
    let k=0;
    for(let j=0;j<small.height;j++)for(let i=0;i<small.width;i++){
      const u=i/small.width,v=j/small.height,x=(u-.5)*w/max(.72*h,.52*w);
      let a=x*4.1+8,b=v*5+x*1.4+16,n=0;
      for(let q=0;q<6;q++){
        n+=noise(a,b)*(.52*2**(-q));
        const z=a*1.79+b*1.12; b=b*1.79-a*1.12; a=z;
      }
      const edge=(abs(u-.5)*2)**1.35;
      const ribbon=exp(-((v-.71+.22*x+.14*sin(x*4.3+1))**2)*18);
      const veil=(.1+edge*.53+.62*ribbon+.27*(1-v))*(.18+n*n*2.85);
      const horizon=exp(-((v-.95)**2)*19);
      field.data[k++]=2+veil*3.8+horizon*1.2;
      field.data[k++]=6+veil*19+horizon*5;
      field.data[k++]=15+veil*32+horizon*5;
      field.data[k++]=255;
    }
    s.putImageData(field,0,0);
    g.drawImage(small,0,0,w,h);
  }
  function outside(x,y){
    const a=abs(x-w*.5)/min(265,w*.49),b=(y-h*.54)/min(h*.36,310);
    return .09+.91*clamp((a*a+b*b-.39)*.98);
  }
  function wave(side,t,v){
    const narrow=clamp((1.2-w/h)*1.2);
    const x=t*w*(.61-.085*narrow);
    const slope=side? .245:.205;
    const curve=1.022-(1-t)**1.75*(slope-.064*narrow+.066*sin(6.65*t+side*1.6-.48));
    const fold=(.071-.027*narrow)*(1-.62*t)*sin(t*7.32+side*.7+.83);
    return [side?w-x:x,h*(curve+fold*v)];
  }
  function backdrop(){
    base=layer(canvas.width,canvas.height);
    const g=base.getContext('2d');g.scale(dpr,dpr);
    space(g);g.globalCompositeOperation='lighter';
    const area=w*h, n=min(4600,area/377+330);
    stars=[];flakes=[];dust=[];
    for(let i=0;i<n;i++){
      const x=random()*w,y=random()*h,a=(.19+random()*.66)*outside(x,y);
      const r=.38+1.29*random()**3;
      if(random()<.088)stars.push([x,y,r*2.04,a,TAU*random(),random()<.21]);
      else stamp(g,random()<.19?gold:snow,x,y,r,a);
    }
    const count=min(440,area/4050+77);
    for(let i=0;i<count;i++){
      const depth=random()**3;
      flakes.push([random()*w,random()*(h+60),depth,TAU*random(),.26+random()*.63]);
    }
    for(let side=0;side<2;side++){
      const total=min(8700,1650+w*3.4);
      for(let i=0;i<total;i++){
        const t=random(),v=sin(random()*TAU)*(.15+.81*random());
        const [x,y]=wave(side,t,v);
        const dy=bell()*(i%6?1.8:11)*(.26+1-t);
        const a=(1-t)**.59*(.13+.66*random());
        stamp(g,random()<.075?snow:gold,x,y+dy,.72+random()**3*2.85,a);
        if(i%11===0)stamp(g,glow,x,y+dy,8+23*random(),a*.083);
      }
      for(let j=0;j<5;j++){
        const v=[-.88,-.51,-.26,.41,.84][j];
        g.beginPath();
        for(let i=0;i<=100;i++){
          const [x,y]=wave(side,i*.01,v);
          if(!i)g.moveTo(x,y);else g.lineTo(x,y);
        }
        g.strokeStyle='#ffbb64';g.lineWidth=.54;g.globalAlpha=.18+(j%2)*.15;g.stroke();
        for(let i=0;i<min(950,w*.66+172);i++){
          const t=random(),[x,y]=wave(side,t,v);
          stamp(g,gold,x,y+bell()*.93,1.28+random()*1.53,(1-t)*.53);
        }
      }
      for(let j=0;j<170;j++){
        const t=random()*.87,[x,y]=wave(side,t,bell());
        const z=random();
        stamp(g,z>.85?glow:gold,x,y+bell()*h*.095,1+18*z**4,(1-t)*(.09+random()*.29));
      }
      for(let i=0;i<86;i++)dust.push([side,random(),bell()*.46,random()*TAU,random()]);
    }
  }
  function makeStar(){
    const r=radius;
    star=layer(6*r*dpr);
    const g=star.getContext('2d');
    g.translate(star.width/2,star.height/2);g.scale(dpr,dpr);g.globalCompositeOperation='lighter';
    stamp(g,glow,0,0,2.94*r,.5);
    const tips=Array.from({length:10},(_,i)=>{
      const k=(i%2?.406:1)*r;
      return [k*sin(i*PI/5),-k*cos(i*PI/5)];
    });
    motifs=[];
    for(let k=0;k<10;k++){
      const [x,y]=tips[k],[u,v]=tips[(k+1)%10];
      g.fillStyle='#ffc362';g.globalAlpha=k%2?.062:.18;
      g.beginPath();g.moveTo(0,0);g.lineTo(x,y);g.lineTo(u,v);g.closePath();g.fill();
      const size=clamp(r/45)*.62+.48;
      for(let i=0;i<max(160,r*5);i++){
        const f=random(),d=i%3?sqrt(random()):1;
        const X=(x+(u-x)*f)*d+bell()*.48,Y=(y+(v-y)*f)*d+bell()*.48;
        const a=i%3?(k%2?.25:.51):.95;
        stamp(g,gold,X,Y,(1.04+random()**2*1.62)*size,a*(.42+random()*.58));
        if(i%7===0)stamp(g,glow,X,Y,size*6.2,a*.27);
        if(i%19===0)motifs.push([X,Y,random()*TAU,size]);
      }
      g.strokeStyle='#fff1be';g.globalAlpha=.76;g.lineWidth=.84;
      g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
      if(!(k%2)){
        g.globalAlpha=.56;g.lineWidth=.65;g.beginPath();g.moveTo(x,y);g.lineTo(0,0);g.stroke();
      }
    }
    for(let i=0;i<660;i++){
      const d=r*(.48+random()**2*1.56),a=TAU*random();
      stamp(g,gold,d*cos(a),d*sin(a),.8+random()**3*1.7,random()*.45*(1.12-d/(2.1*r)));
    }
  }
  function draw(t){
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    ctx.drawImage(base,0,0,canvas.width/dpr,canvas.height/dpr);
    ctx.globalCompositeOperation='lighter';
    for(const [x,y,r,a,p,warm] of stars){
      const tw=.55+.44*cos(p+t*(.64+r*.17));
      stamp(ctx,warm?gold:snow,x,y,r,a*tw);
      if(warm&&r>2.3)stamp(ctx,flare,x,y,r*3.4,a*tw**7);
    }
    for(const [side,s,v,p,z] of dust){
      const t0=(s+t*(.024+.02*z))%1,[x,y]=wave(side,t0,v);
      const a=sin(t0*PI)**.36*(.52+.46*cos(p+2*t));
      stamp(ctx,gold,x,y+sin(p+t)*2,1.7+z*2.8,a);
      if(z>.86)stamp(ctx,flare,x,y+sin(p+t)*2,14,a**4);
    }
    for(const [x0,y0,z,p,a] of flakes){
      const x=x0+(6+z*13)*sin(p+.6*t)+8*sin(.24*t);
      const y=(y0+t*(6+27*z))%(h+60)-30;
      stamp(ctx,z>.86?haze:snow,x,y,1.2+3.2*z+(z>.86?10*(z-.86)*5:0),
        a*outside(x,y)*(.72+.27*sin(t*1.36+p))*(z>.86?.36:1));
    }
    if(radius<1)return;
    const r=radius;
    ctx.save();ctx.translate(cx,cy+min(r*.045,2.25)*sin(1.36*t));
    ctx.globalAlpha=.96;ctx.drawImage(star,-3*r,-3*r,6*r,6*r);
    for(const [x,y,p,s] of motifs){
      const a=(.5+.5*sin(t*2.8+p))**5;
      stamp(ctx,gold,x,y,s*3.6,a*.93);
    }
    for(let i=0;i<5;i++){
      const x=r*sin(i*TAU/5),y=-r*cos(i*TAU/5);
      const a=.5+.5*sin(2*t+i*2.41);
      stamp(ctx,flare,x,y,r*(.48+.21*a),.63+.36*a);
    }
    for(let i=0;i<36;i++){
      const f=(i*.61+t*.052)%1,a=i*2.4+t*.18,d=r*(1.04+f*1.28);
      stamp(ctx,gold,d*cos(a),d*sin(a),1.4+(i%4)*.6,sin(f*PI)**2*.74);
    }
    stamp(ctx,glow,0,0,r*.78,.6+.11*cos(t*2));
    stamp(ctx,flare,0,0,r*(1.04+.14*cos(t*2)),.99);
    ctx.restore();
  }
  function update(now){
    frame=0;
    if(dead||document.hidden||!base||calm.matches)return;
    if(!last||now-last>=32){last=now;draw((now-start)*.001);}
    frame=requestAnimationFrame(update);
  }
  function resize(){
    cancelAnimationFrame(frame);frame=0;
    if(dead||document.hidden)return;
    const b=canvas.getBoundingClientRect(),s=seal.getBoundingClientRect();
    if(b.width<1||b.height<1)return;
    const ratio=min(2.5,max(1.25,devicePixelRatio),sqrt(3100000/(b.width*b.height)));
    const changed=!base||b.width!==w||b.height!==h||ratio!==dpr;
    if(changed){
      w=b.width;h=b.height;dpr=ratio;
      canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      seed=62026;backdrop();
    }
    cx=s.left+s.width/2-b.left;cy=s.top+s.height/2-b.top;
    const r=min(s.width,s.height)*.5;
    if(changed||r!==radius){radius=r;seed=255;makeStar();}
    if(!start)start=performance.now();
    draw(calm.matches?0:(performance.now()-start)*.001);
    if(!calm.matches)frame=requestAnimationFrame(update);
  }
  const ro=new ResizeObserver(resize);
  ro.observe(canvas);ro.observe(seal);ro.observe(seal.parentElement);
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',resize);
  calm.addEventListener('change',resize);
  resize();
  return ()=>{
    dead=true;cancelAnimationFrame(frame);ro.disconnect();
    document.removeEventListener('visibilitychange',resize);
    window.removeEventListener('resize',resize);
    calm.removeEventListener('change',resize);
    base=star=null;stars=flakes=dust=motifs=[];
    canvas.width=0;canvas.height=0;
  };
}
