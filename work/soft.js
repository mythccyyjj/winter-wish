// A smaller point cloud, projected with the CPU if hardware rendering is unavailable.
function canvasShow(canvas,data){
  const ctx=canvas.getContext('2d',{alpha:false});
  const surface=document.createElement('canvas'), paint=surface.getContext('2d',{alpha:false});
  const {sin,cos,sqrt,max,min,pow,PI}=Math, tau=PI*2, rgb=[];
  let size, w,h,f,pixels,sky;
  for(let i=0;i<data.length;i+=12){
    let k=data[i+7];
    const stride=k===13?2:k===16?3:k===1?7:k===0?23:k===2||k===7||k===-2?3:k===-1?2:1;
    if(i/12%stride||k===12||k===3)continue;
    let a=data[i+8],b=data[i+9],ang=a*tau+.11*sin(a*tau*2),dist=sqrt(1-(b*2-1)**2);
    rgb.push({x:data[i],y:data[i+1],z:data[i+2],size:data[i+3],k,r:data[i+4],g:data[i+5],b:data[i+6],
      a,beta:b,c:data[i+10],d:data[i+11],hx:3*sin(ang)**3*dist+.072*(b-.5),
      hy:3*((13*cos(ang)-5*cos(2*ang)-2*cos(3*ang)-cos(4*ang))/16+.14)*dist+.18,hz:2*b-1});
  }
  function resize(W,H){
    w=surface.width=W; h=surface.height=H;
    f=min(h/10.48,w/7.15);size=f/108;
    pixels=paint.createImageData(w,h);
    sky=ctx.createRadialGradient(w/2,h*.70,1,w/2,h*.57,max(w*.65,h*.72));
    sky.addColorStop(0,'#104763');sky.addColorStop(.49,'#061d36');sky.addColorStop(1,'#01050e');
  }
  function sprite(color,flare=false){
    const c=document.createElement('canvas');c.width=c.height=128;
    const p=c.getContext('2d'),g=p.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fff');g.addColorStop(.09,color);g.addColorStop(.25,color+'58');g.addColorStop(1,color+'00');
    p.fillStyle=g;p.fillRect(0,0,128,128);
    if(flare){
      p.fillStyle='#ffd989cc';
      p.translate(64,64);
      for(let j=0;j<8;j++){
        p.beginPath();p.moveTo(-2,0);p.lineTo(0,j%2?44:64);p.lineTo(2,0);p.fill();p.rotate(PI/4);
      }
    }
    return c;
  }
  const gold=sprite('#ffad42'),red=sprite('#ff1a38'),ice=sprite('#a6e8ff'),star=sprite('#ffd975',true);
  function ease(a,b,q){q=min(1,max(0,(q-a)/(b-a)));return q*q*(3-2*q);}
  function frame(t,angle,tilt,wish,scale,visit,replay){
    const hw=w/f*.5,pose=sleighRide(visit,hw),unveil=replay?1:ease(.10,1.94,visit);
    const SX=pose[187],team=pose[186],flying=visit>=0&&visit<9.6;
    const seg=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,u=min(1,max(0,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(px-ax-dx*u,py-ay-dy*u);};
    const hx=pose[184],hy=pose[185],ax=pose[188],ay=pose[189],bx=pose[190],by=pose[191];
    const v=pixels.data;
    v.fill(0);
    const ca=cos(angle),sa=sin(angle),ct=cos(tilt),st=sin(tilt),s=f*scale*(1-.163*unveil);
    ctx.globalCompositeOperation='source-over';ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    for(const p of rgb){
      let {x,y,z,k,a,beta,d,r,g,b}=p,lum=.48+.52*sin(t*(7+~~(a*12))+beta*63)**2;
      let q=0;
      if(k>=13){
        if(k<=15){
          if(!flying)continue;
          const id=z*4;
          let xx=k===15?.035:x, yy=k===15?-.125:y;
          x=pose[id]+pose[id+2]*xx-pose[id+3]*yy;
          y=pose[id+1]+pose[id+3]*xx+pose[id+2]*yy;
          if(k===15){
            const u=(p.x+visit*(.77+.43*beta))%1;
            if(p.c<.5){x-=u*(.5+a*1.1);y+=-.3*u+(.06+.3*beta)*sin(PI*u)+u*p.y*.3;}
            else{x=SX-.9*team-u*7.2;y=skyPath(x,hw)-.56*team+.16*u*sin(7.8*u+visit*2.5)+.09*u*sin(15*u-visit*7+beta*tau)+p.y*(.05+.42*u);lum*=1.35*(1-ease(8.6,9.6,visit));}
            lum*=(1-u)**2;
          } else if(k===13){
            lum*=(p.z===2||p.z===22)?1.45:1.02;
          }
        }else{
          const lag=replay&&SX<x?(x-SX)*1.22:SX-x;
          if(lag<.7||visit<0)continue;
          const closed=ease(.75,2.6,lag-.46*a),fall=closed*closed*(3-2*closed);
          const dx=x+.5*(a-.5),dy=skyPath(x,hw)-.56*team+.3*(beta-.5);
          x=dx+(x-dx)*fall+(1-closed)*.32*sin(lag*5+beta*tau);
          y=dy+(y-3.95-dy)*fall+(1-closed)*.22*cos(lag*6.3+tau*a);
          lum*=ease(.7,1.3,lag)*(.35+.65*closed)*(k===16?1.83:.59);
          if(k===18)y+=.21*sin(t*4+6*a);
        }
        x=w*.5+x*f;y=h*.5-y*f;
      }else if(k===-3||k===11){
        if(k===11){y=(y+t/tau*(1+~~(z*2)))%1;x+=.032*sin(t*2+a*17);}
        x*=w;y*=h;lum*=k===11?.67:.54;
      }else{
        if(k===1||k===4||k===5||k===0){
          let qx=x*ca+z*sa; z=z*ca-x*sa;x=qx;
          lum*=.055+.95*ease(-.22,.54,z/(Math.hypot(x,z)+.01));
          if(k===1)lum*=1.13;
          if(k===0)lum*=.085;
        } else if(k===2||k===6){
          let a=3.93*tau*x+.37+angle,rad=.2+2.94*(1-x)+z+.085*cos(43*x-2*t+d);
          y+=-3.3+6.55*x+.052*sin(31*x+3*t+d*1.72);
          x=sin(a)*rad;z=cos(a)*rad;
          lum*=(.08+ease(-.4,.22,cos(a)))*.71;
        } else if(k===7||k===9) x*=.97+.03*sin(3*t);
        else if(k===-1){let m=x*cos(t)-z*sin(t);z=z*cos(t)+x*sin(t);x=m;}
        else if(k===-2)lum*=.22;
        else if(k===8||k===10){
          let h=(a+t/tau)%1,u=beta*tau+t;
          x=cos(u)*(4.5-3*h);z=sin(u)*(4.5-3*h);y=-3.68+h*7.45;lum*=.32;
        }
        if(k>=0&&k<=9){
          if(!replay&&visit<0.2){
            const g0=ease(-2.08+.45*a,-.35+.35*beta,visit),sc=1-g0;
            if(sc>0){
              const sw=sc*(4.2+2.5*beta),cs=cos(sw),sn=sin(sw),rx=x*cs-z*sn,rz=x*sn+z*cs;
              const blast=(2.6+6.8*a)*sc,phi=a*tau+2.4*beta,cy=beta*2-1,sr=sqrt(max(0,1-cy*cy));
              x=rx*g0+cos(phi)*sr*blast;y=y*g0+cy*blast;z=rz*g0+sin(phi)*sr*blast;
              r+=(1-r)*sc*.75;g+=(.78-g)*sc*.75;b+=(.3-b)*sc*.75;lum*=1+.7*sc;
            }
          }
          if(wish){
            const ex1=ease(.01+.05*a,.18+.05*beta,wish),toH=ease(.17+.07*a,.38+.07*beta,wish);
            const ex2=ease(.58+.05*beta,.74+.05*a,wish),toT=ease(.73+.08*a,.96+.04*beta,wish);
            q=toH*(1-ex2);
            const m=max(ex1*(1-toH),ex2*(1-toT)),sw=m*4.2*(wish<.5?1:-1),cs=cos(sw),sn=sin(sw);
            let bx=x+(p.hx-x)*q,by=y+(p.hy-y)*q,bz=z+(p.hz-z)*q;
            const phi=a*tau+2.4*beta,cy=beta*2-1,sr=sqrt(max(0,1-cy*cy)),fly=(4.2+7.5*a)*m;
            x=bx*cs-bz*sn+cos(phi)*sr*fly;y=by+cy*fly;z=bx*sn+bz*cs+sin(phi)*sr*fly;
            r+=(.92-r)*q+(1-r)*m*.65;g+=(.08-g)*q+(.76-g)*m*.65;b+=(.14-b)*q+(.3-b)*m*.65;
            lum+=(.15+.36*a-lum)*q+m*.65;
          }
        }
        const zc=min(z,13.2);
        let l=17.8*s/(17.8-zc*ct-y*st);
        x=w*.5+x*l;y=h*.5-(y*ct-z*st)*l-f*(.245+.78*unveil);
        if(flying){
          const px=(x-w*.5)/f,py=(h*.5-y)/f;
          const gap=Math.min(seg(px,py,hx-.85*team,hy-.05*team,hx,hy),seg(px,py,hx,hy,ax,ay),seg(px,py,ax,ay,bx+.55*team,by+.2*team));
          lum*=.38+.62*ease(.32*team,1.05*team,gap);
        }
      }
      if(x<1||y<1||x>=w-2||y>=h-2)continue;
      if(k===4||k===5||k===6||k===9||k===14||k===17||(k===11&&z>.87)){
        const flare=k===9||k===17?star:k===11?ice:q>.5||g<.18?red:gold;
        const radius=p.size*size*(k===9?.53*(1-q):k===14||k===17?.49:k===4?.94:k===11?.65:2.9);
        ctx.globalAlpha=min(1,lum*(k===11?.38:1.25));
        if(radius<=.001)continue;
        ctx.drawImage(flare,x-radius,y-radius,2*radius,2*radius);
        continue;
      }
      const ix=x|0,iy=y|0;
      let i=(ix+iy*w)*4,dx=x-ix,dy=y-iy;
      let value=lum*(k===1?410:k===-1||k===7?300:218)*size*p.size*.5;
      for(let j=0;j<4;j++){
        const f=value*(j&1?dx:1-dx)*(j>1?dy:1-dy),id=i+(j&1)*4+(j>1?w*4:0);
        v[id]+=r*f;v[id+1]+=g*f;v[id+2]+=b*f;v[id+3]=255;
      }
    }
    paint.putImageData(pixels,0,0);ctx.globalAlpha=1;ctx.drawImage(surface,0,0);
    ctx.globalAlpha=.78;ctx.filter='blur(4px)';ctx.drawImage(surface,0,0);
    ctx.filter='none';ctx.globalAlpha=1;
  }
  return {frame,resize,budget(){}};
}
