'use strict';
const {save,simulate}=require('./守望校验.cjs');
const {Game}=require('./源码/engine.js');
const V=require('./源码/campaign.js'),{P}=V,assert=require('node:assert/strict');
const clone=d=>V.parse(JSON.stringify(d));
const old=save(30,true);delete old.pact;
old.watch.service=[1,2,3,7,30,301];
const d=clone(old);
assert.equal(d.pact.books,30);assert.deepEqual(d.pact.xp,[100,200,300,700,3000,P.limit]);
assert.deepEqual(clone(d),d);
assert.equal(P.train(d,5,'read'),false);assert.equal(P.train(d,1,'b'),false);
assert.equal(P.train(V.fresh(),4,'a'),false);
assert.ok(P.train(d,1,'read'));assert.equal(d.pact.books,29);
for(let i=1;i<=30;i++){
 assert.equal(P.level(P.threshold(i)),i);
 if(i>1)assert.equal(P.level(P.threshold(i)-1),i-1)
}
for(const a of [null,{}, {...d.pact,books:-2},{...d.pact,xp:Array(6).fill(P.limit+1)},
    {...d.pact,stars:Array(6).fill(2)}, {...d.pact,trinkets:Array(6).fill(2)},
    {...d.pact,stars:[1,1,0,0,0,1.1]}])assert.throws(()=>clone({...d,pact:a}));
