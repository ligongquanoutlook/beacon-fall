'use strict';
const assert=require('node:assert/strict');
const V=require('./源码/campaign.js'),H=require('./源码/engine.js');
const old=require('./历史版本/18.0_蚀日星潮/源码/campaign.js');
const {tuning:T,lootKit:L}=V,restore=d=>V.parse(JSON.stringify(d));
const legacy=old.fresh();legacy.parts=74650;legacy.chips=4550;
for(const k in legacy.up)legacy.up[k]=6;
const d=restore(legacy);
assert.deepEqual(d.up,legacy.up);assert.equal(V.maxHp(d),old.maxHp(legacy));
assert.deepEqual(d.vault,legacy.vault);
assert.equal(V.route.length,50);assert.ok(V.route.every(a=>a.waves.length===15));
assert.deepEqual([5,6,11,12,17,18,19,20].map(T.grade),[0,1,1,2,2,3,3,4]);
const labels=new Set();
for(const [k,a]of Object.entries(V.lab)){
 const {currency:c,cost}=a,empty=V.fresh();
 assert.ok(!T.tune(empty,k));assert.equal(cost.length,20);
 assert.deepEqual(cost.slice(0,6),old.lab[k].cost);
 for(let i=1;i<20;i++)assert.ok(cost[i]>cost[i-1]);
 const start=d[c];assert.ok(T.tune(d,k,()=>0));assert.equal(d[c],start);
 const base=T.perk(d,k);assert.ok(T.tune(d,k,()=>0));assert.equal(d[c],start-(c==='parts'?95:4));
 const pending=restore(d);assert.deepEqual(pending.tuning,d.tuning);
 assert.ok(!T.tune(d,k));assert.ok(!T.tune(pending,k));assert.equal(pending[c],d[c]);
 assert.ok(T.decide(pending,k,true));assert.equal(pending.tuning[k].now,1);
 assert.ok(T.decide(d,k,false));assert.deepEqual(T.perk(d,k),base);
 for(let n=6;n<20;n++){
  const before=d[c];assert.ok(V.improve(d,k));assert.equal(d[c],before-cost[n]);
  assert.notEqual(a.stat(n),a.stat(n+1));assert.equal(restore(d).up[k],n+1)
 }
 assert.equal(T.perk(d,k).v,base.v*4);assert.ok(!V.improve(d,k));
 const short=restore(d);short[c]=T.fee(d,k)-1;assert.ok(!T.tune(short,k));
 for(let i=0;i<3;i++){
  d.tuning[k].now=i;
  const perk=T.perk(d,k),g=new H.Game(273,true,0,restore(d));
  assert.equal(g.perks[perk.id],perk.v);labels.add(perk.id)
 }
 console.log(k,c,cost.reduce((a,b)=>a+b,0),a.stat(20))
}
assert.equal(labels.size,18);
for(const t of [{now:3},{now:0,next:0},{now:0,next:7},{now:1,val:9},null])assert.throws(()=>restore({...d,tuning:{post:t}}));
assert.throws(()=>restore({...d,up:{...d.up,wall:21}}));
const v=d.vault,o=L.gear(v,4,0,()=>.2,1);assert.ok(L.salvageable(v,o));
for(const tag of ['locked','pins']){o[tag]=1;assert.ok(!L.salvageable(v,o));delete o[tag]}
v.refit={id:o.id};assert.ok(!L.salvageable(v,o));delete v.refit;
L.wear(v,o.id);assert.ok(!L.salvageable(v,o));
function lane(points){
 const g=new H.Game(57,true,0,V.fresh(),{preview:true});
 g.foes=[];g.spawnGroup('w'.repeat(points.length));assert.equal(g.foes.length,points.length);
 g.foes.forEach((z,i)=>{z.x=z.base=points[i][0];z.y=points[i][1];z.hp=z.max=99999;z.since=1;z.speed=0});
 return g
}
const speeds=[];
for(let lv=1;lv<=6;lv++){
 const g=lane([[240,477],[388,234],[25,398],[240,H.LINE-.5]]);
 g.skills.siren=lv;g.soundWave();const [a,b,c,z]=g.foes;
 assert.ok(a.kick>0);assert.equal(c.hp,c.max);assert.equal(z.hp,z.max);
 if(lv===1)assert.equal(b.hp,b.max);
 if(lv===6)assert.ok(b.hp<b.max);
 speeds.push(a.kick)
}
assert.ok(speeds.slice(1).every((n,i)=>n>speeds[i]));
const g=lane([[240,430],[225,435],[248,414],[76,432],[401,427]]);
g.skills.rift=6;g.outfit.dark.rift=true;g.timers.rift=0;g.fieldsStep(1/60);
const wells=g.fields.filter(f=>f.kind==='rift'),main=wells.find(f=>!f.twin),twins=wells.filter(f=>f.twin);
assert.equal(main.r,143);assert.equal(twins.length,2);
for(const z of g.foes.slice(3)){
 const dist=f=>Math.hypot(z.x-f.x,z.y-f.y);
 assert.ok(dist(main)>main.r);assert.ok(twins.some(f=>dist(f)<f.r))
}
const ice=lane([[240,424],[401,424]]);
ice.frostCD=0;ice.skills.frost=6;ice.update(1/60);
assert.equal(ice.events.find(e=>e.type==='ice').r,144);
console.log('PASS V18, 50 x 15, 6 x 20, 18 modifiers, alternate choices, protection, twin coverage and siren speeds',speeds)
