'use strict';
const V=require('./源码/campaign.js'),H=require('./源码/engine.js'),assert=require('node:assert/strict'),{save}=require('./守望校验.cjs'),{B,lootKit:L}=V;
const copy=d=>V.parse(JSON.stringify(d));
function equipped(i,school=0){
 const d=save(i+1);d.ranks[i]=3;d.watch.kings[Math.floor(i/5)]=1;
 d.up.wall=d.up.power=d.up.post=d.up.strip=6;d.dust=100;d.parts=4000;
 d.pact.xp[1]=d.pact.xp[4]=V.P.limit;
 for(let slot=0;slot<3;slot++){
   const a=L.gear(d.vault,4,school,()=>.43,slot);a.rank=3;L.wear(d.vault,a.id)
 }
 assert.ok(B.equip(d,Math.floor(i/5)));return copy(d)
}
function run(d,i,f,seed=875){
 const g=new H.Game(seed,false,i,d,{tier:2,floor:f}),k=L.family[d.vault.bag[0].school];
 for(let j=0;j<60*1600;j++){
   if(g.status==='choosing'){
     const key=[k,'arc','rapid','boost','meteor','frost','rift','siren'].find(a=>g.choices.includes(a))||g.choices[0];assert.ok(g.take(key))
   }
   if(g.status!=='playing')break;
   if(!g.wardUsed&&g.hp<g.max*.25)g.shelter();
   g.update(1/60)
 }
 assert.notEqual(g.status,'playing');
 assert.ok(g.horns>0);assert.equal(g.orders,g.autoOrders);
 return g
}
if(require.main===module){
 let wins=0,total=0;const stats=[0,0,0],time=[0,0,0],wear=[0,0,0];
 for(let c=0;c<10;c++){
   const i=c*5+4,results=[];
   for(let f=1;f<=3;f++){
     let won=0;
     for(const [seed,k] of [[875,0],[291,1],[517,2],[302,3],[152,4],[738,5]]){
       const d=equipped(i,k);d.abyss=Array(30).fill(0);d.abyss.fill(3,c*3,c*3+f-1);
       const original=copy(d),g=run(d,i,f,seed),r=V.settle(d,g);total++;
       assert.ok(g.morph.all[0].awakened);
       assert.ok(r,'未结算 '+[i+1,f,k,g.status,g.wave,g.kingPhase,g.boxes]);assert.equal(V.settle(d,g),null);
       assert.deepEqual(d.stars,original.stars);assert.deepEqual(d.ranks,original.ranks);assert.deepEqual(copy(d),d);
       if(g.status==='won'){
         wins++;won++;stats[f-1]++;time[f-1]+=g.clock;wear[f-1]+=1-g.hp/g.max;
         assert.equal(g.wave,15);assert.equal(g.kingPhase,3);assert.equal(r.deep.dust,4*f+12);
         assert.ok(r.chest.q>=Math.min(f+1,3));assert.ok(B.rank(d,c)>=f);
         if(r.stars===3){
           const again=copy(d),manual=copy(d),draws=H.lootRolls(seed);
           const replay=V.deepSweep(again,i,f,draws);
           const actual=V.settle(manual,{...g,...H.lootRolls(seed),settled:false});
           assert.deepEqual(replay.loot,actual.loot);assert.deepEqual(replay.chest,actual.chest);assert.deepEqual(replay.training,actual.training);
           assert.deepEqual(replay.deep,actual.deep);assert.equal(replay.deep.dust,f*4);
           assert.equal(replay.parts,actual.parts);assert.equal(replay.chips,actual.chips)
         }
       }else{assert.equal(r.deep,undefined);assert.deepEqual(d.abyss,original.abyss)}
     }
     results.push(won)
   }
   console.log('深渊',i+1,results)
 }
 console.log('胜场 / 平均胜局秒数 / 胜局平均损耗%',stats,time.map((x,i)=>Math.round(x/stats[i])),wear.map((x,i)=>Math.round(x*100/stats[i])));
 console.log('PASS',wins,'wins in',total,'battles, 10 areas, all 30 floors')
}
module.exports={equipped,run};
