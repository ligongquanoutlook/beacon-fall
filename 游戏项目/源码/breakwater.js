// 光尘采用一个共享 WebGL2 粒子层。图形上下文不可用时，保留 Canvas 材质与降采样粒子。
const Breakwater=(()=>{
'use strict';
const {sin,cos,PI,abs,sqrt,min,max}=Math,clamp=x=>max(0,min(1,x)),tau=2*PI;
const seed=i=>{const x=sin(i*16.17+2.4)*13252.8;return x-Math.floor(x)};
function shape(c,pts,col,stroke=null,w=1){
 c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();
 c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function spot(c,x,y,w,h,col,border,width=1){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill();
 if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}
}
function tint(c,x,y,u,v,...stops){const g=c.createLinearGradient(x,y,u,v);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
let surface,disabled=false;
function prepare(){
 try{
 const b=document.createElement('canvas');b.width=384;b.height=280;
 const gl=b.getContext('webgl2',{alpha:true,depth:false,antialias:false,powerPreference:'low-power'});
 if(!gl)throw Error('WebGL2');
 const prog=gl.createProgram();
 const attach=(type,src)=>{
  const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));
  gl.attachShader(prog,o);gl.deleteShader(o)
 };
 attach(gl.VERTEX_SHADER,`#version 300 es
 precision highp float;
 uniform vec3 U;
 out float a;
 float rnd(float x){return fract(sin(x*13.749+42.0)*27319.5);}
 void main(){
  float id=float(gl_VertexID)+1.,j=rnd(id*1.83),k=rnd(id+12.53),s=U.y;
  float t=fract(rnd(id)+U.x*(0.54+0.58*k)),w=6.283185*j;
  vec2 p=(vec2(cos(w),sin(w))*sqrt(k))*(1.-.22*t);
  if(s<.5){p.y=p.y*.31+t*1.34-.52;p.x+=sin(j+6.*t)*.064;}
  else if(s<1.5){p.y+=.27-.5*t;p.x+=.06*sin(j+8.*t);}
  else{p=vec2(1.96*j-.98,(1.-abs(2.*j-1.))*.16+.60*t-.32+sin(w*8.+U.x*8.)*.1);}
  gl_Position=vec4(p*.95,0.,1.);
  gl_PointSize=(1.5+5.6*rnd(id+17.2))*U.z;
  a=sin(t*3.141593)*(.36+.64*k);
 }`);
 attach(gl.FRAGMENT_SHADER,`#version 300 es
 precision mediump float;
 in float a;
 uniform vec3 C;
 out vec4 px;
 void main(){vec2 q=gl_PointCoord-.5;float v=max(0.,1.-length(q)*2.);
 float gain=a*v*v;px=vec4(mix(C,vec3(1.),v*v)*gain,gain);}`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);const u=gl.getUniformLocation(prog,'U'),col=gl.getUniformLocation(prog,'C');
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 b.addEventListener('webglcontextlost',()=>{disabled=true;surface=null});
 return (c,x,y,w,h,t,mode,color,n)=>{
   gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform3f(u,t,mode,mode===1?1.16:1);
   const rgb=parseInt(color.slice(1),16);
   gl.uniform3f(col,(rgb>>16)/255,(rgb>>8&255)/255,(rgb&255)/255);
   gl.drawArrays(gl.POINTS,0,n);
   c.drawImage(b,x-w,y-h,2*w,2*h)
 }
 }catch{disabled=true;return null}
}
function dust(c,x,y,w,h,t,mode,color,n){
 c.save();c.globalCompositeOperation='lighter';
 if(AuroraArt.opts.level>0&&!disabled&&(surface||=prepare())){
   surface(c,x,y,w,h,t,mode,color,AuroraArt.count(n))
 }else{
   c.fillStyle=color;
   for(let i=0;i<n*.22;i++){
     const q=(t*.9+seed(i))%1;
     const v=2*seed(i+111)-1;
     const y0=mode===2?sin(i+q)*.22-.36*q:mode===1?q*1.7-.84:.5-q*1.35;
     c.globalAlpha=.76*sin(PI*q);c.fillRect(x+v*w*(mode===2?1:.85),y+y0*h,1.4,1.9)
   }
 }
 c.restore()
}
// 弹体用常规混合保留明暗边界，短尾带队长色。近距离按实际路程截短。
function tracer(c,length,r,n,h,stars){
 if(length<2)return;
 const w=4.4+.33*r+.17*n,body=min(16+r*.65,length),L=min(length,64+r*2+n*2);
 const tip='#fffde3',edge=n>=3?h:r>=4?'#ff823b':'#ffb52c';
 NightSky.halo(c,-body*.47,0,19+w,edge,.84);
 shape(c,[-L,0,-body*.86,-w*1.23,-3,0,-body*.86,w*1.23],tint(c,-L,0,-5,0,h+'00',h+'bd',edge));
 shape(c,[-L*.83,0,-body*.65,-w*.55,-3,0,-body*.65,w*.55],tint(c,-L*.83,0,0,0,edge+'14','#ffcb47',tip));
 if(n>=2||stars>=2)for(const k of [-1,1]){
   shape(c,[-L*.65,k*w*1.85,-body*.84,k*w*.98,-body*1.1,k*w*1.49],h)
 }
 // 黄铜弹肩、白热弹头与暗边，即使经过白色爆闪也保留形状。
 c.beginPath();c.moveTo(-body,-w*.82);c.lineTo(-body*.55,-w);
 c.quadraticCurveTo(-body*.21,-w,0,0);c.quadraticCurveTo(-body*.21,w,-body*.55,w);
 c.lineTo(-body,w*.82);c.closePath();c.strokeStyle='#421d0eee';c.lineWidth=2.6;c.stroke();
 c.fillStyle=tint(c,0,-w,0,w,'#fff6a4','#fffef8','#ffcd54',edge,'#ee5714');c.fill();
 spot(c,-body*.48,-w*.09,body*.36,w*.48,'#fffef3');
 c.fillStyle='#fff6b7';c.fillRect(-body-1,-w*.88,2.3,1.76*w)
}
function shot(c,e,p){
 const {x,y,tx,ty,rank:r,color:h,tier:n}=e,dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
 c.save();c.translate(x,y);c.rotate(a);c.lineCap='round';
 if(e.muzzle){
   const l=min(d*.29,29+r*1.4)*(1-.53*p),w=7+r*.4;
   c.globalAlpha*=(1-p)**1.4;
   NightSky.halo(c,3,0,27,'#ffaf33',.86);
   shape(c,[-3,0,4,-w,7,-w*.4,l,0,7,w*.4,3,w],tint(c,0,0,l,0,'#fffac5','#ffc046','#ff7a1244'));
   spot(c,4,0,6,3,'#ffffff');
   for(const k of [-1,1])shape(c,[2,0,l*.48,k*(w+4),9,k*2],'#fff0a6')
 }else if(e.impact){
   c.translate(d,0);c.globalAlpha*=1-p;
   // 慢帧可能跨越一次近战飞行。只在真实命中时短暂保留末段弹影。
   if(p<.34){c.save();c.globalAlpha*=1-p/.34;tracer(c,d*.32,r,n,h,0);c.restore()}
   NightSky.halo(c,0,0,19+r*1.5,h,.96);
   spot(c,0,0,4*(1-p),3*(1-p),'#fffadc');
   for(let i=0;i<4+n;i++){
    const u=i*2.39,b=4+p*(13+r);shape(c,[cos(u)*b,sin(u)*b,cos(u+.47)*b,sin(u+.47)*b,cos(u)*(b+8),sin(u)*(b+8)],i%2?h:'#fff4c7')
   }
 }else{
   const travel=d*clamp(p);
   c.translate(travel,0);
   tracer(c,min(travel,d*.32),r,n,h,e.stars)
 }
 c.restore()
}
const beams=['#67baff','#57bfff','#51efe8','#7991ff','#ffb03b','#fa704c','#ffe487'];
function lance(c,x,y,u,v,level,t,fade=1,hue=null){
 const l=min(6,max(1,level||1)),h=hue||beams[l],d=Math.hypot(u-x,v-y);
 if(d<1||fade<=0)return;
 c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));c.globalCompositeOperation='lighter';
 const w=[0,.86,1.18,1.77,2.55,3.4,4.65][l]*(.85+.15*cos(t*29));
 c.globalAlpha*=clamp(fade);const ray=c.createLinearGradient(0,-4*w,0,4*w);
 for(const [k,s] of [[0,'00'],[.32,'35'],[.44,'a2'],[.5,'fa'],[.56,'a2'],[.68,'35'],[1,'00']])ray.addColorStop(k,h+s);
 c.fillStyle=ray;c.fillRect(0,-4*w,d,8*w);
 shape(c,[0,-w*.21,d,-w*.50,d,w*.50,0,w*.21],'#fffef4');
 if(l>=3)for(const side of [-1,1]){
   const sy=w*1.34*side,b=(t*3.5+side*.21+1)%1*d;
   shape(c,[max(0,b-32),sy,b,sy-.27*w,min(d,b+12),sy,b,sy+.27*w],h)
 }
 NightSky.halo(c,0,0,7+w*2,h,.56);NightSky.halo(c,d,0,9+w*4,h,.9);
 spot(c,d,0,2+w,1+w,'#fff9dd');
 for(let i=0;i<l+2;i++){
   const a=i*2.4,s=(t*4+seed(i))%1,b=(6+l*4)*s;
   spot(c,d+cos(a)*b,sin(a)*b,1.7*(1-s)+.2,.92,i%2?h:'#fffbcf')
 }
 c.restore()
}
// 机翼、玻璃座舱、尾喷口分别着色，共用一套姿态和受光方向。
function craft(c,x,y,angle,scale,accent,t,bank=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.lineJoin='round';
 const ink='#041327';
 for(const side of [-1,1]){
  c.save();c.scale(1,side*(1+bank*side*.22));const L=24+5*sin(t*35+side);
  const fire=tint(c,-15,0,-15-L,0,'#fffaff',accent+'a8',accent+'00');
  shape(c,[-12,4,-16-L,8,-13,11],fire);
  shape(c,[10,1,-1,14,-15,24,-18,21,-11,7,-18,2],tint(c,-9,1,-8,24,'#accadc','#436582','#1c3554','#7393a7'),ink,1.55);
  shape(c,[7,4,-15,21,-11,13,-9,8],accent);
  shape(c,[-6,10,-14,18,-8,7],'#102542');
  shape(c,[-17,5,-10,4,4,5,8,7,-4,11,-17,10],tint(c,-6,4,-6,11,'#e4f6ff','#7799ab','#213d59'),ink,1.1);
  shape(c,[-19,3,-19,14,-10,9,-7,4],accent,ink,1.1);
  spot(c,-18,7.5,2,2.7,'#fffccd',accent,1);NightSky.halo(c,-19,8,9,accent,.75);c.restore()
 }
 shape(c,[24,0,7,-5,-14,-5,-20,0,-14,5,7,5],tint(c,0,-5,0,5,'#fffefa','#a5c9d9','#314e6b'),ink,1.48);
 shape(c,[13,0,5,-3.5,-3,-3.3,-6,0,-3,3.3,5,3.5],tint(c,0,-4,0,3,'#dcffff','#18a2d3','#10284c'),ink,1.12);
 shape(c,[13,0,19,-1.2,24,0,19,1.2],accent);spot(c,3,-1.6,3,.7,'#cfffff');c.restore()
}

