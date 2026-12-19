// 漩涡的光来自旋转的稠密气体。密度和光谱分别缓存，微粒只随战斗时间运动。
const NightSky=(()=>{
'use strict';
const tau=2*Math.PI,{sin,cos,exp,pow,sqrt,abs}=Math;
const cap=x=>Math.max(0,Math.min(1,x)),fract=x=>x-Math.floor(x);
const rand=i=>fract(sin(i*73.597+15.41)*6847.132),ease=x=>x*x*(3-2*x);
const dust=Float32Array.from({length:65536},(_,i)=>rand(i));
function noise(x,y){
 const ix=Math.floor(x),iy=Math.floor(y),a=ease(x-ix),b=ease(y-iy),i=(ix&255)+(iy&255)*256;
 return (dust[i]*(1-a)+dust[(i+1)&65535]*a)*(1-b)+(dust[(i+256)&65535]*(1-a)+dust[(i+257)&65535]*a)*b
}
const gas=new Map(),density=[];
const spectra=[
 ['#111b42','#284eaa','#51cffa','#d7fbff'],['#14104a','#3e42ce','#839aff','#effbff'],
 ['#240b43','#7131bb','#c783ff','#fff1ff'],['#310d36','#a83175','#ff856e','#fff1c3'],
 ['#2a123d','#8a283a','#ff7b32','#ffe588'],['#211443','#835037','#ffd471','#fffdee']
];
function cloud(level,layer){
 const id=level*2+layer;
 if(gas.has(id))return gas.get(id);
 const n=352,el=document.createElement('canvas');el.width=el.height=n;
 const ctx=el.getContext('2d'),pic=ctx.createImageData(n,n),p=pic.data;
 if(!density[layer]){
  const map=density[layer]=new Uint8Array(n*n*2);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,r=sqrt(x*x+y*y);if(r>=1)continue;
   const a=Math.atan2(y,x)+Math.log(.052+r)*(layer?3.8:2.48)+.064*sin(15*r);
   const u=cos(a)*r,v=sin(a)*r;
   const h=noise(6*u,5*v)-.5,b=noise(12*u+2*h,12*v+h)-.5;
   const f=b+.63*(noise(24*u+h,34*v-b)-.5)+.39*(noise(72*u,71*v)-.5)+.22*(noise(173*u,159*v)-.5);
   const arm=.5+.5*sin(a*(layer?3:2)+h*1.84+f*.82);
   const flow=pow(arm,layer?7:2.8)*(.76+.33*sin(a*6+61*r+3*f));
   const k=cap((1-r)*3.5+.87*f)*cap((1-r)*7);
   const bright=cap(.091+h*.42+f*.68+flow*.68+(.42-r)*.42);
   const v0=2*(j*n+i);
   map[v0]=255*bright;map[v0+1]=255*k*cap(layer?(bright**2)*1.24:.48+.7*bright+.27*f);
  }
 }
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),colors=spectra[level-1].map(rgb);
 const map=density[layer],lut=Array.from({length:256},(_,i)=>{
  const w=cap(i/255*(.88+level*.033))*3,k=Math.min(2,Math.floor(w));
  return colors[k].map((h,j)=>h+(colors[k+1][j]-h)*(w-k))
 });
 for(let i=0;i<n*n;i++){
  const j=i*4,m=i*2,col=lut[map[m]];
  p[j]=col[0];p[j+1]=col[1];p[j+2]=col[2];p[j+3]=map[m+1]
 }
 ctx.putImageData(pic,0,0);gas.set(id,el);return el
}
function halo(c,x,y,r,col,opacity=1){
 if(r<.2||opacity<=0)return;
 const w=c.globalAlpha,g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(.26,col+'88');g.addColorStop(.65,col+'24');g.addColorStop(1,col+'00');
 c.globalAlpha=w*cap(opacity);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=w
}
function thread(c,x,y,u,v,w,col){
 c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function star(c,x,y,s,col){
 halo(c,x,y,s*1.5,col,.71);
 c.fillStyle='#fffde4';c.beginPath();
 for(let j=0;j<8;j++){
  const r=s*(j%2?.14:j%4?.74:1);c.lineTo(x+cos(j*tau/8)*r,y+sin(j*tau/8)*r)
 }c.closePath();c.fill()
}
function disk(c,x,y,r,rank,t,fade,top=false,artifact=0){
 if(fade<=0||r<1)return;
 const l=Math.max(1,Math.min(6,rank||1)),level=artifact===4?Math.max(5,l):artifact&&l<4?[1,3,2,4][artifact]:l,
 [,hue,hot,white]=spectra[level-1],strength=.78+l*.042+artifact*.025;
 const a=r*(.084+l*.011+(l===6?.024:0)+artifact*.006+.003*sin(5*t)),speed=t*(.55+.091*l);
 c.save();c.translate(x,y);c.globalAlpha*=cap(fade);
 if(!top){
   c.scale(1,.955);
   halo(c,0,0,r*1.24,'#0b061b',1);
   if(l===6||artifact>=3){
     for(let i=0;i<13;i++){
       const q=.5+.45*rand(i+2),p=speed*.55+i*2.4;
       Matter.puff(c,r*q*cos(p),r*q*sin(p),r*.42,r*.36,i%2?'#8543d1':'#db8425',.54)
     }
   }
   for(let j=0;j<2;j++){
     c.save();c.rotate(speed*(j?1.51:.96)+j*3);
     const d=r*(j?.89:1.08);
     if(j)c.globalCompositeOperation='lighter';
     c.globalAlpha*=j?.24+l*.039:.95;c.drawImage(cloud(level,j),-d,-d,2*d,2*d);c.restore()
   }
   c.globalCompositeOperation='lighter';
   const total=AuroraArt.count(62+l*25+artifact*12);
   for(let i=0;i<total;i++){
     const b=rand(i+150),life=fract(rand(i+71)-t*(.11+.105*b+.013*l)),v=.145+.855*life;
     const th=i*2.4+speed-3.62*Math.log(.04+v),u=cos(th)*r*v,w=sin(th)*r*v;
     const alpha=cap(life*8)*cap((1-life)*7),s=(.34+b*b*1.47)*strength;
    c.save();c.globalAlpha*=alpha*.84;
    if(i%11===0){halo(c,u,w,s*9,hot,.7);if(l>=4&&i%22===0)star(c,u,w,s*3,white)}
    if(i%7===0){c.strokeStyle=i%4?hot+'8c':white+'a8';c.lineWidth=.7;c.beginPath();c.moveTo(u*1.24,w*1.24);c.lineTo(u,w);c.stroke()}
    c.fillStyle=i%4?hot:white;c.fillRect(u-s*.5,w-s*.5,s,s);c.restore()
   }
   if(l>=4||artifact)for(let i=0;i<11;i++){
     const q=.19+.61*fract(rand(i+50)-t*.21),p=speed+i*2.39-3.2*Math.log(q+.11);
     halo(c,r*q*cos(p),r*q*sin(p),r*(.042+rand(i)*.10),i%2?hot:hue,.27)
   }
   // 引力透镜弧与吸积盘高光：暗核边缘更硬，外圈仍保持气体层次。
   c.save();c.globalCompositeOperation='lighter';
   const arcAlpha=c.globalAlpha;
   for(let j=0;j<3;j++){
     const rr=a*(1.18+j*.18),start=speed*(j?-.73:1.17)+j*2.1;
     c.globalAlpha=arcAlpha*(j?.22:.44);c.lineWidth=Math.max(.7,a*(j?.018:.032));
     c.strokeStyle=j===1?white:hot;c.beginPath();c.arc(0,0,rr,start,start+(j?1.12:2.35));c.stroke()
   }
   c.restore();
   c.save();c.globalCompositeOperation='source-over';
   const rim=c.createRadialGradient(0,0,a*.78,0,0,a*1.18);
   rim.addColorStop(0,'#02010600');rim.addColorStop(.68,'#020106c9');rim.addColorStop(.86,'#09030ee8');rim.addColorStop(1,hot+'00');
   c.fillStyle=rim;c.fillRect(-a*1.2,-a*1.2,a*2.4,a*2.4);c.restore()
  }else{
   // 近核热气被遮挡，最后绘制完全不透明的暗面，免受其他效果的叠色影响。
   c.globalCompositeOperation='lighter';
   const g=c.createRadialGradient(0,0,a*.92,0,0,a*(2.65+.14*l));
   for(const [u,col] of [[0,'#ffffff'],[.071,white],[.23,hot+'ac'],[.47,hue+'63'],[1,hue+'00']])g.addColorStop(u,col);
   c.fillStyle=g;c.fillRect(-4*a,-4*a,8*a,8*a);
   for(let j=0;j<11+l*3;j++){
     const p=j*2.4+speed*(2+rand(j)*1.5),d=a*(1.16+rand(j+6)*.74);
     halo(c,d*cos(p),d*sin(p),a*(.17+rand(j)*.54),j%4?hot:white,.43)
   }
   if(l>=5||artifact>=3)star(c,a*1.32*cos(speed*2),a*1.32*sin(speed*2),a*.49,white);
   c.globalCompositeOperation='source-over';
   c.globalAlpha=cap(c.globalAlpha*2.5);
   const core=c.createRadialGradient(0,0,a*.51,0,0,a*1.07);
   core.addColorStop(0,'#010106');core.addColorStop(.80,'#090410');core.addColorStop(.95,'#130912ec');core.addColorStop(1,'#0e040800');
   c.fillStyle=core;c.fillRect(-a*1.1,-a*1.1,a*2.2,a*2.2)
 }
 c.restore()
}
function vortex(c,f,t,l,top,artifact=0){
 const age=f.total-f.life,q=cap(age*4),alpha=Math.min(1,f.life*4,age*6);
 disk(c,f.x,f.y-9,f.r*(.69+.31*q)*(.84+.16*cap(f.life*4)),f.umbra?5:f.twin?Math.max(l-1,2):l,t,alpha,top,artifact)
}
function collapse(c,f){
 const {x,y,mix,age:t}=f,r=f.r||148;
 if(mix)disk(c,x,y,r,6,t,Math.min(1,t*8,(1.36-t)*3));
 const q=cap((t-(mix?.2:.88))*(mix?1.2:2.4));
 if(q>0&&q<1){
   c.save();c.globalCompositeOperation='lighter';halo(c,x,y-10,40+r*q,'#ffc269',.65*(1-q));
   for(let i=0;i<AuroraArt.count(42);i++){
     const a=i*2.4,d=r*q*(.3+.8*rand(i));halo(c,x+d*cos(a),y-10+d*sin(a),2+rand(i+21)*8,'#ffe394',.85*(1-q))
   }
   c.restore()
 }
}
// 放电通道分叉，回击保留短暂的残光。
function lightning(c,x,y,tx,ty,t,seed=0,s=1,corona=true){
 if(t<0||t>.43)return;
 const len=Math.hypot(tx-x,ty-y);if(len<4)return;
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=cap((.44-t)*3.25);
 const flash=exp(-t*14)+.71*exp(-abs(t-.145)*31),v=Math.floor(t*12),base=seed*301;
 const trunk=new Path2D(),forks=new Path2D(),hair=new Path2D();
 function bolt(path,x,y,u,w,n,h,r){
  const dx=u-x,dy=w-y,L=Math.hypot(dx,dy)||1;
  let a=x,b=y;
  path.moveTo(a,b);
  for(let i=1;i<=n;i++){
   const f=i/n,d=Math.sin(f*Math.PI)*(Math.sin(f*9+h)*L*.062+(rand(h+i+v*23)-.5)*r+sin(31*f+h)*r*.4);
   a=x+f*dx+d*dy/L;b=y+f*dy-d*dx/L;path.lineTo(a,b);
   if(path!==hair&&i%5===2){
    const angle=Math.atan2(dy,dx)+(i%2?1:-1)*(.25+rand(i+h)),reach=L*(path===trunk?.12:.30)*(.44+rand(h+97+i));
    bolt(path===trunk?forks:hair,a,b,a+reach*cos(angle),b+reach*sin(angle),path===trunk?12:5,h+i*17,r*.46)
   }
  }
 }
 bolt(trunk,x,y,tx,ty,Math.max(14,Math.ceil(len/9)),base,Math.min(33,len*.15));
 function stroke(p,col,w,op){c.save();c.globalAlpha*=op;c.strokeStyle=col;c.lineWidth=w*s;c.stroke(p);c.restore()}
 stroke(trunk,'#123bff',43,.10);stroke(trunk,'#355aff',19,.23);stroke(forks,'#458cff',6,.29);
 stroke(hair,'#6dcfff',.73,.75);stroke(forks,'#a1dfff',1.05,.89);
 stroke(trunk,'#589dff',8,.78);stroke(trunk,'#eafdff',2.5+flash*2,.99);
 if(!corona){c.restore();return}
 halo(c,tx,ty,132*s,'#396bff',.66);halo(c,tx,ty,64*s,'#9beaff',.59+flash*.35);
 for(let i=0;i<24;i++){
  const d=rand(i+base)*s*(18+sqrt(t)*143),a=i*2.42,xx=d*cos(a),yy=d*sin(a)*.77;
  thread(c,tx+xx,ty+yy,tx+xx*.83,ty+yy*.83-4,i%3?.95:1.65,'#c8ffff')
 }
 star(c,tx,ty,s*(17+41*flash),'#d6ffff');c.restore()
}
function mist(c,x,y,r,col,t,amount=28){
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<amount;i++){
  const p=fract(rand(i)+t*.78),a=2.4*i+t*.16,d=r*(.72+.34*rand(i+45)),u=x+d*cos(a),v=y+d*sin(a)-p*30;
  halo(c,u,v,r*(.04+.19*rand(i+38)),col,.29*sin(p*Math.PI));
  thread(c,u,v,u+cos(a)*2,v-1-p*7,1.15,col+'bc')
 }
 c.restore()
}
return {vortex,collapse,lightning,mist,halo,star,disk,noise,rand};
})();
