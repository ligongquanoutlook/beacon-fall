// 战场元素随单位移动。碎冰和倒地仅保留绘制快照，不参与索敌和结算。
function tideArt(c,{line,poly,oval,ring,glow,shard,crown,sigil}){
 const pi=Math.PI,tau=2*pi,T=Voyage.T,ice='#9bfcff',bolt='#86ceff',gold='#ffd77a';
 function current(x,y,tx,ty,t,w,col=bolt){
   const dx=tx-x,dy=ty-y,d=Math.max(1,Math.hypot(dx,dy)),n=Math.min(18,5+Math.floor(d*.12)),pts=[x,y];
   for(let i=1;i<n;i++){
     const j=Math.sin(i*55.8+Math.floor(t*24)*6.96)*Math.min(9,2+.093*d);
     pts.push(x+i*dx/n+dy/d*j,y+i*dy/n-dx/d*j)
   }
   pts.push(tx,ty);
   line(pts,col+'44',w*4.4);line(pts,col,w*1.85);line(pts,'#efffff',w*.74)
 }
 function flame(x,y,h,w,t,hot){
   c.save();c.translate(x,y);
   const b=4*Math.sin(t*10+x);
   c.beginPath();c.moveTo(-w,0);
   c.bezierCurveTo(-w*1.3,-.51*h,b-w*.27,-.45*h,b*1.7,-h);
   c.quadraticCurveTo(b+4,-h*.37,w*.62,-h*.53);
   c.bezierCurveTo(w,-h*.31,w*1.5,3,-w,0);
   const g=c.createLinearGradient(0,-h,0,1);
   g.addColorStop(0,'#ff351665');g.addColorStop(.53,'#ff5f19ed');g.addColorStop(.9,hot?'#fff2ba':'#ffb132');g.addColorStop(1,'#ff762387');
   c.fillStyle=g;c.fill();
   poly([-w*.57,0,b*.45,-h*.59,w*.43,-2],hot?'#fff3a4':'#ffdb62',null);
   c.restore()
 }
 function state(z,t){
   if(!z.elite&&!z.scorch&&!z.charge&&!(z.stun&&z.cold))return;
   c.save();c.translate(z.x,z.y);c.scale(z.size,z.size);
   if(z.hidden)c.globalAlpha*=.33;
   if(z.elite){
     const col=T.mutants[z.elite-1].color;
     glow(0,-1,22,col+'35');
     c.save();c.translate(0,-71);c.rotate(pi*.25);
     poly([-7,-7,7,-7,7,7,-7,7],'#0c1c2a',col,1.6);c.restore();
     if(z.elite===1){
       poly([-4,-74,4,-74,3,-70,0,-67,-3,-70],gold,null);
       for(let i=0;i<z.plating;i++){
         const a=t*2.7+i*tau/3;
         const x=23*Math.sin(a),y=-25+8*Math.cos(a);
         poly([x-6,y-8,x+6,y-8,x+5,y+3,x,y+9,x-5,y+3],'#69542f',col,1.8);
         line([x,y-5,x,y+3],'#ffecc5',1.6)
       }
     }else if(z.elite===2){
       line([-4,-73,0,-69,4,-73],col,2.5);
       if(z.dash>0||z.cycle<.46)for(const s of [-1,1]){
         line([s*8,-12,s*18,-26,s*15,-49-(z.dash?23:0)],'#ff642f8e',5);
         line([s*8,-12,s*18,-26,s*15,-49-(z.dash?23:0)],'#ffc27d',1.4)
       }
     }else{
       line([-4,-71,4,-71],col,2.6);line([0,-75,0,-67],col,2.6);
       for(let i=0;i<3;i++){
         const d=(i/3+t*.68)%1,x=Math.sin(t*3+i)*19,y=-6-d*46;
         oval(x,y,2.7,2.7,z.scorch?'#774848':col,'#154021',.9)
       }
     }
   }
   if(z.scorch>0){
     c.save();c.globalAlpha*=Math.min(1,z.scorch*4);
     glow(0,-18,28,'#ff3f19b0');
     for(let i=0;i<5;i++){
       const a=t*10+i*2+z.phase;
       flame(6*(i-2),-5-Math.sin(a)*3,17+7*Math.cos(a)+i%2*9,5+.68*Math.sin(a),t+i,i%2===0);
       const v=(t*1.55+i*.31)%1;
       line([Math.cos(a*.6)*16,-14-43*v,Math.cos(a*.6)*16+1,-11-43*v],gold,1.4)
     }
     c.restore()
   }
   if(z.cold>0&&z.stun>0){
     const f=Math.min(1,.46+z.stun*2.9);
     c.save();c.globalAlpha*=f;
     poly([-22,-8,-24,-35,-10,-57,7,-61,23,-40,21,-8,10,3,-9,4],'#5adaff4c',ice,1.35);
     line([-21,-32,-9,-18,12,-22,21,-36],'#c9faffae',1.35);
     poly([-22,-33,-8,-54,7,-59,-10,-25],'#deffff57',null);
     for(const j of [-1,1])shard(j*18,-9,22,4,.37*j,ice);
     c.restore()
   }
   if(z.charge>0){
     c.save();c.globalAlpha*=Math.min(1,z.charge*3);
     const n=t*8+z.phase;
     for(const j of [-1,1]){
       const x=j*(17+4*Math.sin(n*j));
       current(j*6,-48,x,-25+5*Math.cos(n),t+j,1.2);
       current(x,-25+5*Math.cos(n),j*8,-3,t,1.15);
       glow(x,-25,9,'#a2f8ffff')
     }
     if(Math.cos(n)>.25)current(-14,-27,15,-18,t,1.1,ice);
     c.restore()
   }
   c.restore()
 }
 function ground(g,t){
   for(const f of g.mists){
     const a=f.total-f.life;
     c.save();c.globalAlpha*=Math.min(1,f.life*3,a*7);
     if(f.k==='frost'){
       if(a>.77)Breakwater.ice(c,f.x,f.y,f.r,.45+a*.18,f.lv,0);
       else Matter.puff(c,f.x,f.y,f.r,f.r*.8,'#3584b9',.5)
     }
     else Matter.thunder(c,f.x,f.y,f.r,a,f.lv);
     c.restore()
   }
 }
 function effect(e,p){
   const {x,y,k}=e,high=e.lv>=5;
   const col=T.color[k],fade=Math.min(1,2.5*(1-p));
   c.globalAlpha=fade;
   if(e.type==='resound'){
     Matter.field(c,k,x,y,135,e.age,6);return
   }
   if(k==='meteor'){
     Matter.fire(c,x,y,e.r||70,e.age,14,high)
   }else if(k==='arc'){
     current(e.ax,e.ay,x,y,p,high?3.6:2.2,col);
     if(e.step!==undefined){
       current(x-31,74,x,y,p,high?4.5:2.9,'#bf91ff');
       current(x-20,y-105,x+55,y-14,p*1.43,1.35,bolt)
     }
     glow(x,y,25,col)
   }else{
      Breakwater.crystal(c,x,y,e.ax,e.ay,e.lv,e.age,e.step)
   }
 }
 return {ground,state,effect}
}
