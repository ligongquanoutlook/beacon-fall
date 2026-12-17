'use strict';
const assert=require('node:assert/strict'),V=require('./源码/campaign.js'),{Game}=require('./源码/engine.js');
const {A,lootKit:L,X}=V,old=require('./历史版本/05.1_长夜航线/源码/campaign.js');
const fs=require('node:fs'),{sim,plans}=require('./模拟工具.cjs');
function save(n=10){
  const d=V.fresh();d.stars.fill(3,0,n);d.won=n;d.ranks.fill(1,0,n);d.nights.fill(5,0,n);
  return d
}
const copy=d=>V.parse(JSON.stringify(d));
const src=old.fresh();src.stars.fill(3,0,5);src.won=5;src.ranks.fill(1,0,5);src.nights.fill(5,0,5);
for(const i of [1,5]){const o=old.lootKit.claim(src,i,0,()=>.6);old.lootKit.wear(src.vault,o.id)}
old.lootKit.merge(src.vault,0);old.lootKit.mount(src.vault,0,1);
const migrated=copy(src);assert.deepEqual(migrated.vault,src.vault);assert.deepEqual(migrated.attune,A.fresh());
assert.ok(!A.choose(save(4),'meteor')&&A.choose(migrated,'meteor'));assert.ok(!A.select(migrated,'meteor',1));
for(let i=0;i<10;i++)assert.ok(X.allocate(migrated,'meteor',1));assert.ok(A.select(migrated,'meteor',2));
assert.equal(A.active(migrated,'meteor'),2);X.allocate(migrated,'meteor',-1);assert.equal(A.active(copy(migrated),'meteor'),0);
X.allocate(migrated,'meteor',1);assert.equal(A.active(copy(migrated),'meteor'),2);assert.ok(!A.select(migrated,'post',1));
assert.ok(A.choose(migrated,'arc'));assert.equal(new Game(332,false,0,migrated).awake.relic,'arc');
for(const v of [null,{}, {runes:[1,1,1,0,0],relic:0},{runes:[1,0,3,0,0,0],relic:-1},{runes:[0,0,0,0,0,0],relic:6}])assert.throws(()=>copy({...src,attune:v}));
function kit(d,k){
  for(const m of [1,5,10]){
    const id=L.claim(d,m,A.families.indexOf(k),()=>.72).id;
    assert.ok(L.wear(d.vault,id));
    const g=new Game(100,true,0,d),gear=d.vault.bag;
    const lines=gear.reduce((s,o)=>s+o.lines[0][1],0);
    assert.equal(g.outfit.stats[k],lines+(m===1?0:8));
    assert.equal(g.awake[k].set,m===10)
  }
}
function room(k,rune=0,set=false,relic=false,lv=10){
 const d=save();d.spec[k]=lv;
 if(set)kit(d,k);if(relic)assert.ok(A.choose(d,k));if(rune)assert.ok(A.select(d,k,rune));
 const g=new Game(201,true,0,copy(d));g.autoHorn=false;/* 单独验证原招式，自动鸣笛另见深渊校验 */g.foes=[];g.spawnGroup('wwwwwwww');
 g.foes.forEach((z,i)=>{z.x=z.base=80+(i%4)*95;z.y=365+Math.floor(i/4)*90;z.hp=z.max=100000+i;z.speed=0});
 g.events=[];g.left=999;g.nextGroup=99;g.skills[k]=1;
 return g
}
for(const k of A.keys)for(let i=0;i<=20;i++){
 const d=save();d.spec[k]=i;
 const a=new Game(7,false,0,d).awake[k];assert.equal(a.n,Math.floor(i/5));assert.equal(a.p,Math.floor(i/10));
 if(i%5>0){const prev=room(k,0,false,false,i-1).awake[k];assert.equal(prev.color,a.color);assert.equal(prev.name,a.name)}
}
const r1=room('meteor',1),r2=room('meteor',2);
for(const g of [r1,r2]){
 g.meteorStep(.1);assert.equal(g.rain.r,88*1.1);
 g.meteorStep(.49);assert.ok(g.dealt.meteor>0);
}
assert.equal(r1.fields.length,1);for(let i=0;i<50;i++)r1.fieldsStep(.016);assert.ok(r1.events.some(e=>e.type==='hit'&&e.source==='fire'&&e.dmg>0));
assert.equal(r2.events.filter(e=>e.mode==='split').length,2);
const rain=room('meteor',0,true);rain.meteorStep(.1);assert.equal(rain.rain.targets.length,2);
rain.meteorStep(.49);assert.equal(rain.events.filter(e=>e.type==='meteor').length,2);
const storm=room('arc',2,true);storm.shots=2;storm.mainShot(storm.foes[1]);storm.flightStep(.22);assert.ok(storm.events.some(e=>e.back)&&storm.events.some(e=>e.fork));
const ice=room('frost',1,true);ice.frostCD=0;ice.update(.01);
assert.ok(ice.foes.some(z=>z.stun===.5)&&ice.events.some(e=>e.mode==='wall'));
const wing=room('drone',2,true);for(let j=0;j<3;j++){wing.droneCD[0]=0;wing.update(.016)}
assert.equal(wing.events.filter(e=>e.mode==='wing').length,2);assert.ok(wing.events.some(e=>e.mode==='hunt'));
const whirl=room('rift',1,true);whirl.fieldsStep(.2);assert.equal(whirl.fields.length,2);assert.ok(Math.abs(whirl.fields[0].total-1.9)<1e-9);
const horn=room('siren',1,true);horn.horn();assert.equal(horn.shield,22);assert.equal(horn.awake.echo,.65);assert.ok(horn.cd>0);
for(let i=0;i<42;i++)horn.update(.016);
assert.ok(horn.events.some(e=>e.mode==='echo'));
const result=[];
for(const [i,k] of A.families.entries()){
 const g=room(k,1,false,true);
 for(const t of [0,8.99,9]){g.clock=t;A.cast(g,k,g.foes[1],45,100,[g.foes[0]]);assert.equal(g.awake.casts,t<9?1:2)}
 assert.equal(g.events.filter(e=>e.type==='relic').length,2);
 assert.equal(g.events.filter(e=>e.kind==='relic').length,2);
 assert.ok(g.dealt[k]>0);
 const record={k,variants:[]};
 for(const rune of [1,2]){
   const d=save(49);d.spec[k]=20;X.recommend(d);d.drill=23;kit(d,k);A.select(d,k,rune);A.choose(d,k);
   d.team=[4,1];d.staff=[0,1,2,3,4,5];d.mod=5;d.quality[5]=4;for(const k in d.up)d.up[k]=6;d.tower=2;
   const before=JSON.stringify(d);
   const p=[0,1,2,3].map(r=>{
     const g=sim(44+589*r,49,copy(d),k+' '+plans[1],true);
     assert.ok(g.awake.casts>0&&g.dealt[k]>0,k+' must fire');
     assert.ok(g.awake.casts<=1+Math.floor(g.clock/9));
     assert.equal(g.wonWaves,15);
     return {hp:g.hp,casts:g.awake.casts,damage:g.dealt[k]}
   });
   assert.equal(JSON.stringify(d),before);record.variants.push({rune,p})
 }
 result.push(record)
}
fs.writeFileSync('./验证/觉醒实战.json',JSON.stringify(result,null,2));console.log('PASS V5.1 equipment, 168 mastery values, 6 sets, 12 runes, 6 relics, 48 last-stage trials');
