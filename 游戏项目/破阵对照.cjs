'use strict';
// 同一批对局只切换是否点选潮核。首次显示后等待 0.6 战斗秒再点击。
const {save}=require('./守望校验.cjs'),{Game,F}=require('./源码/engine.js'),assert=require('node:assert/strict');
function sample(tier,aim){
 let n=0,won=0,casts=0,breaks=0,missed=0,early=0,secs=0,heads=0,muted=0,linked=0,links=0,hp=0,taps=0,late=0;
 const counter=new Set();
 for(const area of [0,1,4,5,10,18,23,26,32,37,43,49]){
  const d=save(Math.max(area+1,5));d.ranks.fill(3,0,d.won);
  const builds=['boost rapid splash drone','frost meteor','arc rapid','rift drone'];
  for(const [i,build]of builds.entries()){
   const g=new Game(513+i*331,false,area,d,tier===3?{trial:true}:{tier}),f=g.front;
   let clock=0;
   for(let j=0;j<60*500;j++){
     if(g.status==='choosing')g.take(build.split(' ').find(k=>g.choices.includes(k))||g.choices[0]);
     if(g.status!=='playing')break;
     if(f.core){
       clock++;
       if(clock===36){
         if(aim){const p=F.point(g.boss);g.select(p.x,p.y);assert.equal(g.locked,g.boss.id);taps++}
         else late++
       }
     }else clock=0;
     if(f.mates.length){if(!counter.has(f.head)){counter.add(f.head);links++}linked++}
     if(g.engaged&&(!g.cd&&(g.foes.some(z=>z.y>615)||g.boss&&g.bossCD<=4)))g.horn();
     if(g.engaged&&!g.heroCD&&(g.boss?.hp>0||g.foes.length>8))g.command();
     g.update(1/60)
   }
   n++;if(g.status==='won')won++;
   assert.ok(['won','lost'].includes(g.status));
   hp+=g.hp/g.max;casts+=f.casts;breaks+=f.broken;early+=f.stopped;missed+=f.escaped;heads+=f.leaders;muted+=f.silenced;secs+=g.clock
  }
 }
 console.log({tier,aim,n,won,casts,breaks,missed,early,taps,late,heads,muted,links,meanLink:+(linked/60/heads).toFixed(2),hp:Math.round(100*hp/n),seconds:Math.round(secs/n)})
}
for(const tier of [0,1,2,3])for(const aim of [false,true])sample(tier,aim)
