// 所有运动由当前模拟时间驱动，效果数量与伤害计算互相独立。
const AuroraArt=(()=>{
'use strict';
const {sin,cos,PI}=Math,turn=2*PI,clamp=n=>Math.max(0,Math.min(1,n)),{star,halo,lightning}=NightSky;
const rand=i=>{const v=sin(i*56.321+13)*37391;return v-Math.floor(v)};
const opts={level:1,shake:!matchMedia('(prefers-reduced-motion:reduce)').matches,light:true};
try{
 const old=JSON.parse(localStorage.getItem('fogport.video.1'));
 if([0,1,2].includes(old?.level))opts.level=old.level;
 for(const k of ['light','shake'])if(typeof old?.[k]==='boolean')opts[k]=old[k]
}catch{}
const count=n=>Math.ceil([.36,.76,1][opts.level]*n);
const clip=(c,x,y,d,e,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(d,e);c.stroke()};
function stroke(c,x,y,u,v,col,w){
 clip(c,x,y,u,v,col+'22',w*6);clip(c,x,y,u,v,col+'98',w*2.2);clip(c,x,y,u,v,'#fffce9',w*.67)
}
function plane(c,pts,col){
 c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=col;c.fill()
}
function glass(c,x,y,len,w,a,hue='#65e7ff'){
 c.save();c.translate(x,y);c.rotate(a);
 plane(c,[0,-len,-w,-len*.23,-w*.46,1,0,5,w,0,w*.6,-len*.51],hue);
 plane(c,[0,-len,0,0,-w,-len*.23],'#ddffff');
 plane(c,[0,-len*.45,0,4,w,0,w*.6,-len*.51],'#2264ae');
 clip(c,0,-len,w*.6,-len*.51,'#ffffff',1.25);c.restore()
}
function ring(c,x,y,r,color,w,tilt=1,angle=0){
 if(r<.2)return;c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.ellipse(x,y,r,r*tilt,angle,0,turn);c.stroke()
}
function jet(c,x,y,s,t,i){
 const h=s*(.81+.21*sin(t*14+i)),d=sin(9*t+i)*h*.25;
 c.translate(x,y);
 for(let j=0;j<3;j++){
   const w=h*(.34-.089*j),a=h*(1.18-.27*j);
   c.beginPath();c.moveTo(-w,0);
   c.bezierCurveTo(-w*1.6,-a*.43,d,-a*.7,d*.8-w*.3,-a);
   c.bezierCurveTo(d+w*.7,-a*.62,w*1.42,-a*.37,w,0);
   c.quadraticCurveTo(0,w,-w,0);c.fillStyle=['#fa3a0955','#ff8b24ba','#ffedab'][j];c.fill()
 }
 c.translate(-x,-y)
}
function shards(c,x,y,r,t,q=1){
 for(let i=0;i<count(34);i++){
   const phase=clamp(t*1.63-rand(i)*.27),a=i*2.4,d=r*(.14+rand(i+20)*.91);
   const px=x+cos(a)*d*phase,py=y+sin(a)*d*phase-95*phase*(1-phase);
   c.save();c.globalAlpha*=1-phase;glass(c,px,py,(4+rand(i)*17)*q,1.2+rand(i)*3,a+phase*8);c.restore()
 }
}
function scorch(c,x,y,r,t){
  Matter.fire(c,x,y,r*clamp(t*5),t,12);
  for(let j=0;j<count(48);j++){
   const k=(t*1.24+rand(j))%1,a=j*2.4,dist=r*(.2+.82*rand(j+7))*k;
   const u=x+cos(a)*dist+14*sin(k*5),v=y+sin(a)*dist-113*k+29*k*k;
   clip(c,u,v,u-1,v+2+5*(1-k),j%4?'#ffab3cbb':'#fff5ad',1.35)
 }
}
function flash(c,x,y,r,col,p){
 if(!opts.light)return;
 halo(c,x,y,r,col,.64*p);
 if(opts.level>0)halo(c,x,y,2.6*r,col,.18*p)
}
function trail(c,x,y,a,r,time,i){
 const h=r*1.28*(1-time)+12,b=a+time*1.23;
 const u=x+cos(b)*h,v=y+sin(b)*h;
 for(let j=0;j<count(15);j++){
   const step=1.95/count(15),z=j*step;
   const d=h+z*29;
   clip(c,x+cos(b-z*.16)*d,y+sin(b-z*.16)*d,x+cos(b-(z+step)*.16)*(d+29*step),y+sin(b-(z+step)*.16)*(d+29*step),'#ff6b2180',18*(1-z*.49))
 }
 halo(c,u,v,48,'#ff7d16');star(c,u,v,16,'#ffd777');
 for(let j=0;j<count(14);j++){
   const t=rand(j+i*71),a1=b-.36*t,d=h+12+73*t;
   clip(c,x+d*cos(a1),y+d*sin(a1),x+(d+6)*cos(a1-.04),y+(d+6)*sin(a1-.04),'#ffe297d7',1.5)
 }
}
function vortexFire(c,x,y,t){
 // 火舌前端上升，外缘逐渐开口，底层气流卷起碎屑。
 flash(c,x,y-67,164,'#ff641e',.74);
 const h=178;
  for(let j=0;j<count(78);j++){
    const q=(rand(j)+t*.89)%1,r=(17+93*q*q)*(.56+rand(j+19)*.77);
    const a=j*2.4+t*8-q*10;
    const u=x+cos(a)*r+18*sin(t*4+q*2),v=y-q*h+sin(a)*r*.26;
    Matter.puff(c,u,v,19+q*26,22+q*17,j%4?'#ff5711':'#ffbb37',.58*sin(PI*q));
    if(j%3===0)Matter.puff(c,u+sin(a)*11,v,10+q*13,24+q*10,'#ffe18c',.52*sin(PI*q))
  }
 for(let i=0;i<count(100);i++){
   const q=(rand(i)+t*.92)%1,a=i*2.4+t*6-q*6,r=(.45+rand(i+2))*(24+97*q*q);
   const u=x+cos(a)*r+13*sin(t*4+q*2),v=y-h*q+sin(a)*r*.28;
   clip(c,u,v,u+sin(a)*6,v+2,'#ffb137ce',1.3)
 }
}
function wing(c,f,j){
 const p=AirWing.assist(f,j,f.age);
 c.save();c.globalCompositeOperation='source-over';
 Breakwater.interceptor(c,p,f.age,.64,0,.3*sin(f.age*6+j));c.restore()
}
function superArt(c,f){
 const {a,age:t}=f,{r,color}=a,{x,y}=Aurora.center(f,t);
 c.save();c.globalAlpha=clamp(t*7)*clamp((f.life-t)*3.4);
 const id=a.i;
 if(id===1||id===4){
   Matter.frost(c,x,y,r,t,f.evolved?6:4,f.evolved?2:0);
   if(id===1&&t>.35)Matter.thunder(c,x,y,r,t,5)
 }
 c.globalCompositeOperation='lighter';
 flash(c,x,y,r,color,(id===3||id===0) ? .12 : .25);
  if(f.evolved)Matter.wind(c,x,y,r,t,'#ffc261',47,61);
 if(id===0){
   for(let i=0;i<3;i++){
     const k=(t+.29-a.beats[i])/.70;
     if(k>0&&k<1)trail(c,x,y,i*turn/3-2,r,k,i)
   }
   if(t>1.1)scorch(c,x,y,r*.78,t-1.1);
 }else if(id===1){
   const u=clamp((t-.4)/.84);shards(c,x,y,r,t-.25);
   if(u>0&&u<1){lightning(c,x-36,y-480,x,y,t%.29,31,1.12,false);star(c,x,y,13,color)}
 }else if(id===2){
    for(const pt of Aurora.centers(f,t)){vortexFire(c,pt.x,pt.y+55,t);scorch(c,pt.x,pt.y+39,r*.72,t)}
 }else if(id===3){
   for(let j=0;j<(f.evolved?3:2);j++){
     const h=(t+.149*j)%.50,a=2.4*j+Math.floor(t*2)*1.63+.18*t;
     const u=x+cos(a)*r*.66,v=y+sin(a)*r*.61;
     lightning(c,u+65*sin(a),v-470,u,v,h,24+j,.84,false)
   }
 }else if(id===4){
    wing(c,f,1);wing(c,f,2);
   if(t>.51)shards(c,x,y,r,(t-.51)%.56)
 }else{
    wing(c,f,1);
    for(const beat of a.beats){
      const q=(t-beat+.14)*2;if(q>0&&q<1)Matter.surge(c,x,y+r*(1-q*2),r,t,3,true)
    }
 }
 for(let j=0;j<a.beats.length;j++){
   const k=(t-a.beats[j])/.39;
   if(k<0||k>1)continue;
   c.save();c.globalAlpha*=1-k;
    halo(c,x,y,73,color,(id===0||id===3) ? .09 : .41);
   if(id===0||id===3)star(c,x+37*cos(t*7),y-9+37*sin(t*7),17*(1-k),color);c.restore()
 }
 c.restore()
}
function paint(c,g,fx,t){
 for(const f of g.nova?.running||[])superArt(c,f);
 c.save();c.globalCompositeOperation='lighter';
 for(const f of fx){
   if(f.type!=='aftershock')continue;
   const {x,y,r,age,life,color}=f,p=age/life;
   c.globalAlpha=clamp((1-p)*1.3);
   flash(c,x,y,r,color,clamp(1-2.3*p));
   if(f.kind==='ice')shards(c,x,y,r,age);
   if(f.kind==='meteor')Matter.wind(c,x,y,r*.81,age,'#ffa647',17,82)
 }
 c.restore()
}
function accents(c,z,t){
 const i=Math.floor((z.area||0)/5)%10,b=z.kind==='b',tint=Voyage.X.charts[i].color;
 if(!b&&!z.elite&&z.kind!=='w')return;
 c.save();c.lineJoin='round';
 // 每章的辨识部件随身体摆动。精英脊刺按类型区分。
 if(!b){
   if(z.elite){
     for(let j=-1;j<=1;j++)glass(c,14,-32-j*5,13,3,1+j*.27,['#ffba5e','#ff7063','#b1ff64'][z.elite-1])
   }else{
     c.fillStyle=tint;c.fillRect(-9,-28,4+i%3*2,3);
     if(i%3===1)clip(c,-10,-37,9,-20,tint,2)
   }
 }
 const stage=z.turn||1;
 if(b){
   const r=22+clamp(1-z.since)*34;
   if(z.since<1.2)halo(c,0,-36,47,tint,clamp(1-z.since*.77));
   if(stage>=2)for(let d of [-1,1])for(let j=0;j<stage;j++){
     const w=sin(3*t+j)*.09;glass(c,d*(12+2*j),-26-4*j,12+3*j+(stage===3?9:0),3.8,d*(.6+j*.21+w),stage===3?'#ff754a':tint)
   }
 }
 const scale=b?1:z.elite ? .72 : .44;
 for(let d of [-1,1]){
   c.save();c.translate(d*11,-35);c.scale(d*scale,scale);
   if(i===0){ring(c,5,1,7,'#0d2030',6);ring(c,5,1,7,'#ed6f34',3.4);clip(c,9,-4,11,-1,'#fff7c6',3);clip(c,1,6,3,7,'#fff7c6',3)}
   if(i===1){for(let j=0;j<3;j++)plane(c,[0,4,9+j*4,5-j*9,7,8-j*4],j%2?'#2587ac':tint)}
   if(i===2){plane(c,[-4,-3,11,-6,16,6,-1,8],'#283c49');for(let j=0;j<3;j++)clip(c,j*4,-2,4+j*4,4,'#f9b338',2)}
   if(i===3){for(let j=0;j<3;j++)jet(c,j*4,-1,10+4*j,t,3*j)}
   if(i===4){c.fillStyle='#14655e';c.fillRect(0,-6,12,14);c.fillStyle='#9bffe1';c.fillRect(1,-1,10,3);c.fillRect(4,-4,4,10)}
   if(i===5){plane(c,[0,7,4,-17,10,-3,16,-11,13,7],'#361e4e');clip(c,4,-12,8,4,tint,1.8);clip(c,3,4,15,0,'#ff7559',1.5)}
   if(i===6)for(let j=0;j<3;j++)glass(c,2+j*5,3,20-j*4,4,.2+j*.44);
   if(i===7)for(let j=0;j<3;j++){c.fillStyle=['#713b84','#dc87fa','#a051e9'][j];c.beginPath();c.arc(4+j*4,sin(j*3.8)*6,6-j,0,turn);c.fill();clip(c,2+j*4,sin(j*3.8)*6-2,4+j*4,sin(j*3.8)*6-3,'#f7b8ff',1.7)}
   if(i===8){clip(c,4,4,9,-16,'#131726',4);clip(c,4,4,9,-16,tint,1.5);star(c,9,-15,4+sin(t*9),tint)}
   if(i===9){for(let j=0;j<3;j++){c.beginPath();c.moveTo(0,j*3);c.bezierCurveTo(26,-4-j*9,14+8*sin(4*t+j),17,16+j*4,21-j*11);c.strokeStyle=j%2?'#cb76e8':'#522aa0';c.lineWidth=4-j;c.stroke()}}
   c.restore()
 }
 c.restore()
}
return {opts,count,accents,paint,stroke,star}
})();
