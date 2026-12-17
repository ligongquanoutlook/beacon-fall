'use strict';
const {Game,ENEMY}=require('./源码/engine.js'),V=require('./源码/campaign.js'),{X}=V,assert=require('node:assert/strict');
const old=require('./历史版本/04.2_火雨雷暴/源码/campaign.js');
const encode=d=>V.parse(JSON.stringify(d));
const ranges=[0,1,4,5,9,24,49,50];
for(const n of ranges){
 const d=V.fresh();
 d.stars.fill(1,0,n);d.ranks.fill(1,0,n);d.nights.fill(5,0,n);d.won=n;d.chips=1000;d.parts=20000;
 const ctx=X.growth(d);
 assert.equal(ctx.total,n*2);assert.equal(ctx.attack,14+n*2);
 if(n<=5){
   const x=old.fresh();x.parts=d.parts;x.chips=d.chips;x.stars.fill(1,0,n);x.won=n;x.ranks.fill(1,0,n);x.nights.fill(5,0,n);
   const migrated=encode(x);assert.deepEqual(ctx,X.growth(migrated));assert.equal(migrated.spec.meteor,0);assert.equal(migrated.won,n);
 }
 const i=Math.min(n,49),newGame=()=>new Game(3,false,i,d);
 const plain=newGame();
 const expectShot=Math.round((14+2*n)*78/14);assert.equal(Math.round(plain.preview('meteor')),expectShot);
 if(n===4||n===49)console.log('stage',n+1,'ATK',ctx.attack,'Lv1 fire',expectShot);
 const target={y:350,hp:100000,kind:'w',id:8999};
 plain.damage(target,78,'meteor');assert.equal(100000-target.hp,expectShot);
 assert.ok(!X.allocate(d,'fake',1)&&!X.allocate(d,'arc',0)&&!X.allocate(d,'arc',-1));
 if(!n)assert.ok(!X.allocate(d,'arc',1));
 while(X.strengthen(d)){}
 assert.equal(d.drill,Math.floor(n/2));assert.ok(!X.strengthen(d));
 assert.throws(()=>encode({...d,drill:d.drill+1}));
 if(n>=10){
   const before=newGame();
   for(let j=1;j<=20;j++){
    assert.ok(X.allocate(d,'meteor',1));
    const g=newGame(),normal=g.scales.regular,boss=g.scales.boss;
    assert.equal(normal.meteor,normal.fire);assert.equal(normal.arc,before.scales.regular.arc);
    assert.ok(Math.abs(normal.meteor/g.scales.rate-1-.03*j)<1e-6);
    assert.ok(Math.abs(boss.meteor/g.scales.rate-1-.03*j-.05*Math.floor(j/5))<1e-6);
    assert.equal(normal.solar,(normal.rift+normal.meteor)/2)
   }
   assert.ok(!X.allocate(d,'meteor',1));
   assert.equal(before.scales.regular.meteor,before.scales.rate);
   assert.ok(X.allocate(d,'meteor',-1))
 }
 X.recommend(d);
 assert.equal(X.growth(d).free,0);
 assert.ok(!X.allocate(d,'main',1));
 assert.deepEqual(encode(d),d);
 const overflow={...d.spec};
 overflow[Object.keys(overflow).find(k=>overflow[k]<20)]++;
 assert.throws(()=>encode({...d,spec:overflow}));
 assert.throws(()=>encode({...d,staff:[0,6]}));assert.throws(()=>encode({...d,mod:6}));
 assert.throws(()=>encode({...d,recent:[{id:6,q:3,box:10,dust:1,raised:true}]}))
}
assert.equal(new Set(V.route.map(m=>m.waves.map(w=>w.groups.join(' ')).join(';'))).size,50);
for(let i=0;i<50;i++){
 const a=V.route[i];assert.equal(a.waves.length,15);assert.equal(a.chapter,Math.floor(i/5));
 assert.ok(a.power>0&&a.speed>0&&a.order&&a.ending&&a.boss&&a.final&&V.hunts[i].name);
 for(const [n,w] of a.waves.entries()){
   const all=w.groups.join('');assert.equal(all.split('b').length-1,Number(n===9||n===14));
   assert.ok([...all].every(x=>ENEMY[x]));assert.ok(w.title)
 }
}
console.log('PASS training, point conservation, invalid saves, V4 catch-up, 50 distinct wave sets')
