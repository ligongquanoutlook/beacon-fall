'use strict';
const assert=require('node:assert/strict');
const V=require('./源码/campaign.js'),H=require('./源码/engine.js'),A=require('./源码/audio.js'),{save}=require('./守望校验.cjs'),{equipped}=require('./深渊战役.cjs');
const {B,lootKit:L}=V,{J,M}=L,old=require('./历史版本/13.0_异变熔炉/源码/campaign.js');
const copy=d=>V.parse(JSON.stringify(d)),snap=JSON.stringify;
assert.equal((H.LINE-H.ENTRY)/(H.GATE-H.ENTRY),.1);
const fixture=(k=0,foes='wwwww',site=4)=>{
 const d=equipped(site,k),g=new H.Game(54,true,site,d);
 g.foes=[];g.spawnGroup(foes);g.up.post=0;g.nextGroup=99;g.left=90;g.events.length=0;
 g.foes.forEach((z,j)=>Object.assign(z,{x:240+26*j,base:240+26*j,y:310+16*j,hp:1e6,max:1e6,speed:0}));
 return g
};
{
 const d=save(50,true);d.watch.kings.fill(2);d.parts=999;
 J.record(d,0,'旧方案');L.reroll(d,d.vault.bag[0],'',()=>.345);
 const v=old.parse(snap(d)),q=copy(v);assert.deepEqual(q,v);
 for(const [i] of B.relics.entries()){
   assert.equal(B.rank(q,i),1);q.watch.kings[i]=3;assert.equal(B.rank(q,i),2);
   q.watch.kings[i]=6;assert.equal(B.rank(q,i),3);
   assert.ok(B.equip(q,i));assert.deepEqual(B.item(copy(q)),B.item(q));
   const g=new H.Game(85,true,i*5+4,q);assert.equal(B.power(g,i),B.relics[i].levels[2]);
   if(i===0)assert.ok(g.shield>=25);
   if(i===1)assert.ok(g.reload<=16);
   if(i===2)assert.equal(B.rate(g,'towerSun',false),1.35);
   if(i===4){g.hp=5;B.wave(g);assert.equal(g.hp,25)}
   if(i===8)assert.ok(g.arcExtra>=3);
   if(i===9)assert.equal(B.rate(g,'main',true),1.4);
   assert.ok(J.record(q,1,'新方案'));assert.ok(J.apply(q,0));assert.equal(B.item(q),null);
   assert.ok(J.apply(q,1));assert.equal(B.item(q).i,i);assert.deepEqual(copy(q),q)
 }
 const clean=V.fresh();assert.ok(!B.equip(clean,0));assert.equal(V.deepSweep(clean,4,1,H.lootRolls(5)),null);
 for(const x of [0,-1,3,4,'1'])assert.equal(B.allowed(clean,4,x),false);
 const z=save(5);assert.throws(()=>new H.Game(1,true,4,z,{tier:2,floor:1}));z.ranks[4]=3;
 for(const mode of [{tier:1,floor:1},{tier:2,floor:2},{tier:2,floor:1,trial:true},{tier:2,floor:1,hunt:true}])assert.throws(()=>new H.Game(1,true,4,z,mode));
 for(const bad of [[1],Array(30).fill(4),[0,1,...Array(28).fill(0)],Array(30).fill(2)])assert.throws(()=>copy({...z,abyss:bad}));
 assert.throws(()=>copy({...z,vault:{...z.vault,keepsake:2}}));
 for(const w of B.weather){
   const g={weather:w};assert.equal(B.rate(g,w.up[0]),1.25);assert.equal(B.rate(g,w.up[1]),1.25);assert.equal(B.rate(g,w.down),.88);assert.equal(B.rate(g,'post'),1)
 }
 console.log('PASS V13 migration, pending refit, 10 relics x 3 levels, plans, unlocks, corrupted saves and 4 weather types')
}
for(let q=0;q<4;q++)for(let i=0;i<6;i++){
 const d=save(6),v=d.vault;d.parts=300;d.dust=100;
 const main=L.gear(v,q,i,()=>.35,0);main.rank=3;L.wear(v,main.id);
 v.gems[i*5]=1;L.mount(v,0,i*5);
 const a=L.gear(v,q,0,()=>.45,1),b=L.gear(v,q,3,()=>.53,2);
 const go=(ids=[a.id,b.id])=>L.promote(d,main.id,ids);
 const reject=ids=>{const start=snap(d);assert.equal(go(ids),false);assert.equal(snap(d),start)};
 reject([main.id,b.id]);reject([a.id,a.id]);reject([b.id,999]);reject([a.id]);reject([]);
 a.q++;reject();a.q--;
 a.locked=true;reject();a.locked=false;a.rank=1;reject();a.rank=0;
 main.locked=true;reject();main.locked=false;d.parts=0;reject();d.parts=300;
 L.wear(v,a.id);reject();J.record(d,0,'占用');L.wear(v,a.id);reject();J.erase(v,0);
 if(q>=2){a.pins=1;reject();delete a.pins}
 assert.ok(L.reroll(d,a,'',()=>.2));reject();J.finish(v,a.id,false);
 assert.ok(L.reroll(d,main,'',()=>.2));reject();J.finish(v,main.id,false);
 assert.ok(J.record(d,1,'当前'));const orig=copy(d);
 const next=L.upgrade(v,main.id,[a.id,b.id]);assert.ok(go());assert.deepEqual(main,next.next);
 assert.equal(d.parts,300-next.price);assert.equal(v.bag.length,1);assert.equal(main.q,q+1);
 assert.equal(main.rank,3);assert.deepEqual(v.socket,orig.vault.socket);assert.ok(J.active(d,v.plans[1]));
 assert.deepEqual(copy(d),d);reject()
}
console.log('PASS 24 promotion cases, costs, material guards, main item, socket and plans');
{
 const g=fixture(5,'wwwwk');g.skills.siren=3;for(const z of g.foes)z.y=H.LINE-.25;
 g.autoSignal(4);assert.equal(g.horns,0);assert.ok(!g.shelter());
 for(const z of g.foes.slice(1))z.y=H.LINE;
 g.autoSignal(.01);assert.equal(g.horns,1);assert.equal(g.morph.states.siren.casts,1);
 assert.equal(g.foes[0].hp,1e6);assert.equal(g.foes.at(-1).shell,false);
 g.autoSignal(1);assert.equal(g.horns,1);
 const boss=fixture(5,'b');boss.bossCD=5;boss.autoSignal(1);assert.equal(boss.horns,0);
 boss.bossCD=4;boss.autoSignal(.02);assert.equal(boss.horns,1);assert.equal(boss.bossCD,9);
 assert.ok(boss.events.some(e=>e.type==='interrupt'));
 const x=fixture(0);x.shield=0;assert.ok(x.shelter());assert.ok(!x.shelter());
 const health=x.hp;x.impact(240,32);assert.equal(x.hp,health);
 x.status='choosing';x.update(1);assert.equal(x.ward,5);x.status='playing';x.skills.meteor=0;
 for(let i=0;i<301;i++)x.update(1/60);
 assert.equal(x.ward,0);x.impact(240,32);assert.equal(x.hp,health-32);assert.ok(!x.shelter());
 x.startWave();assert.ok(x.wardUsed);assert.ok(!x.shelter())
}
console.log('PASS range, automatic horn, armor, boss interrupt, once per run shield, pause and expiry');
for(const {k,i} of M.data){
 const sim=second=>{
   const g=fixture(i,'wwwwwwww'),s=g.morph.states[k],z=g.foes[0];s.awakened=second;
   const out=g.foes.at(-1);out.y=H.LINE-1;
   g.foes[1].x=277;g.foes[1].y=291;g.foes[2].x=244;g.foes[2].y=356;
   g.skills[k]=3;
   if(k==='frost'){z.cold=2;z.hp=1;g.damage(z,11,'main')}else M.cast(g,k,z,H.POWER[k][3]);
   const fx=g.events.find(e=>e.type==='twin');assert.equal(!!fx,second);
   if(second){const cue=A.describe(fx,g),buf=A.sample(cue.name,cue.n);assert.ok(buf.every(Number.isFinite)&&buf.some(v=>Math.abs(v)>.02))}
   const field=g.morph.fields[0],x=field.x,y=field.y;
   for(let t=0;t<280;t++)M.step(g,1/60);
   if(k==='arc'&&second)assert.ok(Math.hypot(x-field.x,y-field.y)>10);
   assert.equal(g.morph.fields.length,0);assert.equal(out.hp,1e6);assert.ok(!out.cold&&!out.stun);
   assert.equal(s.casts,1);return s.damage
 };
 const base=sim(false),stronger=sim(true);assert.ok(stronger>base,[k,base,stronger].join())
}
console.log('PASS all six second mutations: real hits, extra damage, range, distinct audio triggers, no recursion');
