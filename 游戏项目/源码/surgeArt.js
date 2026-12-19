// 元素反应、潮化外形与终潮。采用招式本身的时钟，画面暂停时碎冰和火星一同停下。
function surgeArt(c,{line,poly,oval,ring,glow,shard,crown,sigil,zombie}){
 const pi=Math.PI,tau=pi*2,clamp=x=>Math.max(0,Math.min(1,x));
 function neon(pts,col,w){
   line(pts,col+'28',w*4.8);line(pts,col+'9e',w*2.05);line(pts,'#fffdeb',w*.72)
 }
 function bolt(x,y,u,v,t,col,w=2){
   const n=Math.min(24,Math.max(5,Math.round(Math.hypot(u-x,v-y)/14))),a=[x,y];
   for(let j=1;j<n;j++){
     const f=j/n,l=Math.sin(pi*f)*Math.sin(j*13.76+Math.floor(t*21)*19.78)*.079;
     a.push(x+(u-x)*f-(v-y)*l,y+(v-y)*f+(u-x)*l);
     if(w>1.6&&j%5===0)line([...a.slice(-2),a.at(-2)+26*Math.sin(j+t),a.at(-1)+14,a.at(-2)+22*Math.cos(j*2),a.at(-1)+32],col+'be',1.5)
   }
   a.push(u,v);neon(a,col,w)
 }
 function fire(x,y,h,t){
   c.save();c.translate(x,y);c.scale(h*.46,h);
   for(let n=0;n<3;n++){
     const a=Math.sin(t*15+n*2)*.48;
     c.beginPath();c.moveTo(-.6,0);c.bezierCurveTo(-1.45,-.44,.19+a,-.39,a,-1);
     c.bezierCurveTo(a+.55,-.76,.22,-.41,.72,-.57);c.bezierCurveTo(1.2,-.05,-.06,.3,-.6,0);
     c.fillStyle=['#ff4018ba','#ff9b28ed','#fff8af'][n];c.fill();c.scale(.61,.69)
   }
   c.restore()
 }
 function beast(z,t){
   if(z.breed===undefined)return;
   const s=z.size*(.88+.12*z.y/665);
   c.save();c.translate(z.x,z.y-26*s);c.scale(s,s);
   if(z.crust){
     for(const side of [-1,1]){
       c.save();c.scale(side,1);
       poly([0,-2,14,-9,20,-5,16,9,0,16],'#96512e','#301920',1.7);
       poly([1,0,13,-7,16,-4,10,6,1,9],'#eba550','#ffe9a2',1);
       line([9,-6,12,-11,17,-9],'#fff1b7',2);
       c.restore()
     }
     shard(0,5,7,3,0,'#fffbaf')
   }else if(z.breed===1){
     const run=Harbor.D.running(z);
     for(const side of [-1,1]){
       c.save();c.scale(side,1);
       if(run)for(let u=0;u<3;u++)line([13+u*3,-4,18+u*3,-34-u*4],'#ff905b93',2);
       poly([10,5,10,-11,22,-29,19,-14,24,-16,18,1],run?'#ff5739':'#a93b41','#400e23',1.6);
       line([11,-3,19,-18],run?'#fff7ad':'#ff9877',2);c.restore()
     }
   }else if(z.breed===2){
     for(const s of [-1,1]){
       const y=-10+Math.sin(t*6+s)*1.8;
       glow(16*s,y,16,'#45b6ffce');
       oval(16*s,y,6,10,'#234c9d','#a2f7ff',1.9);oval(16*s,y-3,3,4,'#90fdff');
       line([16*s,y+6,13*s,5,3,9],'#7daff6',2)
     }
     bolt(-15,-14,15,-13,t,'#3ba8ff',1.1)
   }
   c.restore()
 }
 function fall(a,t){
   const f=a.age/a.life,z=a.unit,side=a.side;
   const draw=(rot,x,y,opacity=1,sy=1)=>{
    c.save();c.translate(x,y);c.rotate(side*rot);c.scale(1,sy);c.globalAlpha*=clamp(opacity);zombie(z,t);c.restore()
   };
   c.save();c.translate(a.x,a.y);c.globalAlpha=clamp(1-f*f*f);
   const s=z.size;
   oval(0,0,(18+12*f)*s,4*s,'#020d1688');
   if(a.finish==='void'){
     const h=1-f*f,angle=side*(.25+3.7*f);
     c.translate(a.dx*f,a.dy*f+8*f);c.rotate(angle);c.scale(h,h);draw(0,0,0,h);
     Matter.wind(c,0,-6,26*h,t,'#dab0ff',16,20);
   }else if(a.finish==='wave'){
     draw(.9*f,side*23*f,-66*f-39*Math.sin(pi*f),1-f,.97-.35*f);
     Matter.wind(c,side*22*f,-65*f,28,t,'#9deaff',10,36)
   }else if(a.finish==='ion'){
     draw(.6*f,side*9*f,-3*f,1-clamp(f*1.8),1-f*.5);
     c.globalCompositeOperation='lighter';
     for(let i=0;i<23;i++){
       const q=i*2.398,u=Math.cos(q)*f*(16+i%5*7),v=-19+(Math.sin(q)*35-35)*f+42*f*f;
       line([u,v,u-5*f*side,v+3],i%2?'#ffcd59':'#c4fcff',1.7)
     }
   }else if(a.finish==='ice'){
     const m=clamp((f-.25)/.75);
     if(f<.32)draw(.06,0,0,1-m*11);
     c.scale(s,s);glow(0,-22,51*(1-m),'#69eeffcb');
     if(!m){
       for(let i=-1;i<=1;i++)shard(i*10,-11,45-Math.abs(i)*11,11,i*.22,'#74dcff');
       line([-12,-31,-6,-25,-9,-17,6,-11,1,-5],'#fff',1.6)
     }else{
       for(let i=0;i<13;i++){
         const angle=i*2.4,d=(20+i%5*12)*m;
         shard(Math.cos(angle)*d,-20+Math.sin(angle)*d*.7-25*m+44*m*m,(13-i%4*1.7)*(1-m*.6),3.9,angle+m*3.8,'#6cdeff')
       }
       Matter.wind(c,0,-21,10+m*42,m,'#adefff',19)
     }
   }else if(a.finish==='fire'){
     draw(Math.min(1.5,f*f*2.7),side*14*f,0,1-f,1-.37*f);
     c.translate(side*16*f,-3);c.scale(s,s);glow(0,-16,47,'#ff4b16d8');
     for(let i=-2;i<3;i++)fire(i*6,-1+(i&1)*3,(34+Math.sin(i*2.21+t*19)*10-Math.abs(i)*4)*(1-f*.72),t+i*2);
     for(let i=0;i<11;i++){
       const x=Math.sin(i*2.8+t*3)*17,y=-6-71*((f+i*.15)%1);
       line([x,y,x+2,y-4],'#ffd698',1.7)
     }
   }else if(a.finish==='spark'){
     const x=f<.48?Math.sin(f*66)*3:0,p=clamp((f-.48)/.52);
     draw(p*1.49,x+side*13*p,-8*Math.sin(pi*p),1,.95-p*.37);
     if(f<.6){
       c.scale(s,s);glow(0,-25,36,'#4c86fff0');
       for(let i=0;i<3;i++)bolt(x,-37,Math.sin(i*3.87+Math.floor(t*18))*28,3,t+i,'#68bfff',1.4);
       if(f<.28)crown(0,-21,20+16*f,6,f,'#8debff',7)
     }
  }else draw(1.46*(1-(1-f)**2),side*f*17,-12*Math.sin(pi*f),.91,.99-f*.3);
  if(f>.38&&f<.9&&a.finish!=='void'&&a.finish!=='ice'){
    const dust=clamp((f-.38)/.3)*(1-clamp((f-.62)/.28));
    c.save();c.globalAlpha*=.22*dust;c.translate(side*10*f,0);c.scale(1,.32);
    ring(0,0,10+18*f,'#9fb8b6',1.4);c.restore()
  }
  c.restore()
 }
 function plane(x,y,s,col){Breakwater.craft(c,x,y,-pi*.5,s,col,0)}
 function blaze(f){
   const {x,y,r,age:t,mix}=f;
   Matter.fire(c,x,y,r*(mix?.93:clamp(t*1.4)),t,19,true);
   if(!mix)Breakwater.dust(c,x,y-15,r,r*.82,t,0,'#ff9738',105)
   if(mix)Matter.wind(c,x,y,r,t,'#ff8b41',37,98)
 }
 function arcs(f){
   const {points,age:t,mix,r}=f,col=mix?'#ffb74e':'#699bff';
   for(const [j,p] of points.entries()){
     const a=t-.18-.18*j,{x,y}=p;
     if(a<-.18)continue;
     if(mix)plane(x+Math.sin(3*t+j)*25,y-112, .58,col);
     if(a<0)NightSky.halo(c,x,y,r,'#347fff',.44);
     if(a>=0&&a<.44)NightSky.lightning(c,mix?x+Math.sin(3*t+j)*25:x+(j%2?75:-70),y-(mix?112:498),x,y-12,a,j,mix?.7:1);
     const q=points[(j+1)%points.length];
     if(!mix&&t>.53){
       line([x,y-15,q.x,q.y-15],'#499fff6d',10);
       if(t>.68)NightSky.lightning(c,x,y-14,q.x,q.y-14,t-.68,13+j,.5);
       glow(x,y-12,46,'#b4daff8a')
     }
   }
 }
 function ice(f){
   const {x,y,r,age:t,barrage}=f;
   if(f.mix){Breakwater.ice(c,x,y,r,t,4,0);return}
   if(barrage){
     if(t<.65)for(let i=0;i<6;i++){
       const a=i*tau/6+.3,u=clamp((t-i*.028)/.38),d=r*(1.08-u);
       c.save();c.translate(x+Math.cos(a)*d,y+Math.sin(a)*d);c.rotate(a-pi*.5);
       c.globalAlpha*=(1-u)*.95;c.drawImage(Matter.prism('#a859ed',i%3),-9,-37,18,55);c.restore()
     }
     if(t>.40)Matter.wind(c,x,y,r*(1-Math.exp(-6*(t-.40))),t,'#eca6ff',51,38)
   }else{
     for(let i=0;i<6;i++){
       const a=i*2.4,h=(57+i%3*14)*clamp((t-i*.048)*7),d=r*(.55+i%3*.13);
       c.save();c.translate(x+Math.cos(a)*d,y+Math.sin(a)*d);
       c.rotate(-.29*Math.cos(a));c.drawImage(Matter.prism('#54eddf',i%3),-h*.22,-h,h*.44,h);c.restore()
     }
     if(t>.45)Matter.wind(c,x,y,r,t-.45,'#d4ffff',40,61)
   }
 }
 function wings(f){Breakwater.airRaid(c,f)}
 function singularity(f){NightSky.collapse(c,f)}
 function tide(f){
   const {age:t,mix,shape}=f;
   for(let j=0;j<(mix?1:2);j++){
     const u=(t-.05-j*.52)/1.12;if(u<0||u>1)continue;
     const v=(665-(695-700*u))/shape.reach;
     Breakwater.sound(c,{...shape,lv:mix?2:j?5:6},v,t,true)
   }
 }
 const draws=[blaze,arcs,ice,wings,singularity,tide];
 function paint(g,ground=false){
   for(const f of g.surge?.fields||[]){
     if(ground!==(f.i===0||f.i===2))continue;
     c.save();c.globalAlpha*=Math.min(1,(f.life-f.age)*4,9*f.age);
     draws[f.i](f);c.restore()
   }
 }
 return {beast,fall,paint}
}
