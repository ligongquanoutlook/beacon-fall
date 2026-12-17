// 离线生成原创程序纹理。第一组是上升气流循环，第二组是一次性冲击，余下为烟尘、焦土、熔核和光斑。
'use strict';
const fs=require('node:fs'),path=require('node:path'),{crc32,deflateSync}=require('node:zlib');
const S=144,W=S*8,stride=W*4+1,data=Buffer.alloc(stride*W);
let seed=4193;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const tile=Float32Array.from({length:256*8},()=>rnd()*2-1);
const mix=(a,b,t)=>a+(b-a)*t, sat=a=>Math.min(1,Math.max(0,a)), ease=t=>t*t*(3-2*t);
const smooth=(l,h,x)=>ease(sat((x-l)/(h-l)));
function noise(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=ease(x-a),v=ease(y-b);
 const i=a&255,j=(a+1)&255,k=(b&7)*256,l=((b+1)&7)*256;
 return mix(mix(tile[k+i],tile[k+j],u),mix(tile[l+i],tile[l+j],u),v)
}
function fbm(x,y){
 return noise(x,y)*.55+noise(x*2+71,y*2)*.27+noise(x*4+25,y*4)*.135+
   noise(x*8+11,y*8)*.07+noise(x*16+30,y*16)*.035+noise(x*32+41,y*32)*.018;
}
const palette=[[30,19,28],[88,24,12],[218,42,6],[254,83,9],[255,141,14],[255,201,51],[255,230,111],[255,252,200],[255,255,246]];
function heat(t,alpha){
 t=sat(t)*7.999;const i=t|0,a=palette[i],b=palette[i+1],f=t-i;
 return [mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f),255*sat(alpha)]
}
function fire(x,y,t){
 const h=(1-y)*.5,u=x*2.75,v=h*3.1-t*8;
 const sweep=fbm(25+u*.78,v*.5-t*4);
 const warp=fbm(101+u+.94*sweep,v+.28*sweep);
 const shape=x+(sweep*.46+warp*.26)*(.24+h);
 const curl=fbm(12+u*1.5+sweep*1.24,v+warp*.84);
 const flame=.86-1.22*h-.82*shape*shape-.27*Math.abs(shape)+(.41+.48*h)*warp+curl*.5;
 const edge=smooth(0,.19,h+.1*warp-.095*x*x)*smooth(0,.065,h)*smooth(.995,.77,h)*smooth(.99,.66,Math.abs(x));
 const alpha=smooth(-.19,.2,flame)*edge;
 return heat(flame*.96+.16+curl*.27,alpha)
}
function explosion(x,y,t){
 const d=Math.hypot(x,y),u=x*2.9+67,v=y*2.9+t*.95;
 const n=fbm(u,v),k=fbm(u*1.85+n*.9,v*1.85+.42*n);
 const q=fbm(157+u+.9*k,v-.7*n);
 const veins=Math.abs(k+.39*q);
 const shape=(.49+.22*t)-d+q*.35+n*.16+veins*.2;
 const fraction=smooth(-.12,.09,shape)*smooth(1,.76,d)*smooth(1,.49,t);
 const temp=1.13-d*.77-t*1.18+(veins-.22)*1.42+.57*q-.16*n;
 const ash=52+40*n+55*k+42*shape;
 const c=heat(temp,1),f=smooth(-.1,.23,temp);
 return [mix(ash*1.04+13,c[0],f),mix(ash*.91,c[1],f),mix(ash*.95,c[2],f),fraction*(123+132*f)]
}
function smoke(x,y,i){
 const n=fbm(x*3+16*i,y*3),v=fbm(i*15+x*4+n*.98,y*4-n*.73);
 const d=Math.hypot(x,y)+v*.22+n*.25,z=42+n*34+v*29-y*19;
 return [z*1.16+8,z,z*1.1+6,197*smooth(.98,.28,d)*smooth(1,.81,Math.hypot(x,y))]
}
function stone(x,y,i,rock){
 const s=i*13.72,q=fbm(x*4+s,y*4),r=fbm(x*8-8.1,y*9+s),d=Math.hypot(x,y);
 const v=rock?4:8,xx=s+x*v+q*.61,yy=y*v+r*.51;
 let d1=99,d2=99;
 for(let a=Math.floor(xx)-1;a<=Math.floor(xx)+1;a++)for(let b=Math.floor(yy)-1;b<=Math.floor(yy)+1;b++){
   const tx=xx-a-.5-.42*noise(a*9,b),ty=yy-b-.5-.42*noise(b*7,a);
   const dd=tx*tx+ty*ty;
   if(dd<d1){d2=d1;d1=dd}else if(dd<d2)d2=dd
 }
 const crack=Math.sqrt(d2)-Math.sqrt(d1),m=.5+q*.67+r*.51;
 const ridge=Math.exp(-crack*(rock?12:21))*sat(m*1.62);
 const rad=d+.095*q+.07*r;
 if(rock){
   const hot=heat(.15+ridge*.81+smooth(.36,.9,rad)*.49+y*.42+r*.31,smooth(.91,.846,rad));
   return hot
 }
 const t=.13+.18*q+ridge*.93-.2*rad;
 const co=heat(t,1),dark=16+r*15+q*9;
 return [Math.max(dark,co[0]),Math.max(dark*.7,co[1]),Math.max(dark+4,co[2]),smooth(.97,.45,rad)*240]
}
function pixel(i,x,y){
 if(i<24)return fire(x,y,i/24);
 if(i<48)return explosion(x,y,(i-24)/24);
 if(i<56)return smoke(x,y,i-48);
 if(i<62)return stone(x,y,i-56,i>=59);
 const d=Math.hypot(x,y),a=255*sat(Math.exp(-d*5)-.007);
 return i===62?[255,93,14,a]:[62,155,255,a]
}
for(let f=0;f<64;f++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){
 const z=1+((f&7)*S+x)*4+((f>>3)*S+y)*stride;
 if(x<1||x>S-2||y<1||y>S-2)continue;
 const c=pixel(f,(x+.5)*2/S-1,(y+.5)*2/S-1);
 if(c[3]<1)continue;
 for(let k=0;k<4;k++)data[z+k]=Math.min(255,Math.max(0,Math.round(c[k])))
}
function chunk(name,bytes){
 const buf=Buffer.alloc(bytes.length+12);buf.writeUInt32BE(bytes.length);buf.write(name,4);
 bytes.copy(buf,8);buf.writeUInt32BE(crc32(buf.subarray(4,-4)),buf.length-4);return buf
}
const head=Buffer.alloc(13);head.writeUInt32BE(W);head.writeUInt32BE(W,4);head[8]=8;head[9]=6;
const raw=Buffer.from(data);
// PNG Sub 滤波
for(let y=0;y<W;y++){
 raw[y*stride]=1;
 for(let x=5;x<stride;x++){const i=y*stride+x;raw[i]=data[i]-data[i-4]}
}
const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',head),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
fs.writeFileSync(path.join(__dirname,'源码','cinders.png'),png);
console.log(W,W,png.length);
