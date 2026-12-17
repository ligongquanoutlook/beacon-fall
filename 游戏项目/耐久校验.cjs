'use strict';
// 对照上个发行版的实际刷怪，避免重复叠加精英与护卫的生命倍率。
const assert=require('node:assert/strict'),H=require('./源码/engine.js'),V=require('./源码/campaign.js');
const previous=require('./历史版本/19.2_穿云机群/源码/engine.js');
const d=V.fresh();d.stars.fill(3);d.ranks.fill(3);d.hunts.fill(3);d.abyss=Array(30).fill(3);d.won=50;
const mk=(i,m={})=>new H.Game(117,true,i,d,m);
const counts={modes:0,waves:0,units:0,elite:0,banner:0,boss:0,guard:0,split:0};
function check(area,mode,lap=0){
 const g=mk(area,mode),p=new previous.Game(117,true,area,d,mode);
 assert.equal(g.max,p.max);assert.equal(g.preview('main'),p.preview('main'));
 assert.deepEqual(g.waves,p.waves);
 counts.modes++;
 for(let wave=1;wave<=15;wave++){
   for(const a of [g,p]){
     if(wave>1||lap){
       a.foes=[];a.events=[];a.lap=lap;a.wave=wave-1;a.startWave()
     }
     for(const group of a.waves[wave-1].groups.slice(1))a.spawnGroup(group);
     const split=a.foes.find(z=>z.kind==='s');if(split)a.spawnNear(split)
   }
   counts.waves++;assert.equal(g.foes.length,p.foes.length);
   const forecast=H.health('w',wave,area,g.trialArea,g.scale);
   for(const [j,z] of g.foes.entries()){
     const old=p.foes[j];counts.units++;
     assert.equal(z.kind,old.kind);assert.equal(z.speed,old.speed);assert.equal(z.attack,old.attack);
     assert.equal(z.max,Math.round(old.max*1.5),[area+1,JSON.stringify(mode),wave,z.kind].join('/'));
     assert.equal(z.hp,z.max);
     if(z.kind==='w'&&!z.elite&&z.banner===undefined)assert.equal(z.hp,forecast);
     if(z.elite)counts.elite++;if(z.banner!==undefined)counts.banner++;if(z.guard)counts.guard++;
     if(z.kind==='b')counts.boss++;if(z.kind==='n')counts.split++
   }
 }
 for(const v of [3,4,5,7,8,11,18,19,24,45,67])for(const s of [0,2,6,64]){
   const n=lap?Math.round(v*(1+.2*lap)):v;
   g.hp=g.max;g.shield=s;g.ward=0;g.impact(175,v);
   assert.equal(g.max-g.hp,Math.max(0,n-s));assert.equal(g.shield,Math.max(0,s-n));
   const evt=g.events.at(-1);assert.equal(evt.type,'breach');assert.equal(evt.dmg+evt.absorbed,n);
   const old=[g.hp,g.shield,g.events.length];g.ward=1;g.impact(175,v);assert.deepEqual([g.hp,g.shield,g.events.length],old)
 }
}
for(let i=0;i<50;i++){
 for(let tier=0;tier<3;tier++){check(i,{tier});check(i,{tier,hunt:true})}
 check(i,{trial:true});
 if(i%5===4){
   check(i,{event:'king'});check(i,{event:'depth'});check(i,{event:'depth'},2);
   for(let floor=1;floor<=3;floor++)check(i,{floor,tier:2})
 }
}
assert.equal(counts.waves,6150);assert.ok(Object.values(counts).every(n=>n>0));
console.log('PASS HP 150%, attack 100%, unchanged speed, waves, shields and growth',counts);
// 在独立靶场逐项核对减伤，含元素穿透和破甲后的恢复值。
function target(kind,area=0,mode={}){
 const g=new H.Game(117,true,area,area?d:V.fresh(),mode);
 g.foes=[];g.spawnGroup(kind);const z=g.foes[0];z.x=240;z.y=335;z.hp=z.max=1e6;
 const hit=key=>{const h=z.hp;g.damage(z,1000,key);return Math.round(1000*(h-z.hp)/g.rated(1000,key,kind==='b'))};
 return {g,z,hit}
}
{
 const {g,z,hit}=target('k');assert.equal(hit('arc'),100);assert.equal(hit('splash'),100);
 z.cold=2;assert.equal(hit('arc'),550);g.outfit.stats.volt=12;assert.equal(hit('arc'),670);
 hit('horn');assert.equal(hit('arc'),1000)
}
{
 const {g,z,hit}=target('t');assert.equal(hit('fire'),550);
 g.outfit.stats.pyro=10;assert.equal(hit('fire'),650);assert.equal(hit('main'),1000);
 z.plating=3;assert.equal(hit('main'),370);assert.equal(hit('main'),370);assert.equal(hit('main'),1000)
}
{
 const {z,hit}=target('v');assert.equal(hit('frost'),475);z.scorch=1;assert.equal(hit('frost'),1000)
}
{
 const {z,hit}=target('w');z.breed=0;z.crust=true;assert.equal(hit('main'),400);assert.equal(hit('main'),1000);
 z.armorUntil=3;assert.equal(hit('main'),325)
}
{
 const {g,z,hit}=target('b');z.carapace=2;assert.equal(hit('main'),775);hit('frost');assert.equal(z.carapace,0)
}
{
 const {g,hit}=target('b',4,{hunt:true,tier:1});g.bossCD=3;assert.equal(hit('main'),100);
 g.bossCD=6;g.escort();g.foes.at(-1).y=310;assert.equal(hit('main'),100)
}
console.log('PASS all ten mitigations, armor breaks and penetration');
for(const [name,dmg] of Object.entries(H.ENEMY)){
 const g=mk(0);g.foes=[];g.nextGroup=60;g.spawnGroup(name);const z=g.foes[0];z.y=H.GATE;z.attack=0;g.shield=0;
 g.update(1/60);assert.equal(g.max-g.hp,dmg.hit,name);
}
const g=mk(0);g.shield=0;g.spit=[{age:.99,life:1,tx:125},{age:.99,life:1,tx:200,damage:9}];g.update(1/60);assert.equal(g.max-g.hp,13);
const boss=mk(0);boss.foes=[];boss.wave=15;boss.night=true;boss.spawnGroup('b');boss.boss.y=400;boss.bossCD=0;boss.shield=0;boss.cd=5;boss.heroCD=8;boss.update(1/60);assert.equal(boss.max-boss.hp,46);
const warded=mk(0);warded.foes=[];warded.wave=15;warded.night=true;warded.spawnGroup('b');warded.boss.y=400;warded.bossCD=0;warded.update(1/60);assert.equal(warded.hp,warded.max);assert.ok(warded.events.some(e=>e.type==='interrupt'));
console.log('PASS auto interrupt. PASS live attacks: 11 enemy types including explosion, ranged impacts, final boss shock 69 -> 46');