// 由近及远的非闭合声压前锋，宽度与战斗判定共用同一个截面。
const soundHue=['#669ed2','#54b4eb','#31ecc3','#6e78ff','#cb57fe','#ff425d','#ff9c46'];
function sound(c,w,u,t,boost=false){
 if(!w||u<=0||u>=1)return;
 const l=w.lv,h=soundHue[l],warm=l>=5,core=warm?'#fff3b5':'#ddffff';
 const width=w.base+(w.width-w.base)*u,x=w.origin+u*w.dx,y=665-u*w.reach;
 c.save();c.translate(x,y);c.globalAlpha*=min(1,u*11,(1-u)*8)*(boost?.78:.98);
 c.globalCompositeOperation='lighter';const strength=l/6;
  const bend=(v,d)=>v*v*(12+width*.21)+4*sin(v*8+10*t)+2*sin(v*25-6*t)+d;
  // 沿波前卷入空气和碎屑，每股气流速度不同，中心亮、两侧逐渐消散。
  const count=33+l*6;
  for(let i=0;i<count;i++){
    const v=2*((i+seed(i)*.73)/count)-1,dy=bend(v,0),x0=v*width;
    const life=(t*(1.4+seed(i+17))+seed(i+23))%1,k=1-v*v;
    const len=(15+64*strength)*(.24+.76*life)*(.66+.34*seed(i+45));
    c.save();c.translate(x0,dy);c.rotate(v*.52+.04*sin(20*t+i));
    c.globalAlpha*=k*(.45+.55*sin(PI*life));
    Matter.puff(c,0,9,13+strength*8,15+strength*9,h,.42);
    Matter.puff(c,0,0,11,4+strength*3,core,.53);
    const s=3+5*seed(i+3),tilt=4*sin(t*14+i*3);
    c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(tilt-s,len*.34,tilt,len);
    c.quadraticCurveTo(tilt+s*.45,len*.35,s,0);c.closePath();
    c.fillStyle=tint(c,0,0,0,len,core,h+'ac',h+'00');c.fill();
    if(i%2){
      const a=sin(life*PI),px=(seed(i+99)-.5)*24*a,py=-a*(5+21*strength)+life*8;
      c.translate(px,py);c.rotate(4*life+i);c.globalAlpha*=a;
      shape(c,[-2,0,.6,-1.1,2.4,1,-1,1.6],i%3?'#ba9275':core)
    }
    c.restore()
  }
 dust(c,0,16,width,54+l*8,t,2,h,75+l*22);c.restore()
}
function lava(c,x,y,r,t,gold=false){
 // 暗色焦岩衬底，熔隙从落点裂开，余烬沿裂口喷出。
 const extent=r*clamp(t*4.3);if(extent<2)return;
 c.save();c.translate(x,y);const h=gold?'#ffb32f':'#fa4b0b';
 NightSky.halo(c,0,0,extent*1.06,'#321016',.74);
 for(let i=0;i<8;i++){
  const a=i*2.4,d=extent*(.62+.36*seed(i));c.save();c.rotate(a);
  const path=new Path2D();path.moveTo(0,0);const offset=seed(i+20)*.23;
  for(let j=1;j<=5;j++){
   const v=d*j/5,w=(seed(i*91+j)-.5)*d*.22+v*offset;
   path.lineTo(v,w);
   if(j===2||j===4){path.lineTo(v+d*.15,w-d*.12);path.moveTo(v,w)}
   if(j%2)Matter.puff(c,v,w,18,9,h,.49+.29*sin(9*t+i+j))
  }
  for(const [col,width] of [['#1e0b12bc',6],[h+'c9',3.1],[gold?'#fff4b7':'#ffcf88',1.1]]){
   c.strokeStyle=col;c.lineWidth=width;c.stroke(path)
  }
  c.restore()
 }
 c.globalAlpha*=.83;Matter.fire(c,0,2,extent*.82,t,11,gold);
 dust(c,0,-22,extent*.91,min(110,extent),t,0,h,122);c.restore()
}
function ice(c,x,y,r,t,l,kind,tier=0){
 const cage=kind===0,barrage=kind===1,lv=min(6,max(1,l)),f=clamp(t*6);
 const h=(barrage?['','#67c8fc','#75faff','#4987ff','#6253ff','#b062fa','#fa8dff']:['','#79a5dc','#5cdaff','#18cddc','#4184ef','#5d65e9','#6bffda'])[lv];
 c.save();c.translate(x,y);c.globalAlpha*=f;
 NightSky.halo(c,0,0,r,h,.21+.036*l);
 const n=lv===1?6:lv===2?10:cage?8+lv*2:7+lv;
 for(let i=0;i<n;i++){
  const a=i*2.4+.17*sin(i),d=r*(cage?.61+.28*seed(i):.86*sqrt((i+.5)/n)),u=cos(a)*d,v=sin(a)*d;
  const q=clamp((t-.16*seed(i+63)-.001*d)*6),size=(13+lv*(cage?9:3)+tier*2)*(.66+seed(i+9)*.8)*(1-(1-q)**3);
  Matter.puff(c,u,v,r*.36,r*.24,h,.39*q);
  if(barrage){
   const prog=clamp((t-.018*i)*1.7);
   const sx=u*1.11,sy=v*.6-r*.65-40,ax=u*.7,ay=v;
   const s=sx+(ax-sx)*prog,m=sy+(ay-sy)*prog;
   c.save();c.translate(s,m);c.rotate(Math.atan2(ay-sy,ax-sx)+PI*.5);
   c.globalAlpha*=.96-prog*.72;
   c.drawImage(Matter.prism(h,i%3),-size*.21,-size*.94,size*.42,size*1.66);c.restore()
  }else{
   c.save();c.translate(u,v);c.rotate((cage?-.45:.27)*cos(a)+.17*sin(i));
   c.drawImage(Matter.prism(h,i%3),-size*.21,-size,size*.45,size);
   if(cage&&lv>=4){c.rotate(.5);c.drawImage(Matter.prism(h,2),-size*.1,-size*.51,size*.25,size*.63)}
   c.restore()
  }
 }
 if(lv>=4)dust(c,0,-17,r,r*.95,t,1,h,30+l*24);
 c.restore()
}
function crystal(c,x,y,ax,ay,l,t,idx){
 const u=clamp(t/.25),a=(idx||0)*2.4;
 const cx=ax+cos(a)*69,cy=ay-67+sin(a)*31;
 const i=cx+(x-cx)*u,j=cy+(y-cy)*u-45*u*(1-u);
 c.save();c.translate(i,j);c.rotate(Math.atan2(y-cy-45*(1-u*2),x-cx)+PI*.5);
 const hue=l>=5?'#e16eff':'#715fff',w=l>=5?9:6;
 NightSky.halo(c,0,0,24,hue,.83);
 if(u<1){
  shape(c,[-w,0,w,0,0,66],tint(c,0,0,0,66,hue,hue+'00'));
  c.drawImage(Matter.prism(hue,0),-w,-26,w*2,45)
 }else Matter.wind(c,0,0,44,t,hue,16,35);
 c.restore()
}
function mark(c,m){
 const u=m.age/m.life,h=m.kind;
 c.save();c.translate(m.x,m.y);c.scale(m.r,m.r*.8);c.globalAlpha*=clamp(1-u)*(m.big?.58:.42);
 const fire=h==='fire',snow=h==='ice',electric=h==='spark'||h==='ion';
 const tint=fire?'#28151a':snow?'#b3edff':electric?'#7991e4':'#191632';
 for(let i=0;i<13;i++){
   const angle=2.39*i,d=.77*sqrt(seed(i));
   const x=cos(angle)*d,y=sin(angle)*d;
    const b=.11+seed(i+4)*.16,a=.06+seed(i+21)*.19;
    shape(c,[x-b,y,x-b*.4,y-a*.49,x+b*.65,y-a*.76,x+b,y+a*.44,x-.03,y+a*.53],tint+'79');
   if(fire||snow||electric){
     const v=.9+.1*sin(i+m.age*8);c.globalAlpha*=(1-u*.11);
     shape(c,[x,y-.028,x+.21*v,y-.13,x+.09,y,x-.06,y+.03],fire?'#ff7623':snow?'#d9faff':'#87deff')
   }
 }
 c.restore()
}

