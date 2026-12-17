// 由出战时的实物计算异变。存档、预设、试演均沿用同一套装备，不再存一份觉醒等级。
const Mutations=(()=>{
'use strict';
const tiers=['原型','异变','进阶','传说'];
const requirements=['基础技能','同系两件稀有以上，或一件史诗以上','同系两件史诗以上','同系三件传说'];
const data=[
 ['meteor','火雨','熔火裂峰','sun','#ff9455','陨石击裂地面，熔岩沿裂隙喷涌，火种落地再爆炸。','喷发'],
 ['arc','雷电','风暴雷云','bolt','#afafff','雷云悬停在电弧落点，反复劈向最靠近防线的敌人。','落雷'],
 ['frost','冰潮','碎冰飞棱','snow','#75edff','受冻敌人倒下后碎裂，冰棱沿直线飞出，命中后减速。','冰棱'],
 ['drone','机群','蜂群交叉','drone','#ffcf68','小型战机从防线轮番起飞，沿交叉航线攻击目标附近的敌人。','扫掠'],
 ['rift','漩涡','重力坍缩','rift','#ef98ff','漩涡反复收缩，牵引普通敌人，最后一击伤害翻倍。','坍缩'],
 ['siren','雾笛','返潮回响','wave','#70ffcb','自动鸣笛唤起往返潮墙，每道水波对同一目标命中一次。','潮墙']
].map(([k,short,name,icon,color,desc,unit],i)=>({k,short,name,icon,color,desc,unit,i}));
const forms=[
 ['三重熔隙','中央裂隙喷涌时，两侧涌出熔岩，各自灼烧周围目标。'],
 ['逐影雷暴','雷云向前排敌人移动。每次落雷会再劈中附近另一名敌人。'],
 ['冰晶连爆','冰棱命中时炸成碎冰，冻结并伤害附近敌人。每枚冰棱引爆一次。'],
 ['幻翼编队','每轮增派镜像僚机沿另一条航线向前扫射，交点可命中两次。'],
 ['双星潮汐','两个引力核绕中心公转，牵引并伤害沿途的敌人。'],
 ['冰海回澜','潮墙遇敌凝成冰浪，额外造成冰伤并短暂冻结。']
].map(([name,desc])=>({name,desc}));
const by=Object.fromEntries(data.map(s=>[s.k,s]));
const pulses=(k,tier,gold=false)=>tier?1+tier+Number(k==='arc'||k==='frost')+Number(gold):0;
function read(v){
 const gear=v.worn.map(id=>id&&v.bag.find(o=>o.id===id)).filter(Boolean);
 return data.map(s=>{
   const items=gear.filter(o=>o.school===s.i),n=q=>items.filter(o=>o.q>=q).length;
   const tier=n(4)===3?3:n(3)>=2?2:n(3)||n(2)>=2?1:0;
   const gold=items.some(o=>o.q===4&&o.rank===3);
   const awakened=tier>=2&&Number.isInteger(v.keepsake);
   return {...s,tier,gold,awakened,items,ready:0,casts:0,echoes:0,hits:0,damage:0}
 })
}
const detail=(s,t=s.tier,gold=false)=>!t?requirements[1]:s.unit+' ×'+pulses(s.k,t,gold)+(s.k==='rift'?' · 末段双倍':s.k==='frost'?' · 间隔 1.2 秒':s.k==='arc'?' · 间隔 3 秒':s.k==='drone'?' · 间隔 2.8 秒':'');
function create(v,top,bottom){
 const all=read(v).filter(a=>a.tier);
 return {all,top,bottom,states:Object.fromEntries(all.map(a=>[a.k,a])),fields:[],strikes:0,busy:false}
}
function clear(g){
 g.morph.fields.length=0;
 for(const a of g.morph.all)a.ready=0
}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const source={meteor:'fire',arc:'arc',frost:'shard',drone:'drone',rift:'rift',siren:'horn'};
function spawn(g,s,z,base,gold){
 const {k,tier:t}=s,x=clamp(z.x,42,438),y=clamp(z.y,g.morph.top,g.morph.bottom);
 const count=pulses(k,t,gold),r=({meteor:56,arc:78,frost:94,drone:82,rift:72,siren:0})[k]+t*8;
 const gap=({meteor:.43,arc:.5,frost:.05,drone:.37,rift:.45,siren:.54})[k];
 const delay=({meteor:.27,arc:.28,frost:.05,drone:.32,rift:.42,siren:.08})[k];
 const f={s,k,x,y,t,gold,shape:k==='siren'?g.lastWave||g.waveShape():null,r,count,gap,delay,power:base*(gold?1.2:1)*(g.keepsake?.i===7?1+g.keepsake.value/100:1),age:0,done:0,flashes:[],paths:[]};
 if(s.awakened&&k==='meteor'){
   const side=x<140?1:x>340?-1:0;
   f.vents=[-1,1].map(j=>({x:x+(side?side*(j<0?82:154):j*97),y:y+(j<0?-34:26),r:r*.64}))
 }
 if(s.awakened&&k==='rift')f.cores=[{x:x+r*.65,y},{x:x-r*.65,y}];
 const enemies=g.active().filter(v=>!v.hidden&&dist(v,f)<=r).sort((a,b)=>dist(a,f)-dist(b,f));
 if(k==='frost'||k==='meteor'){
   // 觉醒冰棱从存活目标处射出，首枚可命中原目标，其余飞向外围。
   if(k==='frost'&&gold)f.origin=z;
   for(let j=0;j<count;j++){
     const frost=k==='frost',a=j*2*Math.PI/count+.36;
     const aim=frost&&enemies[j],dir=aim?Math.atan2(aim.y-y,aim.x-x):a;
     const len=frost?r:r*.92;
     const dx=clamp(x+Math.cos(dir)*len,42,438)-x,dy=Math.sin(dir)*len;
     f.paths.push({x,y,dx,dy,start:delay+j*gap,duration:frost?.4:.46,ended:false})
   }
 }
 if(k==='siren')for(let j=0;j<count;j++)f.paths.push({start:delay+gap*j,duration:.87,y:j%2?g.morph.top:g.morph.bottom,step:0,hit:new Set()});
 const tail=k==='siren'?1.01:k==='meteor'||k==='frost'?.72:.41;
 f.life=delay+gap*(count-1)+tail;
 if(k==='drone')f.air=g.wing.mutations(f);
 g.morph.fields.push(f);
 if(gold)s.echoes++;else s.casts++;
 if(s.awakened)g.emit('twin',{k,z:{x,y,size:0}});
 g.emit('mutate',{z:{x,y,size:0},k,gold,t})
}
function cast(g,k,z,base){
 const s=g.morph.states[k];
 if(!s||s.ready>g.clock||!z||k==='frost'||!g.skills[k])return;
 s.ready=g.clock+(k==='arc'?3:k==='drone'?2.8:.3);
 spawn(g,s,z,base,false)
}
function fallen(g,z,sourceKey,power){
 const s=g.morph.states.frost;
 if(!s||g.morph.busy||!g.skills.frost||!(z.cold>0)||sourceKey==='fuse'||g.clock<s.ready)return;
 s.ready=g.clock+1.2;spawn(g,s,z,power[g.skills.frost],false)
}
function strike(g,z,power){
 if(++g.morph.strikes%16)return;
 for(const s of g.morph.all)if(s.gold){
   const target=g.strongest()||z;
   spawn(g,s,s.k==='siren'?{x:240,y:g.morph.bottom-4}:target,power[s.k][Math.max(3,g.skills[s.k])],true)
 }
}
function hit(g,f,z,rate,element=source[f.k],air=null){
 if(z.hp<=0||z.y<g.morph.top||z.y>g.morph.bottom)return;
 const old=z.hp;
 // 新伤害交给原抗性、首领和装备计算，不能连锁生成另一轮冰棱。
 g.morph.busy=true;
  try{g.damage(z,f.power*rate,element,undefined,air)}finally{g.morph.busy=false}
 if(old>z.hp){f.s.hits++;f.s.damage+=old-z.hp}
}
function flash(f,x,y,r,mode,angle=0){
 f.flashes.push({x,y,r,mode,angle,age:0})
}
function pulse(g,f,j){
 const {x,y,k,r,t}=f,live=g.active();
 if(k==='meteor'){
   flash(f,x,y,r,'vent');
   for(const z of live)if(dist(f,z)<=r)hit(g,f,z,.14);
   for(const v of f.vents||[]){
     flash(f,v.x,v.y,v.r,'vent');for(const z of live)if(dist(v,z)<=v.r){z.scorch=.75;hit(g,f,z,.105)}
   }
 }else if(k==='arc'){
   const z=live.filter(u=>!u.hidden&&dist(f,u)<=r).sort((a,b)=>b.y-a.y)[0];
   if(!z)return;
   flash(f,z.x,z.y,22,'bolt');hit(g,f,z,.62);
   if(f.s.awakened){
     const v=live.filter(u=>u!==z&&!u.hidden&&dist(f,u)<=r&&dist(u,z)<156).sort((a,b)=>dist(z,a)-dist(z,b))[0];
     if(v){flash(f,v.x,v.y,15,'bolt');hit(g,f,v,.43)}
   }
 }else if(k==='rift'){
   const end=j===f.count-1;
   for(const v of f.cores||[]){
     flash(f,v.x,v.y,66,'gravity');
     for(const z of live)if(dist(v,z)<=66){
       if(z.kind!=='b'){const dx=(v.x-z.x)*.22;z.base+=dx;z.x+=dx;z.y=Math.max(g.morph.top,z.y+Math.min(0,v.y-z.y)*.22)}
       hit(g,f,z,.17)
     }
   }
   flash(f,x,y,r,end?'collapse':'gravity');
   for(const z of live)if(dist(f,z)<=r){
     if(z.kind!=='b'){
       const dx=(x-z.x)*.18;z.x+=dx;z.base+=dx;z.y+=Math.min(0,y-z.y)*.18
     }
     hit(g,f,z,end?.4:.2)
   }
 }
 if(k!=='frost')g.emit('morphBeat',{k,t,z:{x,y,size:0},gold:f.gold})
}
function travel(g,f,p,j){
 const n=clamp((f.age-p.start)/p.duration,0,1);
 if(f.k==='siren'){
   const last=p.y;
   p.y=g.morph.top+(g.morph.bottom-g.morph.top)*(j%2?n:1-n);
   for(const z of g.active())if(!p.hit.has(z.id)&&g.covers(z,f.shape)&&z.y>=Math.min(last,p.y)-13&&z.y<=Math.max(last,p.y)+13){
     p.hit.add(z.id);hit(g,f,z,.18);
     if(f.s.awakened&&z.hp>0){
       g.control(z,'siren',.42,1.5*g.frostTime);
       flash(f,z.x,z.y-18,20,'chip');hit(g,f,z,.09,'shard')
     }
   }
 }else if(f.k==='meteor'){
   if(n<1)return;
   const x=p.x+p.dx,y=p.y+p.dy,r=49+4*f.t;
   flash(f,x,y,r,'magma');
   for(const z of g.active())if(Math.hypot(z.x-x,z.y-y)<=r)hit(g,f,z,.22)
 }else{
   // 扫过本帧的完整线段，低帧率时不会穿过目标。
   const last=p.step||0,x=p.x+p.dx*last,y=p.y+p.dy*last,dx=p.dx*(n-last),dy=p.dy*(n-last);
   let first=null,at=2;
   for(const z of g.active()){
     if(j>0&&z===f.origin)continue;
     const a=clamp(((z.x-x)*dx+(z.y-y)*dy)/(dx*dx+dy*dy||1),0,1);
     if(a<at&&Math.hypot(z.x-x-a*dx,z.y-y-a*dy)<=15*z.size){first=z;at=a}
   }
   p.step=n;
   if(first){
     g.control(first,'frost',0,1.1*g.frostTime);
     flash(f,first.x,first.y,25,'chip');hit(g,f,first,.85);p.ended=true;
     if(f.s.awakened){
       flash(f,first.x,first.y,58,'iceNova');
       for(const z of g.active())if(dist(z,first)<=58){
         g.control(z,'frost',.38,1.35*g.frostTime);
         hit(g,f,z,.46)
       }
     }
   }
 }
 if(n>=1)p.ended=true
}
function step(g,dt){
 const m=g.morph;if(!m.fields.length)return;
 for(const f of m.fields){
   f.age+=dt;
   if(f.s.awakened&&f.k==='arc'){
     const lead=g.active().filter(u=>!u.hidden).sort((a,b)=>b.y-a.y)[0];
     if(lead){
       const p=Math.min(1,dt*112/(dist(lead,f)||1));
       f.x+=(lead.x-f.x)*p;f.y+=(lead.y-f.y)*p
     }
   }
   if(f.cores)f.cores.forEach((v,j)=>{
     const a=f.age*3+j*Math.PI;v.x=f.x+Math.cos(a)*f.r*.65;v.y=f.y+Math.sin(a)*f.r*.52
   });
   f.flashes=f.flashes.filter(a=>(a.age+=dt)<.36);
   if(f.air)g.wing.resolve(g,f,dt,(z,n,air)=>hit(g,f,z,n,'drone',air));
   while(f.done<f.count&&f.age>=f.delay+f.done*f.gap)pulse(g,f,f.done++);
   for(const [j,p] of f.paths.entries())if(!p.ended&&f.age>=p.start)travel(g,f,p,j)
 }
 m.fields=m.fields.filter(f=>f.age<f.life)
}
return {tiers,requirements,forms,data,by,pulses,read,detail,create,clear,cast,fallen,strike,step}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Mutations;