assert.throws(()=>clone({...V.fresh(),pact:d.pact}));
for(const [i,o] of P.slots.entries()){
 const u=save();u.team=[i];
 assert.equal(P.train(u,i,'star'),false);
 assert.ok(P.train(u,i,'a'));assert.equal(P.build(u).stats[o[0].key],o[0].value);
 for(const [n,lv] of P.gates.entries()){
   u.pact.xp[i]=P.threshold(lv);
   assert.ok(P.train(u,i,'star'));assert.equal(P.train(u,i,'star'),false);
   assert.equal(P.sheet(u,i).tier,[1,1,2,2,3][n]);
   assert.deepEqual(clone(u),u)
 }
 assert.ok(P.train(u,i,'b'));const p=P.build(u);
 assert.equal(p.stats[o[0].key],0);assert.equal(p.stats[o[1].key],3*o[1].value);
 assert.ok(P.train(u,i,'b'));assert.equal(P.sheet(u,i).wearing,0)
}
function unit(team,slot=0,lv=30,stars=5){
 const profile=save(30);
 profile.team=team;profile.mod=0;profile.spec=V.X.empty();
 for(const i of team){profile.pact.xp[i]=P.threshold(lv);profile.pact.stars[i]=stars;profile.pact.trinkets[i]=slot}
 const g=new Game(317,true,0,clone(profile));for(const z of g.foes)z.y=318;return g
}
function eq(a,b){assert.ok(Math.abs(a-b)<.0001,[a,b].join(' vs '))}
const low=unit([0],0,1,0),high=unit([0,1]);
eq(high.rated(100,'main')/low.rated(100,'main'),1.245);
eq(high.rated(100,'post')/low.rated(100,'post'),1.245);
eq(high.rated(100,'hero')/low.rated(100,'hero'),1.245);
assert.equal(unit([]).pact.team,undefined);assert.equal(unit([3]).pact.team,undefined);
const a=unit([0],2);a.cd=9;P.wave(a);eq(a.cd,4.5);
eq(unit([0],1).reload,unit([0]).reload-1.5);
const t=unit([1],1);t.pulseCD=0;t.towerPulse(.2);eq(t.pulseCD,V.towerStats(t.up.post).cd*.85);
const m=unit([1],2);m.hp=10;P.wave(m);eq(m.hp,28);
const v=unit([2],1);eq(v.shield,51);
const h=unit([2],2);h.impact(1,5000);eq(h.hp,120);h.impact(1,5000);assert.ok(h.hp<=0);eq(h.events.filter(e=>e.type==='blossom').length,1);
const hunt=unit([3],1),mark=hunt.foes[0];mark.hp=100000;hunt.locked=mark.id;hunt.damage(mark,100,'main');
eq(100000-mark.hp,Math.round(hunt.rated(100,'main')*(1+.15*hunt.up.focus)*1.27));
eq(unit([3],2).rated(10,'main',true)/unit([3]).rated(10,'main',true),1.15);
eq(unit([4],1).rated(10,'orbit')/unit([4]).rated(10,'orbit'),1.36);
const clock=unit([4],2);clock.links.add('hail');clock.linkCD.hail=0;clock.linkStep(1);eq(clock.linkCD.hail,4.8*.82);
eq(unit([1,5],1).captainPeriod,V.commands[1].cd-4.5);
eq(unit([1,5],2).rated(10,'main')/unit([1,5]).rated(10,'main'),1.12);
assert.equal(new Set(P.pairs.map(q=>q.name)).size,15);
for(const q of P.pairs){
 const ids=q.key.split('').map(Number);assert.equal(q,P.join(...ids));assert.equal(P.join(...ids.reverse()),q);
 const g=unit(ids);assert.equal(g.pact.team,q);eq(P.scale(g,'bond',false),1.45);
 g.foes=[];g.spawnGroup('kbw',true);
 const [z,b,w]=g.foes;
 for(const target of g.foes){target.x=230;target.y=385;target.max=target.hp=100000}
 b.hp*=2;g.hp=25;g.shield=0;g.cd=g.heroCD=9;
 P.step(g,2.98);eq(g.pact.casts,0);P.step(g,.03);
 assert.ok(g.dealt.bond>0);eq(g.pact.casts,1);assert.equal(g.events.find(e=>e.type==='duet').q,q);
 if(['03','34'].includes(q.key))assert.equal(z.shell,false);
 if(q.key==='01'){eq(g.hp,35);assert.ok(w.kick>0)}
 if(['02','24'].includes(q.key)){assert.ok(w.cold>0);assert.ok(g.shield>0)}
 if(q.key==='05')eq(g.cd,7);
 if(q.key==='12'){eq(g.hp,39);eq(g.shield,12)}
 if(q.key==='14')eq(g.pulseCD,1.5);
 if(q.key==='15')eq(g.shield,12);
 if(q.key==='25')eq(g.heroCD,7);
 if(q.key==='23'||q.key==='04')assert.ok(w.stun>0);
 if(q.key==='35')assert.ok(200000-b.hp>100000-w.hp);
 if(q.key==='13'||q.key==='45')assert.ok(g.fields.some(f=>f.kind==='fire'&&f.source==='bond'));
 if(q.key==='14'||q.key==='45')assert.ok(g.fields.some(f=>f.kind==='rift'));
 P.step(g,13.99);eq(g.pact.casts,1);P.step(g,.02);eq(g.pact.casts,2)
}
for(const event of ['king','depth']){
 const s=save(40,true),g=simulate(s,event,4,1234,16);
 const res=V.settle(s,g);
 assert.ok(res.training.raised.length===2);
 assert.equal(res.training.books,1);eq(res.training.raised[0].gain,event==='king'?150:60);
 const copy=clone(s);assert.equal(V.settle(s,g),null);assert.deepEqual(copy,s)
}
for(const hunt of [false,true]){
 const s=save(10),g=new Game(321,false,0,s,{hunt});
 for(let i=0;i<90000;i++){
  if(g.status==='choosing')g.take(g.choices[0]);
  if(g.status!=='playing')break;
  if(!g.heroCD)g.command();g.update(1/60)
 }
 assert.equal(g.status,'won');const r=V.settle(s,g);eq(g.pact.casts>0?1:0,1);
 eq(r.training.raised[1].gain,hunt?120:100);eq(s.pact.books,1);eq(s.pact.xp[0],0);
 assert.equal(V.settle(s,g),null);assert.deepEqual(clone(s),s)
}
console.log('PASS 30 levels, 5 gates, 12 items, 15 bonds, 4 modes, migration, duplicate payout, malformed saves')