// 值守队员 3/4 立体俯视背影：背对镜头、面朝北方尸潮，肩臂与武器随 aim 实时偏转瞄准。
function scout(c,id,t,aim,punch,lift,side){
 const ink='#09131f';
 const uniform=['#14607f','#9b5622','#d4ebe3','#a82c38','#4f3f88','#c97c1e'][id];
 const shade=['#0a2838','#4f2810','#6d968a','#53141c','#241c44','#68380b'][id];
 const lit=['#3ba7c6','#e3964a','#f4fffb','#df585b','#8672cf','#f5b856'][id];
 const pale=['#64ddf0','#ffc860','#74f2c9','#ff9e58','#d4b2ff','#ffe596'][id];
 const hair=['#1f2331','#4f5663','#38222c','#231d2d','#1f2040','#562815'][id];
 const aimX=max(-1,min(1,(aim||0)*1.45))*(side?-1:1);
 const bob=.75*sin(t*3+id),sway=sin(t*2.4+id*1.3);
 const recoil=punch*2.6,raise=lift*3.2;
 const bodyGrad=tint(c,-15,0,15,0,lit,uniform,shade,'#0c1a27');
 const limbGrad=tint(c,-5,0,5,0,lit,uniform,shade);
 c.save();c.lineJoin='round';c.lineCap='round';
 function box(x,y,w,h,r,col,edge=ink,size=1.45){
  c.beginPath();
  if(typeof c.roundRect==='function')c.roundRect(x,y,w,h,r);
  else{
   const rr=min(r,w*.5,h*.5);
   c.moveTo(x+rr,y);c.arcTo(x+w,y,x+w,y+h,rr);c.arcTo(x+w,y+h,x,y+h,rr);
   c.arcTo(x,y+h,x,y,rr);c.arcTo(x,y,x+w,y,rr);c.closePath();
  }
  c.fillStyle=col;c.fill();
  if(edge){c.lineWidth=size;c.strokeStyle=edge;c.stroke()}
 }
 function pen(x,y,u,v,col,w=1.3){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 // 脚下环境接触阴影与防波墙顶站位透视
 spot(c,2,21.5,24,5.4,'#020b175c');spot(c,0,20,16.5,3.3,'#020b17d6');
 // 双腿与防滑靴（背视鞋跟朝向镜头，略微外八扎根墙顶）
 for(const i of [-1,1]){
  const lx=i*6.4;
  box(lx-4.8,6,9.6,12.5,3,tint(c,lx-5,0,lx+5,0,'#46586e','#253447','#121d2b'),ink,1.4);
  box(lx-5.5,14.2,11,6.4,2.8,'#131e2c',ink,1.45);
  pen(lx-3.4,16.4,lx+3.4,16.4,'#5e7385',1.2);
  pen(lx-2.6,18.4,lx+2.6,18.4,'#2b3b4e',1.1);
 }
 c.translate(0,bob+recoil*.75-raise);
 // 武器与发射器先置于躯干与右肩北侧，确保指向正上方尸潮（-y）
 c.save();
 c.translate(aimX*2.4+10.5,-8-raise*.65);
 c.rotate(aimX*.52-.06*punch-.34*lift);
 if(id===0||id===3){
  // 步枪 / 热成像卡宾枪（朝北）
  const gunW=id===3?4.4:3.8,gunL=id===3?24:22;
  box(-gunW*.5,-gunL,gunW,gunL,1.6,tint(c,-gunW,0,gunW,0,'#6c8697','#293c4d','#121f2b'),ink,1.3);
  box(-gunW*.65,-gunL+4,gunW*1.3,7,1.3,pale,ink,1);
  pen(0,-gunL,0,-gunL-4,'#c9e9f5',1.8);
  if(punch>.08){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=clamp(punch*1.3);
   NightSky.halo(c,0,-gunL-5,14,'#ffb547',.9);
   shape(c,[-3.6,-gunL-3,0,-gunL-15*punch-5,3.6,-gunL-3],'#fff4b5');
   c.restore()
  }
 }else if(id===1){
  // 工程铆钉重炮 / 扳手炮管
  box(-3.6,-21,7.2,20,2,tint(c,-4,0,4,0,'#a2b3bd','#485763','#202a33'),ink,1.4);
  box(-4.8,-22,9.6,5,1.4,'#e89a3c',ink,1.1);
  pen(0,-17,0,-5,'#ffcf75',1.7);
  if(punch>.08){
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=clamp(punch*1.3);
   NightSky.halo(c,0,-24,15,'#ff9e42',.9);
   shape(c,[-4,-22,0,-35*punch-22,4,-22],'#ffebb3');c.restore()
  }
 }else if(id===2){
  // 医疗脉冲发射杖
  pen(0,2,0,-23,'#27424a',3.2);pen(0,2,0,-23,'#a9f0dc',1.3);
  spot(c,0,-23,4.2,4.2,'#6effd0',ink,1.2);
  if(punch>.08||lift>.15){
   c.save();c.globalCompositeOperation='lighter';
   NightSky.halo(c,0,-23,11+8*max(punch,lift),'#72ffd4',.85);c.restore()
  }
 }else if(id===4){
  // 科研导能棱杖
  pen(0,2,0,-24,'#251b40',3.1);pen(0,2,0,-24,'#b99aff',1.2);
  shape(c,[0,-31,5,-24,0,-17,-5,-24],'#d8b8ff',ink,1.15);
  if(punch>.08||lift>.15){
   c.save();c.globalCompositeOperation='lighter';
   NightSky.halo(c,0,-24,13+8*max(punch,lift),'#c69cff',.88);c.restore()
  }
 }else{
  // 灯塔信号长杖
  pen(0,2,0,-25,'#57331a',3.1);pen(0,2,0,-25,'#e3ae59',1.1);
  box(-4.2,-28,8.4,7.5,2.2,'#ffe9a3',ink,1.2);
  if(punch>.08||lift>.15){
   c.save();c.globalCompositeOperation='lighter';
   NightSky.halo(c,0,-24.5,14+9*max(punch,lift),'#ffd975',.9);c.restore()
  }
 }
 c.restore();
 // 躯干与风衣下摆（3/4 俯视宽肩收腰圆柱立体）
 const coatTop=-7.5,coatBot=11.5;
 if(id===0){
  // 江澜：深海蓝航海大衣下摆
  shape(c,[-13.5,coatTop,-10,coatTop-1.5,10,coatTop-1.5,13.5,coatTop,15,coatBot+3,7,coatBot+4,0,coatBot+1.5,-7,coatBot+4,-15,coatBot+3],bodyGrad,ink,1.55);
  pen(0,-6,0,coatBot+1,'#091f2d',1.5);
  pen(-5,-4,-6.5,coatBot+2,'#2d8fad',1);pen(5,-4,6.5,coatBot+2,'#0c2a3a',1);
 }else if(id===1){
  // 秦叔：暖棕厚实工装夹克
  box(-14.5,coatTop,29,18,5,bodyGrad,ink,1.6);
  box(-13,7,26,4,1.2,'#2a1c12',ink,1.1);
 }else if(id===2){
  // 沈青：薄荷白收腰医疗风衣
  shape(c,[-12.5,coatTop,12.5,coatTop,14.5,coatBot+2.5,0,coatBot+3.5,-14.5,coatBot+2.5],bodyGrad,ink,1.5);
  pen(-5,-3,-6.5,coatBot+1.5,'#a3d4c4',1.1);pen(5,-3,6.5,coatBot+1.5,'#649183',1.1);
 }else if(id===3){
  // 阿烁：修身战斗服 + 飘动绯红短披风
  box(-12.5,coatTop,25,17,4.5,bodyGrad,ink,1.45);
  const flap=2.2*sway;
  shape(c,[-12,-6,12,-6,15+flap,12,4+flap*.6,14.5,-4+flap*.3,12.5,-14+flap*.7,14],tint(c,-13,-5,14,14,'#e85258','#ad2432','#571019'),ink,1.45);
  pen(-4,-2,-5+flap*.4,11,'#ff9473',1.05);pen(4,-2,5+flap*.4,11,'#6d1620',1.05);
 }else if(id===4){
  // 顾星：靛紫科研长衣
  shape(c,[-12.5,coatTop,12.5,coatTop,15,coatBot+3.5,8,coatBot+2,0,coatBot+4,-8,coatBot+2,-15,coatBot+3.5],bodyGrad,ink,1.5);
  pen(-6,-3,-7.5,coatBot+2,'#8f78db',1.05);pen(6,-3,7.5,coatBot+2,'#261b47',1.05);
 }else{
  // 唐梨：暖金折褶灯塔斗篷
  const wave=1.6*sway;
  shape(c,[-14,-7,14,-7,17+wave,11.5,9+wave*.5,13.5,0,12,-9+wave*.4,13.5,-17+wave,11.5],bodyGrad,ink,1.55);
  pen(-6,-4,-8+wave*.3,11,'#ffe096',1.15);pen(0,-5,wave*.2,11.5,'#784114',1.2);pen(6,-4,8+wave*.3,11,'#8d4f17',1.1);
 }
 // 双臂（背视肩线 + 抬手与射击后坐）
 for(const i of [-1,1]){
  const rightArm=i>0;
  c.save();c.translate(i*12.5,-4);
  c.rotate(i*(-.22-(rightArm?.42*punch:0)-1.45*lift)+aimX*(rightArm?.22:.08));
  box(-4.2,-2,8.4,13.2,3.8,limbGrad,ink,1.4);
  box(-4.5,-2.5,9,4.6,2.2,pale,ink,1.1);
  box(-3.9,7.8,7.8,5.4,2.4,'#162332',ink,1.25);
  c.restore()
 }
 // 角色专属背包（背影视角最核心的辨识层）
 if(id===0){
  // 江澜：航标背包 + 背带 + 发光罗盘条
  pen(-8,-7,-6,7,'#0d2030',2.2);pen(8,-7,6,7,'#0d2030',2.2);
  box(-9.5,-5.5,19,14.5,3.5,tint(c,-10,0,10,0,'#2c4d63','#172d3d','#0c1924'),ink,1.45);
  box(-6.8,-3,13.6,8,2,'#264152',ink,1);
  pen(-4.5,1.2,4.5,1.2,pale,1.8);box(-2.5,-9,5,4.2,1.2,'#0d1e2b',pale,.9);
  spot(c,0,-10.2,2.1,1.6,pale);
 }else if(id===1){
  // 秦叔：双压气罐背包 + 阀门
  for(const i of [-1,1]){
   box(i*5.2-4,-6.5,8.4,15,3.8,tint(c,i*5.2-4,0,i*5.2+4,0,'#ffd27a','#c77a28','#643810'),ink,1.4);
   box(i*5.2-2.6,-8.6,5.2,3,1,'#7d8b96',ink,1);
   pen(i*5.2-2.8,1.5,i*5.2+2.8,1.5,'#4a2a0f',1.5);
  }
  box(-9.5,-1.5,19,4.2,1.2,'#34424d',ink,1.1);
 }else if(id===2){
  // 沈青：白绿十字医疗药箱
  box(-9.5,-5.5,19,14.5,3.2,tint(c,-10,0,10,0,'#f6fffb','#cce5dc','#84ab9e'),ink,1.45);
  box(-4.2,-8,8.4,3.1,1.1,'#3a6357',ink,1);
  pen(-4.2,1.8,4.2,1.8,'#18b888',2.8);pen(0,-2.4,0,6.0,'#18b888',2.8);
 }else if(id===3){
  // 阿烁：双肩热成像翼
  for(const i of [-1,1]){
   c.save();c.translate(i*10.5,-5.5);c.rotate(i*(.28+.05*sway));
   shape(c,[0,-2,i*11,-9,i*13,1,i*6,6,0,4],tint(c,0,-8,i*12,4,'#ff8c59','#4c5a6c','#1a2533'),ink,1.25);
   pen(i*3,-1,i*10,-4.5,pale,1.4);c.restore()
  }
  box(-6.5,-4.5,13,9.5,2.4,'#25303d',ink,1.2);spot(c,0,0,2.4,2.4,'#ff9152',ink,.9);
 }else if(id===4){
  // 顾星：悬浮三棱核心背包
  box(-8,-4.5,16,12.5,3,'#231b3d',ink,1.35);
  const fY=1.2*sin(t*4.5);
  c.save();c.translate(0,fY);
  shape(c,[0,-9.5,7.5,2.5,-7.5,2.5],tint(c,-7,-9,8,3,'#f0dcff','#8c63e8','#3c2478'),ink,1.2);
  c.save();c.globalCompositeOperation='lighter';NightSky.halo(c,0,-1.5,11,'#c79aff',.68);c.restore();
  c.restore();
  pen(-5.5,5.5,5.5,5.5,pale,1.3);
 }else{
  // 唐梨：背负声呐灯笼
  box(-8,-5,16,13,3.2,'#4f2d14',ink,1.35);
  c.save();c.translate(0,1.4);
  box(-5.2,-4.5,10.4,9.8,3.6,tint(c,-5,0,5,0,'#fff8d6','#ffc857','#b86919'),ink,1.25);
  c.save();c.globalCompositeOperation='lighter';NightSky.halo(c,0,.4,11,'#ffd97a',.62);c.restore();
  pen(-5.2,.4,5.2,.4,'#693812',1.2);c.restore();
 }
 // 颈部与躯干两侧立体边缘光（紧贴肩臂轮廓，不浮到头部）
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.42;
 pen(-13.5,9,-12.5,-4,'#ffd89e',1.15);
 pen(13.5,9,12.5,-4,'#84eeff',1.15);
 c.restore();
 // 颈部与后脑（完整背影，无五官，重点突出发型、帽后冠与领口立体光影）
 box(-9,-8,18,4.2,2,shade,ink,1.1);
 c.translate(aimX*1.6,-15.5-raise*.45);c.rotate(aimX*.14+.025*bob);
 if(id===0){
  // 江澜：深色发脚 + 大檐帽后冠
  spot(c,0,1.5,13.2,11.5,hair,ink,1.55);
  shape(c,[-15.5,-3,-16.8,-10.5,-11,-16.5,11,-16.5,16.8,-10.5,15.5,-3],tint(c,-15,-17,15,-3,'#4a6a8a','#1d3650','#0e1d30'),ink,1.65);
  box(-14.2,-5.5,28.4,4.8,1.8,'#102438',ink,1.2);
  pen(-12.5,-3.1,12.5,-3.1,'#ffc658',1.6);
  pen(-7,-13,7,-13,'#9ec6de',1.1);
 }else if(id===1){
  // 秦叔：安全帽后壳 + 宽护目镜绑带
  spot(c,0,2,12.8,10.2,hair,ink,1.5);
  c.beginPath();c.ellipse(0,-3.5,14.8,12.5,0,PI,tau);c.closePath();
  c.fillStyle=tint(c,-14,-15,14,-3,'#ffd466','#f29f24','#99550c');c.fill();
  c.lineWidth=1.6;c.strokeStyle=ink;c.stroke();
  box(-16,-4.8,32,4.4,1.8,'#d97d16',ink,1.3);
  box(-14.5,-8.5,29,3.2,1.2,'#263038',ink,1);
  pen(-10,-12,10,-12,'#fff0a8',1.2);
 }else if(id===2){
  // 沈青：马尾 + 护士帽后背
  spot(c,0,-1.5,13.5,12.5,hair,ink,1.55);
  shape(c,[-12,-10,12,-10,13.5,-16.5,-13.5,-16.5],tint(c,-12,-16,12,-10,'#ffffff','#d8f5ea','#97c9ba'),ink,1.45);
  pen(-3,-13.2,3,-13.2,'#19a87e',2);pen(0,-16,0,-10.5,'#19a87e',2);
  shape(c,[-4,4,4,4,5.5+sway*.8,16,0,18.5,-5.5+sway*.8,16],hair,ink,1.45);
  box(-4.2,3,8.4,2.8,1.2,'#74f2c9',ink,.9);
 }else if(id===3){
  // 阿烁：高马尾（随风甩动）
  spot(c,0,-1.5,13.6,12.5,hair,ink,1.55);
  const pony=2.1*sway;
  box(-4.2,-13,8.4,3.4,1.4,pale,ink,1);
  shape(c,[-5,-10,5,-10,8+pony,4,2+pony*1.2,9.5,-3+pony,5,-7+pony*.7,9],tint(c,-5,-10,8,9,'#4b3d57',hair,'#14101a'),ink,1.5);
  pen(-2,-7,2+pony*.5,2,'#ff8c52',1.2);
 }else if(id===4){
  // 顾星：双发髻 + 星辉发带
  spot(c,0,-1.5,13.5,12.4,hair,ink,1.55);
  for(const i of [-1,1]){
   spot(c,i*12.5,-9.5,6.4,6.4,tint(c,i*12.5-6,-15,i*12.5+6,-4,'#52447a',hair,'#14142b'),ink,1.45);
   pen(i*8.5,-6,i*11,-11,pale,1.8);
  }
  pen(-10,-3,10,-3,pale,1.6);
 }else{
  // 唐梨：暖金毛领绒线帽 + 顶球
  spot(c,0,2.5,12.8,10,hair,ink,1.45);
  box(-14,-13.5,28,12.5,6,tint(c,-14,-13,14,-1,'#ffbe5c','#c9781b','#733c09'),ink,1.55);
  for(let i=-9;i<=9;i+=4.5)pen(i,-11.5,i,-3.5,'#874712',1.1);
  box(-15.5,-3.2,31,5.8,2.6,tint(c,-15,-3,15,2,'#fff8e6','#e8dec3','#a89b7c'),ink,1.4);
  spot(c,0,-16,4.8,4.2,'#fff6dc',ink,1.35);
 }
 // 头部弧面边缘光：左上暖灯 #ffd89e、右侧冷雾 #84eeff
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.38;
 c.beginPath();c.arc(0,-2,13.1,PI*1.08,PI*1.38);c.strokeStyle='#ffd89e';c.lineWidth=1.1;c.stroke();
 c.beginPath();c.arc(0,-2,13.1,PI*1.62,PI*1.92);c.strokeStyle='#84eeff';c.lineWidth=1.1;c.stroke();
 c.restore();
 c.restore()
}
// 从防线向路口出击。机体、地面弹着、尾焰分别有自己的投影和衰减。
function interceptor(c,p,t,scale=.66,angle=0,bank=0){
 const {x,y,hue}=p;
 if(y< -90||y>716||p.u<0)return;
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=clamp((707-y)/51)*clamp((y+48)/103);
 // 靠近路面的一束投影
 c.save();c.translate(12,24);c.scale(scale*.86,scale*.86);
 shape(c,[0,-24,7,-3,26,15,11,11,14,22,0,16,-14,22,-11,11,-26,15,-7,-3],'#0413206a');c.restore();
 c.save();c.globalCompositeOperation='lighter';
 for(const s of [-1,1]){
  const v=8*s*scale,L=(98+13*sin(t*36+s))*scale;
  const beam=tint(c,v,10,v,L,'#fafaf5',hue+'ce',hue+'55',hue+'00');
  shape(c,[v-2.1,11,v+2.1,11,v+2.8*s+1,L,v+2.8*s-1,L],beam);
  shape(c,[v-1.6,10,v+1.6,10,v,25+sin(t*42)*3],'#fff7d4');
 }
 c.restore();
 craft(c,0,0,-PI/2,scale,hue,t,bank);c.restore()
}
function streak(c,x,y,u,v,hue,f){
 const dx=u-x,dy=v-y,d=Math.hypot(dx,dy);
 if(d<2)return;
 const k=max(0,f-min(.43,23/d)),px=x+dx*f,py=y+dy*f;
 c.save();c.globalCompositeOperation='lighter';
 c.lineCap='round';c.beginPath();c.moveTo(x+dx*k,y+dy*k);c.lineTo(px,py);
 c.strokeStyle=hue+'8f';c.lineWidth=3.4;c.stroke();c.lineWidth=1.27;c.strokeStyle='#fff6d4';c.stroke();
 NightSky.halo(c,px,py,5,hue,.78);c.restore()
}
function punch(c,x,y,t,hue,w){
 if(t<0||t>=1)return;
 c.save();c.translate(x,y);
 c.globalAlpha*=1-t;
 Matter.puff(c,0,-t*15,10*w,7*w,'#15232b',.82);
 c.globalCompositeOperation='lighter';
 const r=w*(11+6*t);
 NightSky.halo(c,0,0,r*1.56,hue,.8);
 spot(c,0,0,5*w*(1-t)+.1,3*w*(1-t)+.1,'#fff7c3');
 for(let j=0;j<7;j++){
   const a=(j+1)*2.4,L=(.41+seed(j)*1.5)*r,dx=cos(a)*L,dy=sin(a)*L*.76-7;
   const x=dx*t,y=dy*t;
   shape(c,[x-1.2,y,x+1.2,y,x+dx*.41,y+dy*.41],j%3?hue:'#ffedbc')
 }
 c.restore()
}
function airRaid(c,f){
 const t=f.age;
 for(const [i,a] of f.air.entries()){
   const p=AirWing.pose(a,t),{u,x,y,front,tx,hue}=p;
   if(u<0||y< -90)continue;
   const k=clamp((u+.005)*14)*clamp((y+30)/87);
   const inside=Math.abs(front-a.y)<a.extent;
   c.save();c.globalAlpha*=k;
   const turn=Math.atan2(tx-x,Math.max(60,y-front));
   const scale=f.s?.54:f.mix?.69:a.row?.64:.59;
   if(inside&&front<677&&front>128){
     // 从两侧枪口交替射击，下一串弹着随飞机前移。
     const n=u*12+i*.31;
     for(const j of [-1,1]){
       const h=(n+(j===1?.5:0))%1;
       streak(c,x+8*j,y-8,tx+8*j,front-5,hue,h);
       if(h<.37)NightSky.halo(c,x+8*j,y-9,8,hue,.92)
     }
     for(let j=0;j<3;j++){
       const a0=(n%1+j)/12,b=AirWing.pose(a,t-a0);
       if(b.front>665||Math.abs(b.front-a.y)>a.extent)continue;
       const bx=b.tx+sin(33*(t-a0)+i)*9;
       punch(c,bx,b.front,a0*4,hue,.81)
     }
   }
   interceptor(c,p,t,scale,turn,.35*sin(u*6+i));
   c.restore()
 }
}
function airImpact(c,e,t){
 const {air,x,y}=e,h=air.hue,v=e.age;
 if(v<.103){
  c.save();c.globalCompositeOperation='lighter';
  const bx=air.x,by=air.y;
  const width=air.kind==='磁轨'?3.8:air.kind==='掩护'?1.6:2.6;
  const step=air.kind==='掩护'?Math.min(.91,v*8):0;
  c.beginPath();c.moveTo(bx+(x-bx)*step,by-8+(y-by)*step);c.lineTo(x,y-8);
  c.strokeStyle=h+'8f';c.lineWidth=width*2;c.stroke();
  c.strokeStyle='#fff5c8';c.lineWidth=width*.58;c.stroke();
  c.restore()
 }
 punch(c,x,y-8,t*1.36,h,1.64)
}
return {interceptor,airRaid,airImpact,dust,shot,lance,craft,sound,lava,ice,crystal,mark,scout,beams,get backend(){return surface?'webgl2':disabled?'canvas':'idle'}}
})();
