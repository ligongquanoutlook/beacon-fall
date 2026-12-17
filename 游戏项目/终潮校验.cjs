'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {Game,D,LINE}=require('./源码/engine'),V=require('./源码/campaign'),L=V.lootKit,A=require('./源码/audio');
const prior=require('./历史版本/14.0_深渊远征/源码/campaign'),{sim}=require('./模拟工具.cjs'),{save}=require('./守望校验.cjs');
const old=prior.fresh(),read=x=>V.parse(JSON.stringify(x));
assert.deepEqual(read(old),old);
assert.equal(new Game(1,false,0,read(old)).autoCaptain,true);
assert.equal(new Game(1,false,0,read(old),{preview:true}).autoCaptain,false);
for(const autoCaptain of [false,true])assert.equal(read({...old,autoCaptain}).autoCaptain,autoCaptain);
assert.throws(()=>read({...old,autoCaptain:'false'}),/队长设置/);
// 同一关卡与技能路线，分别覆盖单人空装失守、穿戴三件装备通关时的自动指挥。
for(const equipped of [false,true])for(let l=0;l<6;l++){
 const d=save(5,equipped);d.team=[l];
 const idle=new Game(1,false,5,d);idle.update(1/60);assert.equal(idle.orders,0);
 const g=sim(875,5,d,'meteor boost rapid',false);
 assert.equal(g.status,equipped?'won':'lost');assert.equal(g.orders,g.autoOrders);assert.ok(g.autoOrders>0);
 d.autoCaptain=false;
 const m=sim(875,5,d,'meteor boost rapid',false);
 assert.equal(m.orders,0);assert.ok(m.horns>0);
 console.log('leader',l,'equipped',equipped,g.status,g.wave,'auto orders',g.autoOrders,'manual policy without input',m.orders)
}
function make(){
 const d=V.fresh();d.team=[];
 const g=new Game(1,true,0,d);g.foes=[];g.events=[];g.spawnGroup('www');
 g.foes.forEach((z,i)=>Object.assign(z,{x:240,base:240,y:i===2?LINE-1:i===1?338:350,hp:50000,max:50000,speed:0}));
 assert.equal(g.foes.length,3);return g
}
const sounds=new Set();
for(const s of D.kits){
 for(let slot=0;slot<3;slot++){
  const v=V.fresh().vault;
  for(let j=0;j<3;j++)L.gear(v,j,j===slot?s.pair:s.i,()=>.55,j);
  const picked=D.assemble(v,s);assert.deepEqual(picked.map(o=>o.slot),[0,1,2]);
  v.worn=picked.map(o=>o.id);assert.equal(D.mixed(L.pieces(v)),s);
  L.gear(v,4,s.pair,()=>.55,slot);
  assert.deepEqual(D.assemble(v,s),picked);
  v.worn[slot]=L.gear(v,4,s.i,()=>.55,slot).id;assert.equal(D.mixed(L.pieces(v)),undefined)
 }
 for(const mix of [true,false]){
  const g=make(),z=g.foes[0];g.hp-=30;
  if(mix){
   g.surge.mix=s;
   for(let j=0;j<11;j++)D.strike(g,z);
   assert.equal(g.surge.fields.length,0);D.strike(g,z);
   assert.equal(g.surge.rounds,1)
  }else{
   g.skills[s.k]=5;D.trigger(g,s.k,z);assert.equal(g.surge.fields.length,0);
   g.skills[s.k]=6;D.trigger(g,s.k,z);D.trigger(g,s.k,z);assert.equal(g.surge.casts[s.k],1)
  }
  assert.equal(g.surge.fields.length,1);
  const e=g.events.find(e=>e.type==='finisher'),a=A.describe(e,g),pcm=A.sample(a.name,a.n);
  assert.ok(pcm.some(x=>Math.abs(x)>.001));sounds.add(crypto.createHash('sha256').update(pcm).digest('hex'));
  for(let j=0;j<120;j++)D.step(g,1/60);
  assert.ok(g.dealt[mix?'mix':s.k]>0,s.name+' '+mix);
  assert.equal(g.foes[2].hp,50000);assert.equal(g.surge.fields.length,0);
  assert.equal(D.table(g).total,g.foes.reduce((sum,o)=>sum+50000-o.hp,0));
  if(mix&&s.k==='frost')assert.equal(g.contributions.mix.shield,18);
  if(!mix&&s.k==='siren')assert.equal(g.contributions.siren.repair,16)
 }
}
assert.equal(sounds.size,12);
{
 const g=make(),[z,b]=g.foes;z.hp=1;b.kind='b';b.hp=13;
 for(const foe of [z,b,z,b])g.damage(foe,99999,'main');
 assert.deepEqual([D.table(g).total,g.contributions.main.boss,g.contributions.main.kills],[14,13,2])
}
{
 const g=make(),z=g.foes[0];
 g.control(z,'hero',2);g.control(z,'frost',0,2.3);D.duration(g,z,.5);
 assert.equal(D.table(g).rows.reduce((u,r)=>u+r.time,0),.5);
 z.kind='t';z.stun=.4;D.duration(g,z,.5);assert.equal(g.contributions.hero.time,.7);assert.equal(g.contributions.frost.time,.3)
}
{
 const g=make(),[z,e]=g.foes;z.breed=0;z.crust=true;
 g.damage(z,100,'main');assert.equal(z.hp,49960);g.damage(z,100,'main');assert.equal(z.hp,49860);
 z.crust=true;g.damage(z,100,'horn');assert.equal(z.hp,49760);
 e.breed=2;g.damage(e,100,'arc');assert.equal(e.hp,49865);
 z.breed=1;assert.ok(D.running(z));
 for(const k of ['cold','charge','stun']){z[k]=1;assert.ok(!D.running(z));z[k]=0}
 z.y=460;assert.ok(!D.running(z));
 for(const [k,style] of Object.entries({frost:'ice',fire:'fire',arc:'spark',main:'fall'})){
  const test=make();test.damage(test.foes[0],999999,k);assert.equal(test.events.find(a=>a.type==='down').finish,style)
 }
}
console.log('PASS V14 preferences, six captains, 18 layouts, 12 finishers and sound signatures, entry line, effective damage, control, three walkers and exits');
