'use strict';
const assert=require('node:assert/strict'),V=require('./源码/campaign'),H=require('./源码/engine'),{Game,N}=H,L=V.lootKit;
const old=require('./历史版本/17.0_极昼风暴/源码/campaign');
const copy=d=>V.parse(JSON.stringify(d)),fixed=()=>.5;
const legacy=old.fresh();legacy.currents=[1,0,1];
old.lootKit.gear(legacy.vault,4,4,fixed,2);assert.deepEqual(copy(legacy),legacy);
const make=(d=V.fresh())=>{
 const g=new Game(723,true,0,d,{preview:true});g.night=true;g.foes=[];g.events=[];g.spawnGroup('wwwww');
 for(const [i,z] of g.foes.entries())Object.assign(z,{x:i===4?452:228+i*15,y:i===4?641:i===3?H.LINE-1:302,base:230,hp:45000,max:45000,speed:0,since:1});
 return g
};
for(const a of N.list){
 const g=make(),[k,u]=a.pair;
 g.skills[k]=4;g.skills[u]=4;N.unlock(g);assert.equal(g.nova.open.length,1);
 for(const s of [k,u]){
   g.choices=[s];g.status='choosing';assert.ok(g.take(s));
   assert.equal(N.evolved(g,a),s===u)
 }
 N.unlock(g);assert.equal(g.events.filter(e=>e.type==='ascension').length,1);
 for(let i=0;i<101;i++){g.clock+=1/60;N.step(g,1/60)}
 assert.ok(g.events.find(e=>e.type==='supercast')?.evolved);
 assert.ok(g.dealt[a.key]>0);
 assert.equal(g.foes[3].hp,45000);assert.equal(g.foes[4].hp,45000);
 if(a.i===0)assert.ok(g.fields.some(f=>f.kind==='fire'));
 if(a.i===1)assert.ok(g.foes[0].stun>=1.2);
 if(a.i===2)assert.equal(N.centers(g.nova.running[0],.95).length,2);
 if(a.i===3)assert.equal(g.fields.filter(f=>f.umbra).length,2);
 if(a.i===4)assert.equal(g.events.filter(e=>e.type==='darkHit').length,3);
 if(a.i===5)assert.equal(g.shield,30);
 console.log('PASS',a.title,g.dealt[a.key])
}
for(const [i,k] of L.family.entries()){
 const d=V.fresh(),v=d.vault;d.dust=60;
 let item;
 for(let n=0;n<3;n++){
   item=L.gear(v,4,i,fixed,n);item.rank=3;
   L.wear(v,item.id);v.gems[i*5]++;L.mount(v,n,5*i);
   const b=L.buffs(v,V.fusions);
   assert.equal(b.ranks[k],2*n+2);assert.equal(b.counts[k],n+1);
   if(n===1)assert.ok(b.boss[k]-b.hit[k]>.11999)
 }
 const set=make(d);set.skills[k]=4;set.augment(k,set.foes[0],60,142);
 assert.equal(set.nova.echoCD[k],8);
 assert.ok(L.imprint(d,item.id));assert.equal(d.dust,0);assert.equal(item.locked,true);assert.ok(!L.imprint(d,item.id));assert.deepEqual(copy(d),d);
 const g=make(d),z=g.foes[0];g.skills[k]=3;
 N.echo(g,k,z,60,142);N.echo(g,k,z,60,142);assert.equal(g.nova.echoCounts[k],1);assert.equal(g.nova.echoCD[k],5);
 for(let n=0;n<50;n++){g.clock+=1/60;N.step(g,1/60)}
 if(k==='siren')assert.equal(g.shield,24);
 else if(k==='rift'||k==='meteor')assert.equal(g.fields.length,2);
 else assert.ok(z.hp<45000);
 assert.equal(g.foes[3].hp,45000);assert.equal(g.foes[4].hp,45000);
 L.mount(v,0,-1);assert.equal(L.sets(v).ranks[k],5);
 const alone=make(d);alone.skills[k]=1;N.echo(alone,k,alone.foes[0],60,142);assert.equal(alone.nova.echoCD[k],8);
 L.wear(v,item.id);assert.ok(!L.sets(v).dark[k]);assert.deepEqual(copy(d),d);
 console.log('PASS',k,L.eclipses[i][0])
}
const d=V.fresh(),v=d.vault;d.stars[0]=3;d.won=10;d.ranks[0]=1;d.nights[0]=5;
for(let i=0;i<119;i++)L.gear(v,1,1,fixed,1);
const chest=()=>L.award(d,{area:0,tier:0,gearRandom:fixed});
for(let i=1;i<=9;i++)assert.ok(!chest().eclipse);
assert.ok(chest().eclipse);const j=v.umbra.findIndex(Boolean);assert.equal(j,0);
const restored=copy(d);assert.deepEqual(restored,d);
const saved=restored.vault;assert.ok(L.dismantle(restored,[saved.bag[0].id]));
const prize=L.pending(saved,j*5+4,fixed);assert.ok(prize.locked&&prize.eclipse);assert.equal(prize.q,4);assert.equal(saved.umbra[j],0);
assert.deepEqual(copy(restored),restored);
const fake=copy(d);fake.vault.umbra[0]=9;assert.throws(()=>copy(fake));
v.bag.at(-1).eclipse=true;assert.throws(()=>copy(d));
const fresh=V.fresh();assert.ok(L.award(fresh,{area:0,tier:0,gearRandom:()=>.002}).drop.eclipse);
console.log('PASS V17 save, V18 import validation, tenth chest, rare roll, protection, recovered full bag');
