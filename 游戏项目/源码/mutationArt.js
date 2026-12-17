// 只读战斗的脉冲、命中点和飞行进度，装饰粒子不消耗战斗随机数。
function mutationArt(c,{line,poly,oval,ring,glow,shard,crown,sigil}){
 const tau=Math.PI*2,cos=Math.cos,sin=Math.sin,unit=x=>Math.max(0,Math.min(1,x));
 const noise=j=>{const n=sin(j*127.13+1.1)*781.32;return n-Math.floor(n)};
 const point=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
 function streak(p,col,w,core='#fffeed'){
   line(p,col+'39',w*3.4);line(p,col+'9b',w*1.75);line(p,col,w);line(p,core,Math.max(1,w*.37))
 }
 function fork(x,y,u,v,col,w,seed){
   const l=Math.hypot(u-x,v-y)||1,p=[x,y];
   for(let j=1;j<14;j++){
     const t=j/14,off=(noise(seed+j*7)-.5)*Math.min(36,l*.24),a=x+(u-x)*t-(v-y)/l*off,b=y+(v-y)*t+(u-x)/l*off;
     p.push(a,b);
     if(j===4||j===9){
       const side=j===4?-1:1;
       line([a,b,a+side*19,b+9,a+side*13,b+14,a+side*38,b+29],col+'c4',1.9)
     }
   }
   p.push(u,v);streak(p,col,w,'#f4ffff')
 }
 function ground(g){
   for(const f of g.morph?.fields||[]){
     const {k,x,y,s,r,age:a}=f;if(k==='siren'||k==='drone')continue;
     const col=s.color;
     c.save();c.translate(x,y);c.globalAlpha*=Math.min(1,8*a,4*(f.life-a));
     if(k==='meteor'){
       Breakwater.lava(c,0,0,r*.87,a,f.gold);
       for(const v of f.vents||[])Breakwater.lava(c,v.x-x,v.y-y,v.r,a,true)
     }
     if(k==='arc')Matter.puff(c,0,0,r,r*.9,'#745ea8',.62);
     if(k==='rift'){
       NightSky.disk(c,0,0,r,Math.min(6,1+f.t*2),a,1);
       if(f.cores)for(const v of f.cores)NightSky.disk(c,v.x-x,v.y-y,r*.42,4,a,1)
     }
     c.restore()
   }
 }
 function cloud(f){
   const {x,y,age:a,t}=f,w=.8+t*.11,cy=Math.max(121,y-105),lit=f.flashes.some(u=>u.age<.12);
   c.save();c.translate(x,cy);c.scale(w,w);
   for(let i=0;i<18;i++){
     const u=noise(i)*150-75,v=16+(noise(i*4)+a*1.95)%1*74;
     line([u,v,u-3,v+11],'#9edcff87',1.25)
   }
   glow(0,0,102,lit?'#b0ceffb1':'#725eed79');
   // 多层带状云体。闪电照亮云底，高空保持暗色。
   for(let j=0;j<27;j++){
     const dx=(noise(j*3)-.5)*138+4*sin(a*2+j),dy=-9-24*noise(j+20)*(1-Math.abs(dx)/84)+5*cos(a*3+j*2),r=18+noise(j)*18;
     const m=c.createRadialGradient(dx,dy,0,dx,dy,r);
     m.addColorStop(0,j<12?'#3f4a77':'#151936');m.addColorStop(.49,j<12?'#495880f2':'#262b52e8');
     m.addColorStop(.84,j<12?'#a8bfff75':'#38406c98');m.addColorStop(1,'#2b376600');
     oval(dx,dy,r,r*.9,m)
   }
   for(let j=0;j<13;j++){
     const u=noise(j)*110-55,h=lit?23:14;
     glow(u,2+4*sin(4*a+j),h+j,lit?'#a195ff74':'#6878cf60')
   }
   glow(0,6,36,lit?'#effbff':'#9b90ffbe');
   fork(-48,-5,45,-10,'#8e9dff',1.8,Math.floor(a*9));c.restore()
 }
 function ice(f){
   Matter.frost(c,f.x,f.y,f.r*.77,f.age,2+f.t,f.gold?3:1);
 }
 function flying(f,p,j){
   if(p.ended||f.age<p.start)return;
   const n=unit((f.age-p.start)/p.duration);
   if(f.k==='siren'){
     Breakwater.sound(c,f.shape,(665-p.y)/f.shape.reach,f.age,true);return
   }
   const hot=f.k==='meteor',arc=hot?92+10*f.t:0,col=hot?'#ff7724':'#72ddff';
   const at=q=>[p.x+p.dx*q,p.y+p.dy*q-(hot?4*arc*q*(1-q):17)];
   const [x,y]=at(n);
   for(let i=6;i>=1;i--){
     const a=at(Math.max(0,n-i*.034)),b=at(Math.max(0,n-(i-1)*.034));
     line([...a,...b],col+'76',13-i*1.6)
   }
   glow(x,y,hot?34:24,col+'cf');
   if(hot){
     oval(x,y,8,9,'#ffe268','#ff631b',3);oval(x-2,y,4,6,'#fffef0')
   }else{
     const dir=Math.atan2(p.dy,p.dx)+1.57;
     shard(x,y,22+f.t*3,6,dir,col);shard(x,y,19,2.4,dir,'#ffffff')
   }
 }
 function burst(f,b){
   const {x,y,mode,r,angle}=b,q=b.age/.36,t=f.age,col=f.s.color;
   c.save();c.globalAlpha*=1-q;
   if(mode==='iceNova'){
     Matter.frost(c,x,y,r,b.age*2,5,0,true);
   }else if(mode==='bolt'){
     const seed=Math.floor(22*t),w=2+f.t+(f.gold?1.1:0);
     fork(f.x,Math.max(121,f.y-103),x,y-18,'#8aa2ff',w,seed);
     if(f.t>=2)fork(f.x-37,Math.max(121,f.y-104),x+4,y-18,'#dd8cff',2,seed+18);
     glow(x,y-18,67,'#8dbaff86')
   }else if(mode==='gravity'||mode==='collapse'){
     Matter.wind(c,x,y,r*(1-q),t,'#fbbe85',26,5)
   }else{
     if(mode==='chip')Matter.wind(c,x,y,r,t,'#8aeaff',17,22);
     else Matter.fire(c,x,y,r,b.age,12,f.gold)
   }
   c.restore()
 }
 function draw(g){
   for(const f of g.morph?.fields||[]){
     const a=f.age,k=f.k;
     c.save();c.globalAlpha*=unit(Math.min(a*12,(f.life-a)*4));
     if(k==='arc'){
       cloud(f);
       if(f.s.awakened){
         const hy=Math.max(121,f.y-105);
         for(const side of [-1,1]){
           const u=f.x+side*(76+13*sin(a*6)),v=hy+8*cos(a*4);
           glow(u,v,38,'#98efffaf');fork(u,v,f.x+side*18,hy,'#8af6ff',2,Math.floor(a*11));
         }
       }
     }
     else if(k==='frost')ice(f);
     else if(k==='drone')Breakwater.airRaid(c,f);
      else if(k==='rift'){
        NightSky.disk(c,f.x,f.y,f.r,Math.min(6,1+f.t*2),a,1,true);
        if(f.cores)for(const v of f.cores)NightSky.disk(c,v.x,v.y,f.r*.42,4,a,1,true)
      }
     f.paths.forEach((p,j)=>flying(f,p,j));for(const b of f.flashes)burst(f,b);
     c.restore()
   }
 }
 return {draw,ground}
}
