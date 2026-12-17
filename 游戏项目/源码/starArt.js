// 先画环境，再画英雄装备和分支标记。所有轨迹以战斗时间为准。
const StarArt=(()=>{
 const tau=Math.PI*2,{sin,cos}=Math,{halo,star,lightning,mist}=NightSky;
 function line(c,x,y,u,v,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function weather(c,g,t){
  const a=g.sky;if(!a)return;
  c.save();c.globalAlpha=g.wave<3?.38:.75;
  const m=a.i;
  if(m===0){
   for(let i=0;i<84;i++){
    const d=.48+(i%7)*.14,x=(i*59+490-t*d*99%490)%490,y=(i*191+t*625*d)%816;
    line(c,x,y,x-3*d,y+d*20,'#9bdeff63',d);
    if(i%4===0){const q=(i*.7+t*1.75)%1;c.strokeStyle='rgba(149,214,246,'+.37*(1-q)+')';c.beginPath();c.ellipse(50+i*73%390,140+i*83%500,1+q*12,1+q*4,0,0,tau);c.stroke()}
   }
  }else if(m===1){
   for(let i=0;i<96;i++){
    const d=.55+(i%5)*.30,x=(i*197+30*sin(i+t)+t*d*56)%500,y=(i*97+t*d*103)%820;
    c.fillStyle=i%3?'#c9f3ffb7':'#ffffff';c.beginPath();c.arc(x,y,d,0,tau);c.fill();
    if(i%5===0)halo(c,x,y,d*6,'#ccfbff',.52)
   }
  }else if(m===2){
   for(let i=0;i<68;i++){
    const x=(i*173+t*(174+i%4*61))%620-70,y=i*177%755+28*sin(t+i);
    if(i%4===0)halo(c,x,y,92,'#d78836',.22);
    line(c,x,y,x+7+i%6,y-1,'#ffd18796',.65+i%3*.4)
   }
  }else{
   for(const a of [0,480]){
    halo(c,a,429,230,'#f84408',.4);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
     const x=a+(a?-1:1)*(16+sin(i*7+j*8)*12),y=132+i*99+j*14;
     line(c,x,y,a+(a?-1:1)*(16+sin(i*7+j*8+8)*12),y+14,'#ff6328b3',1.8);halo(c,x,y,16,'#ff751f',.45)
    }
   }
   for(let i=0;i<60;i++){
    const x=(i*157+21*cos(t+i))%480,y=740-(i*143+t*(28+i%5*21))%690;
    line(c,x,y,x+sin(i),y-2-i%4,'#ffae57ce',1.3);if(i%3===0)halo(c,x,y,7,'#ff441b',.73)
   }
  }
  c.restore()
 }
 function regalia(c,id,n,t,back){
  if(n<2)return;
  const col=Voyage.crew[id].color,bright=n===5?'#ffe592':col;
  c.save();
  if(back){
   halo(c,0,-6,42,col,.64);
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    for(let i=0;i<(n===5?3:1);i++){
     const x=23+id%3*3+5*i,y=-15-3*i+sin(t*4+i)*2;
     c.beginPath();c.moveTo(7,6);c.lineTo(x-7,2);c.lineTo(x+5,y);c.lineTo(x-6,y+5);c.lineTo(9,-11);c.closePath();
     c.fillStyle=col+'a0';c.strokeStyle=bright;c.lineWidth=1.05;c.fill();c.stroke()
    }
    c.restore()
   }
  }else{
   if(n===5){
    for(let i=0;i<3;i++){
     const a=t*2+tau*i/3;
     star(c,26*cos(a),-16+13*sin(a),3.5,bright)
    }
    c.beginPath();c.moveTo(-10,-23);c.lineTo(-13,-34);c.lineTo(-5,-29);c.lineTo(0,-38);c.lineTo(6,-28);c.lineTo(12,-34);c.lineTo(10,-23);c.closePath();
    c.fillStyle='#a1682a';c.strokeStyle=bright;c.lineWidth=1.3;c.fill();c.stroke();star(c,0,-29,3,col)
   }
   for(const a of [-1,1])line(c,a*7,-3,a*13,-1,bright,3)
  }
  c.restore()
 }
 function armor(c,g,z,t){
  if(!z.turn||z.hp<=0)return;
  const a=Harbor.R.shell(g.area),x=z.x,y=z.y-29*z.size;
  const col=z.carapace>0?a.color:z.exposed>0?'#ffbb67':'#e55c71';
  c.save();c.translate(x,y);
  if(z.carapace>0){
   halo(c,0,0,93,col,.35);
   for(let j=0;j<8;j++){
    c.rotate(tau/8);c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(0,0,54,.12+t, .72+t);c.stroke();
    star(c,54*cos(.12+t),54*sin(.12+t),3.35,col)
   }
  }
  for(const sign of [-1,1]){
   c.save();c.scale(sign,1);
   for(let j=0;j<(z.turn===3?3:1);j++){
    const x=43+sin(j+t*4)*3;
    c.beginPath();c.moveTo(22,j*9-18);c.lineTo(x+8,-55+20*j);c.lineTo(x,4+13*j);c.lineTo(18,11+j*10);c.fillStyle=col+'8c';c.fill();c.strokeStyle=col;c.lineWidth=2;c.stroke()
   }
   c.restore()
  }
  c.restore()
 }
 function paint(c,g){
  for(const e of g.star?.art||[]){
   const {x,y,style,age:t,life}=e,d=t/life,u=1-d;
   const col=Harbor.SKILLS[e.k].color;
   if(style==='flyby'){Breakwater.interceptor(c,AirWing.patrol(e.flight,t),t,.66);continue}
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=Math.min(1,2*u);
   if(style==='lance'||style==='column'){
    const wide=style==='column',side=x<240?-1:1;
    const b=wide?x:240+side*(124+Math.sin(g.clock*2)*7);
    Breakwater.lance(c,b,wide?665:652+4*Math.sin(g.clock*4+side),x,wide?109:y-18,wide?6:g.skills.drone,t,1,wide?'#9be5ff':Breakwater.beams[g.skills.drone])
   }else if(style==='sky')lightning(c,x-60,0,x,y-16,t,7,.9);
   else if(style==='crest'){
    const color=Voyage.crew[e.id].color;
    Matter.wind(c,x,y,69,t,color,e.peak?48:28,71);
   }else{
    const yy=e.push?665-570*d:y-10;
    if(style==='implosion')Matter.wind(c,x,yy,e.r*(1-d),t,'#ffcc98',35,10);
    else if(e.push)Breakwater.sound(c,e.shape,d,t,true);
    else Matter.field(c,e.k,x,yy,e.r||68,t,5)
   }
   c.restore()
  }
 }
 return {weather,regalia,armor,paint}
})();
