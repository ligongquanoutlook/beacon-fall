// 先锋纹章与首领潮核。挂在世界坐标上，判定与绘制共用锁定点。
function frontArt(c,{poly,line,oval,ring,glow,crown,sigil,type}){
 const F=Harbor.F,pi=Math.PI,tau=2*pi;
 const color=k=>F.types[k].color;
 function emblem(k,x,y,s,t,muted=false){
   const h=muted?'#99a8af':color(k);
   c.save();c.translate(x,y);c.scale(s,s);
   glow(0,0,28,h+'70');
   poly([0,-16,15,-8,15,8,0,16,-15,8,-15,-8],'#071322',h,2.3);
   if(k===0)for(const a of [4,-3])line([-7,a-3,0,a+1,7,a-3],h,3);
   if(k===1){
     poly([-8,-6,0,-9,8,-6,6,3,0,10,-6,3],h+'55',h,1.8);
     line([0,-6,0,6],'#fffcdb',2)
   }
   if(k===2){line([0,-8,0,8],h,5);line([-8,0,8,0],h,5)}
   if(k===3){
     poly([-7,5,-6,-5,-3,-1,1,-11,7,0,6,6,0,10],h,h,1);
     poly([-3,6,1,0,3,6,0,9],'#ffffe4',null)
   }
   if(k===4){
     for(let j=0;j<3;j++){
       c.rotate(tau/3);oval(0,-5,3,4,h+'79',h)
     }
   }
   if(muted)line([-12,10,11,-10],'#ff805f',3);
   c.restore()
 }
 function ground(g,t){
   const f=g.front,z=f?.head;
   if(!Harbor.inRange(z)||f.mute)return;
   const h=color(z.banner);
   c.save();c.translate(z.x,z.y+1);c.scale(1,.4);
   oval(0,0,42,42,h+'29');sigil(0,0,39,h,-t*.84,5);c.restore();
   for(const a of f.mates){
     if(!F.joined(g,a))continue;
     const p=[z.x,z.y-7,a.x,a.y-5];line(p,'#061326c5',6);line(p,h+'a9',2.4);
     const r=(t*1.1+a.phase)%1;
     glow(p[0]+r*(p[2]-p[0]),p[1]+r*(p[3]-p[1]),8,h);
     oval(a.x,a.y,19*a.size,6,h+'22',h,1.5)
   }
 }
 function units(g,z,t){
   if(!Harbor.inRange(z))return;
   const f=g.front,k=f?.head?.banner;
   const fwd=z.rushUntil>g.clock,plate=z.armorUntil>g.clock;
   if(!fwd&&!plate&&(k===undefined||!F.joined(g,z)))return;
   const n=plate?1:fwd?0:k,col=color(n);
   c.save();c.translate(z.x,z.y-18*z.size);
   if(n===1){
     c.scale(z.size,z.size);
     poly([-21,-13,0,-8,21,-13,16,6,0,16,-16,6],col+'46',col,1.6);
     line([-14,-7,0,-3,14,-7],'#ffffc4',2)
   }else if(n===0){
     for(let i=0;i<3;i++){
       const p=(t*2+i/3)%1;c.globalAlpha=1-p;
       line([-13,-10+28*p,0,-3+28*p,13,-10+28*p],col,3)
     }
   }else emblem(n,17,-1,.59,t);
   c.restore()
 }
 function drawCore(unit,pos,k,charges,max,left,total,focus,small,t){
   const {x,y}=pos,h=color(k),dir=x>=unit.x?1:-1;
   const r=small?25:33,ringR=small?23.5:31,gap=small?11:9.6,span=Math.max(.01,total||3.5);
   const ratio=Math.max(0,Math.min(1,left/span));
   const pts=[unit.x+dir*(small?18:24),unit.y-(small?34:38),x-dir*(r-4),y];
   line(pts,'#060e1dbf',small?6:8);line(pts,h,small?2:2.5);
   c.save();c.translate(x,y);
   glow(0,0,(small?48:66)+(small?4:6)*Math.sin(5*t),h+'af');
   oval(0,0,r,r,'#07121af2','#061221',small?3:4);
   ring(0,0,ringR,'#6b776a',small?1.8:2);
   c.beginPath();c.arc(0,0,ringR,-pi/2,tau*ratio-pi/2);c.lineWidth=small?3.4:4;c.strokeStyle=h;c.stroke();
   for(let j=0;j<3;j++){
     c.save();c.rotate(t*(small?.95:.75)+j*tau/3);
     const out=small?33:43,inn=small?27:35,hw=small?4.8:6;
     poly([-hw,-out,0,-inn,hw,-out],focus?'#8afde0':h,'#222430',1.2);c.restore()
   }
   const cy=small?13.5:17,d=small?3.8:4.1;
   for(let j=0;j<max;j++){
     const u=(j-(max-1)/2)*gap;
     poly([u-d,cy,u,cy-d,u+d,cy,u,cy+d],j<charges?h:'#20323f',j<charges?'#fff4d5':'#7a868c',1)
   }
   emblem(k,0,small?-5:-6,small?.76:.96,t);
   const label=focus===2?'集火中':focus===1?'自动集火':small?'战术核':'潮核蓄力';
   type(label,0,small?45:58,small?14:17,focus?'#8afde0':'#fff2bf','center',small?4:5);
   c.restore()
 }
 function overlay(g,t){
   const f=g.front;if(!f?.allowed)return;
   const z=f.head,b=g.boss,autoAim=!g.locked&&g.target?g.target():null;
   if(Harbor.inRange(z)){
     const x=z.x,y=Math.max(130,z.y-113*z.size/1.4+Math.sin(t*3)*2);
     line([x,y+14,x,z.y-87],f.mute?'#b2c1c8':color(z.banner),2.6);
     emblem(z.banner,x,y,1.08,t,f.mute>0);
     if(f.mute)type('封锁',x+39,y+6,15,'#f5ffff');
     if(z.exposed>0){
       c.save();c.translate(z.x,z.y);c.scale(1,.36);sigil(0,0,42,'#70fcde',t*1.2,6);c.restore()
     }
     if(f.vcore){
       const focus=z.id===g.locked?2:autoAim===z?1:0;
       drawCore(z,F.vpoint(z),f.vcore.k,f.vcore.charges,f.vcore.max||3,f.vcore.left,f.vcore.total||3.5,focus,true,t)
     }
   }
   if(!Harbor.inRange(b))return;
   if(f.open){
     const amp=Math.round((.55+(g.tactics?.mods?.breakAmp||0))*100);
     c.save();c.translate(b.x,b.y);c.scale(1,.34);sigil(0,0,62,'#70fcde',t*1.1,8);c.restore();
     type('破阵  +'+amp+'%',b.x,b.y>595?b.y-156:b.y+46,16,'#83ffe0');return
   }
   if(!f.core)return;
   const focus=b.id===g.locked?2:autoAim===b?1:0;
   drawCore(b,F.point(b),f.core.k,f.charges,f.maxCharges||5,f.left,f.total||3.5,focus,false,t)
 }
 function pulse(e,p){
   const h=e.type==='breakMark'?'#8dffed':color(e.k);
   const r=15+93*Math.sqrt(p);
   ring(e.x,e.y,r,h,3);glow(e.x,e.y,r,h+'70');
   crown(e.x,e.y,r*.86,10,p*.4,h,21*(1-p)+3);
   if(e.type==='edictMark')emblem(e.k,e.x,e.y,1.55+p*1.3,p)
 }
 return {ground,units,overlay,pulse}
}
