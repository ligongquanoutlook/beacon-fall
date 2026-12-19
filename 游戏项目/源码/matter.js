// 战场材质与粒子。所有位置由种子、事件时间和真实半径生成，不进入游戏随机序列。
const Matter=(()=>{
'use strict';
const {rand,noise,halo,lightning}=NightSky,{sin,cos,sqrt,PI}=Math;
const clamp=x=>Math.max(0,Math.min(1,x)),fract=x=>x-Math.floor(x);
const count=n=>AuroraArt.count(n),smoke=new Map(),crystals=new Map();
function canvas(w,h){
 const b=document.createElement('canvas');b.width=w;b.height=h;return b.getContext('2d')
}
// 噪声云团用来表现贴地的冰雾、火舌、海沫与受击时扬起的尘埃。
function tuft(col){
 if(smoke.has(col))return smoke.get(col);
 const n=64,c=canvas(n,n),im=c.createImageData(n,n),p=im.data;
 const rgb=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=i/32-1,y=j/32-1,q=1-x*x-y*y;if(q<0)continue;
  const f=noise(x*3+7,y*4+47)+.48*noise(x*9+7,y*11+51)+.27*noise(x*23,y*24);
  const h=(j*n+i)*4;
  p[h]=rgb[0];p[h+1]=rgb[1];p[h+2]=rgb[2];p[h+3]=255*q*q*clamp((f-.49)*1.31)
 }
 c.putImageData(im,0,0);smoke.set(col,c.canvas);return c.canvas
}
function puff(c,x,y,w,h,col,opacity){
 if(opacity<.012||w<=0||h<=0)return;
 const a=c.globalAlpha;c.globalAlpha*=clamp(opacity);c.drawImage(tuft(col),x-w,y-h,2*w,2*h);c.globalAlpha=a
}
function wind(c,x,y,r,t,col,n=24,lift=40){
 c.save();c.globalCompositeOperation='lighter';
 const m=count(n);
 for(let i=0;i<m;i++){
  const u=fract(t*.76+rand(i+7)),a=i*2.4+.3*t,d=r*sqrt(rand(124+i));
  const xx=x+cos(a)*d,yy=y+sin(a)*d-u*lift;
  if(i%4===0)puff(c,xx,yy,19+r*.25,12+r*.15,col,sin(PI*u)*.35);
  const w=.85+rand(i)*1.7;c.fillStyle=col;c.fillRect(xx,yy,w,w)
 }
 c.restore()
}
const iceColors=['#459fcb','#28bedf','#008ebf','#436cf6','#8050eb','#59ded6'];
function prism(hue,j){
 const key=hue+j;
 if(crystals.has(key))return crystals.get(key);
 const c=canvas(78,164),a=14+j*5,b=42+j*8;
 function facet(pts,...colors){
  const g=c.createLinearGradient(13,12,51,151);
  colors.forEach((h,i)=>g.addColorStop(i/(colors.length-1),h));
  c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();c.fillStyle=g;c.fill()
 }
 facet([a,4,68,b,62,142,34,163,6,139,9,52],'#f1ffff',hue,'#2072ac');
 facet([a,4,41,68,9,52],'#ffffff','#a4f5ff');
 facet([a,4,68,b,41,68],'#fcffff',hue);
 facet([9,52,41,68,34,163,6,139],'#afffff','#d3fdff',hue,'#2365b7');
 facet([41,68,68,b,62,142,34,163],'#3795ce',hue,'#34b0ed','#beffff');
 facet([9,49,41,64,67,b,42,71],'#ffffff','#ebffff');
 facet([41,70,44,68,37,146,34,162],'#ffffff','#88e7ff');
 facet([8,53,12,55,9,133,6,138],'#eeffff',hue);
 facet([12,127,63,88,36,117,37,121],'#d5feffbd','#b6feff0a');
 facet([6,111,61,133,17,121],'#f2ffff50','#e5fdff00');
 crystals.set(key,c.canvas);return c.canvas
}
function frost(c,x,y,r,t,level=3,amplify=0,ambient=false){
 const l=clamp((level-1)/5),hue=iceColors[amplify?[0,1,3,4,5][amplify]:Math.min(5,Math.max(0,level-1))]||iceColors[3];
 const grow=clamp(t*6),f=ambient?.38:.82;
 c.save();c.globalAlpha*=grow*f;
 halo(c,x,y,r*1.16,hue,.49);
 // 薄冰反光与霜雾先于晶柱出现，形成“地面结冰 → 晶体生长”的材质顺序。
 c.save();c.translate(x,y);c.scale(1,.42);c.globalCompositeOperation='screen';
 const sheetGrad=c.createRadialGradient(-r*.16,-r*.2,0,0,0,r);
 sheetGrad.addColorStop(0,'#eaffffa8');sheetGrad.addColorStop(.22,hue+'65');sheetGrad.addColorStop(.7,'#5dc7ef25');sheetGrad.addColorStop(1,'#5dc7ef00');
 c.fillStyle=sheetGrad;c.beginPath();c.arc(0,0,r,0,PI*2);c.fill();
 c.strokeStyle='#dfffff7a';c.lineWidth=.9;
 for(let i=0;i<9;i++){const a=i*2.4,d=r*(.25+.7*rand(i+93))*grow;c.beginPath();c.moveTo(0,0);c.lineTo(cos(a)*d*.52,sin(a)*d*.52);c.lineTo(cos(a+.12)*d*.78,sin(a+.12)*d*.78);c.lineTo(cos(a)*d,sin(a)*d);c.stroke();
  if(i%2===0){c.globalAlpha*=.62;c.beginPath();c.moveTo(cos(a)*d*.58,sin(a)*d*.58);c.lineTo(cos(a+.31)*d*.82,sin(a+.31)*d*.82);c.stroke();c.globalAlpha/=.62}
 }
 c.restore();
 for(let i=0;i<4;i++)puff(c,x+sin(i*2.3+t*.7)*r*.42,y-r*.16+cos(i*1.9)*r*.18,r*.5,r*.24,'#b9f2ff',.12*grow);
 const n=count(17+16*l+amplify*3);
 for(let i=0;i<n;i++){
  const a=i*2.399+rand(i+41)*.59,d=r*sqrt((i+.55)/n)*.968;
  const px=x+cos(a)*d,py=y+sin(a)*d;
  const q=clamp((t-.23*rand(i+51)-.06*d/r)*7);
  if(!q)continue;
  puff(c,px+sin(t*3+i)*7,py,r*.43,r*.34,hue,.48*q);
  puff(c,px-6,py-11*q,r*.29,r*.15,'#d6ffff',.62*q);
  const w=(.64+.72*rand(i+23))*(.74+l*.65+amplify*.13)*Math.min(1,r/120);
  const size=w*(19+rand(17+i)*32)*(1-(1-q)**3);
  c.save();c.translate(px,py);c.rotate(.53*cos(a)+.32*(rand(i)-.5));
  c.drawImage(prism(hue,i%3),-size*.21,-size,size*.42,size);
  if(i%3===0||amplify>1&&i%2===0){
   c.rotate(-.51);c.drawImage(prism(hue,2),-size*.08,-size*.63,size*.26,size*.68)
  }
  c.restore();
  if(q<1)halo(c,px,py-size*.74,34,'#d4ffff',.82*sin(PI*q));
 }
 wind(c,x,y,r,t,'#c4ffff',29+33*l,50);c.restore()
}
function fire(c,x,y,r,t,n=24,bright=false){
 const sheet=document.getElementById('cinders');
 c.save();
 // 黑烟与焦岩打底，火舌随后叠加，避免所有火焰只剩一层橙色亮面。
 c.globalCompositeOperation='source-over';
 for(let j=0;j<count(7);j++){
  const a=j*2.4,u=fract(t*.34+rand(j+82)),d=r*(.18+.62*rand(j+7))*u;
  puff(c,x+cos(a)*d,y+sin(a)*d*.38-u*r*.24,r*(.28+.12*rand(j)),r*(.16+.1*rand(j+4)),j%2?'#251d22':'#3b2925',.34*sin(PI*u))
 }
 c.globalCompositeOperation='lighter';const amount=count(n);
 for(let j=0;j<amount;j++){
  const a=j*2.399+rand(j)*.39,d=r*sqrt((j+.3)/amount),xx=x+cos(a)*d,yy=y+sin(a)*d;
  const u=fract(t*1.2+rand(56+j)),h=(.18+.22*rand(j+32))*r*(.66+.48*sin(u*PI));
  puff(c,xx,yy,r*.38,r*.26,bright?'#ff8925':'#fe360a',.36);
  puff(c,xx,yy-h*u*.34,h*.19,h*.32,'#ffe9a0',.32*(1-u));
  const k=Math.floor(fract(t*.77+rand(j))*24);
  if(sheet?.complete&&sheet.naturalWidth){
   c.save();c.globalAlpha*=.38;c.drawImage(sheet,144*(k%8)+1,144*(k>>3)+1,142,142,xx-h*.52,yy-h*.89,h*1.04,h*1.22);c.restore()
  }
  if(bright)puff(c,xx,yy-h*u*.67,h*.27,h*.47,'#fff0b0',.88*(1-u));
 }
 wind(c,x,y,r,t,'#ffb14b',n*2,75);
 c.globalCompositeOperation='source-over';
 for(let j=0;j<3;j++){const a=2.4*j,u=fract(t*.8+j*.31);c.globalAlpha=.055*(1-u);c.strokeStyle='#ffd89a';c.lineWidth=.8;c.beginPath();c.moveTo(x-r*.25+cos(a)*r*.5,y-8-u*12);c.quadraticCurveTo(x+sin(a)*9,y-26-u*28,x+cos(a)*r*.34,y-42-u*38);c.stroke()}
 c.restore()
}
function surge(c,x,y,r,t,level=3,wide=false,tint=''){
 const h=tint||['#406cce','#2980b9','#27cab6','#70dbff','#a17bff','#ffc974'][level-1]||'#6edbde';
 c.save();c.globalCompositeOperation='lighter';
 const n=count(wide?84:48);
 for(let i=0;i<n;i++){
  const u=fract(.83*t+rand(i+6)),v=rand(i)*2-1,px=x+v*r;
  const crest=y+sin(px*.037+3*t)*16+cos(px*.113-t*6)*5;
  const py=crest+u*(29+level*6)+(wide?0:(rand(i+90)-.5)*r*1.3);
  const w=(.52+rand(i+27))*(24+level*4);
  puff(c,px,py,w,w*1.25,h,.44*(1-u));
  puff(c,px,py-13*(1-u),w*.55,w*.45,'#c5fffb',.58*(1-u));
  c.fillStyle='#d5fffb';c.fillRect(px+10*sin(i+u),py-68*u*(1-u),1.4,1.8)
 }
 c.restore()
}
function thunder(c,x,y,r,t,level=4){
 c.save();
 c.globalCompositeOperation='source-over';puff(c,x,y,r*.82,r*.52,'#252944',.42);
 c.save();c.translate(x,y);c.scale(1,.38);
 for(let i=0;i<5;i++){const a=i*2.4+rand(i)*.7,d=r*(.28+.62*rand(i+8));c.strokeStyle=i%2?'#9bc7ff8c':'#d8f6ffb8';c.lineWidth=.8+rand(i+3);c.beginPath();c.moveTo(cos(a)*d*.18,sin(a)*d*.18);c.lineTo(cos(a+.23)*d*.64,sin(a+.23)*d*.64);c.lineTo(cos(a-.1)*d,sin(a-.1)*d);c.stroke()}
 c.restore();c.globalCompositeOperation='lighter';
 puff(c,x,y,r*1.04,r*.8,'#4046ab',.5);
 // 蓄压先收束，再沿折线释放；短促亮核避免雷电动画只剩随机分叉。
 const charge=.5+.5*sin(t*23);
 halo(c,x,y,r*(.18+.08*charge),'#d9f6ff',.22+.18*charge);
 for(let i=0;i<4;i++){
  const a=i*1.57+t*.7,rr=r*(.34+.18*charge);
  c.strokeStyle='#b9eaff77';c.lineWidth=.8;c.beginPath();c.moveTo(x+cos(a)*rr*.35,y+sin(a)*rr*.16);c.lineTo(x+cos(a+.18)*rr,y+sin(a+.18)*rr*.42);c.stroke()
 }
 const n=level>=5?5:3;
 for(let i=0;i<n;i++){
   const a=i*2.43+.21*t,v=i*2.41+1.9,s=fract(.93*t+i*.381);
   lightning(c,x+.91*r*cos(a),y+.84*r*sin(a),x+.62*r*cos(v),y+.69*r*sin(v),s*.65,i*23,.26+level*.048,false)
 }
 if(level>=3){halo(c,x,y,r*.42,'#afd8ff',.18+.08*sin(t*19));NightSky.star(c,x,y,3+level*.7,'#d9f6ff')}
 c.restore()
}
 function fly(c,x,y,r,t,col){
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<count(9);i++){
   const u=fract(rand(i+73)+t*1.35),px=x+(rand(i+19)-.5)*r*1.7,py=y+r*.7-u*r*1.55;
   c.strokeStyle=i%2?col+'70':'#fff4c97a';c.lineWidth=.8;c.beginPath();c.moveTo(px,py+10+u*14);c.lineTo(px,py);c.stroke()
  }
  for(let i=0;i<count(27);i++){
   const u=fract(rand(i)+t*.98),a=i*2.4,d=r*sqrt(rand(i+121));
   const px=x+cos(a)*d+(u-.5)*r*.48,py=y+sin(a)*d-u*25;
   puff(c,px,py,12,9,col,.73*sin(PI*u));c.fillStyle='#fffae8';c.fillRect(px,py,1.6,2.2)
  }
  c.restore()
 }
function field(c,k,x,y,r,t,l=4,n=0){
 if(r<1)return;
 if(k==='frost')frost(c,x,y,r,t,l,n);
 else if(k==='arc')thunder(c,x,y,r,t,l);
 else if(k==='meteor')fire(c,x,y,r,t,22,l===6);
 else if(k==='siren')surge(c,x,y,r,t,l);
 else if(k==='drone')fly(c,x,y,r,t,'#ffcd73');
 else wind(c,x,y,r,t,'#ffc177',44)
}
return {prism,puff,wind,frost,fire,surge,thunder,fly,field}
})();
