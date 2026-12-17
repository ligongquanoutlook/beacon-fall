// 验证真实命中、作用范围、等级门槛与旧存档。渲染帧另用星渊测试与星渊特效校验。
'use strict';
const assert=require('node:assert/strict'),V=require('./源码/campaign'),L=V.lootKit,{Game,R,D,LINE}=require('./源码/engine');
const {save}=require('./守望校验.cjs'),old=require('./历史版本/15.0_终潮之力/源码/campaign');
const copy=d=>V.parse(JSON.stringify(d));
const prior=old.fresh();prior.autoCaptain=false;prior.paths=[1,0,1];assert.deepEqual(copy(prior),prior);
for(const v of [[1],[0,0,1,1],[1,'2',0],[0,0,2],false,null])assert.throws(()=>copy({...prior,currents:v}));
{
 const d=copy(prior),J=L.J;
 assert.ok(old.lootKit.J.record(prior,0,'旧版预设'));
 d.vault.plans=copy(prior).vault.plans;
 d.currents=[1,0,1];d.paths=[0,1,0];
 assert.ok(J.record(d,1,'新版预设'));
 d.currents.fill(0);
 const update=copy(d);
 assert.ok(J.apply(update,1));
 assert.deepEqual(R.paths(update),[0,1,0,1,0,1]);
 assert.ok(J.active(update,update.vault.plans[1]));
 assert.ok(J.apply(update,0));
 assert.deepEqual(update.paths,prior.paths);
 assert.ok(!('currents' in update));
 assert.ok(J.active(update,update.vault.plans[0]));
 assert.deepEqual(copy(update),update);
 for(const bad of [[0,2,1],[1,0],false,null]){
   update.vault.plans[1].currents=bad;
   assert.throws(()=>copy(update));
   assert.equal(J.apply(update,1),false)
 }
}
for(let j=0;j<64;j++){
 const p=Array.from({length:6},(_,i)=>(j>>i)&1);
 const d=copy({...prior,paths:p.slice(0,3),currents:p.slice(3)});
 assert.deepEqual(R.paths(new Game(15,false,0,d)),p)
}
function room(school=-1,q=4,slot=0,area=0){
 const d=save(Math.max(area+1,6));d.team=[];d.up.power=0;d.mod=0;d.vault=V.fresh().vault;
 if(school>=0)L.wear(d.vault,L.gear(d.vault,q,school,()=>.49,slot).id);
 const g=new Game(151,true,area,d);
 g.foes=[];g.events=[];g.spawnGroup('wwwwww');
 g.foes.forEach((a,i)=>Object.assign(a,{x:225+i*16,base:225+i*16,y:i===5?LINE-1:390+i*4,speed:0,hp:100000,max:100000}));
 return g
}
function step(g,frames=93){for(let i=0;i<frames;i++){g.clock+=1/60;R.step(g,1/60)}}
for(const [i,k] of R.keys.entries()){
 for(let slot=0;slot<3;slot++)for(const quality of [3,4]){
   const g=room(i,quality,slot),z=g.foes[0];g.skills[k]=4;
   if(k==='rift')g.zone('rift',z,160,2,0);
   for(let t=0;t<2;t++)R.cast(g,k,z,100);
   assert.equal(g.star.counts[k]||0,quality===4?1:0);
   if(quality===4){
    if(i===4){assert.equal(g.fields.filter(f=>f.twin).length,1);g.skills.rift=0;for(let j=0;j<40;j++)g.fieldsStep(1/60)}
    else step(g);
    assert.ok(g.dealt[k]>0,k+' legendary');
    assert.equal(g.foes[5].hp,100000);
    assert.equal(g.events.filter(x=>x.type==='legendary').length,1);
    g.skills[k]=4;g.clock=R.legends[i].cd+.01;R.cast(g,k,z,100);
    assert.equal(g.star.counts[k],2)
   }
 }
}
for(const k of R.keys.slice(3))for(const side of [0,1])for(const n of [2,3,5,6]){
 const g=room(),z=g.foes[0];g.skills[k]=n;g.currents[R.keys.indexOf(k)-3]=side;
 if(k==='rift')g.zone(k,z,150,2,0);
 R.cast(g,k,z,100);
 const high=n>=5;
 if(k==='drone')assert.equal(g.star.pulses.length,n<3?0:side?(high?3:2):(high?5:3));
 if(k==='rift'&&!side)assert.equal(g.fields[0].life,n<3?2:high?2.6:2.4);
 if(k==='siren'&&!side)assert.equal(g.shield,n<3?0:high?18:10);
 if(side&&n>=3){
  step(g);assert.ok(g.dealt[k]>0);assert.equal(g.foes.at(-1).hp,100000)
 }
}
for(const i of [0,1,2]){
 const g=room(-1,4,0,i),b=g.boss=g.foes[0];g.wave=15;g.tier=1;b.kind='b';b.hp=69500;
 R.phase(g,b);assert.equal(b.turn,2);assert.ok(b.carapace>0);
 assert.equal(R.amend(g,b,100,'main'),77.5);
 const key=R.shell(i).keys[0];assert.ok(R.amend(g,b,100,key)>117);
 assert.equal(g.star.broke,1);assert.equal(b.carapace,0);step(g,300);assert.equal(g.star.summoned,0);
 b.hp=28000;R.phase(g,b);assert.equal(b.turn,3);assert.equal(b.exposed,2);
 const a=g.foes[1];g.boss=a;a.kind='b';a.hp=64000;R.phase(g,a);step(g,288);
 assert.equal(g.star.summoned,2);assert.ok(g.foes.slice(-2).every(z=>z.kind==='r'&&z.y<LINE));step(g,300);assert.equal(g.star.summoned,2)
}
for(const i of [0,10,15,20]){
 const g=room(-1,4,0,i),z=g.foes[0],k=g.sky.up[0];
 assert.equal(R.amend(g,z,100,k),100);
 g.wave=3;assert.equal(Math.round(R.amend(g,z,100,k)),110);assert.equal(R.amend(g,z,100,'main'),100)
}
for(let i=0;i<6;i++)for(const stars of [0,2,5]){
 const g=room();g.leader=i;g.pact.seats=[{stars}];g.hp-=70;
 R.order(g);assert.equal(g.star.art.length,Number(stars>=2));
 assert.equal(!!(g.marked||g.shield||D.table(g).total||g.foes[0].stun),stars===5)
}
console.log('PASS 64 branch presets, 36 affix cases, 24 new branch checks, carapace states/counters/summons, 4 weather types, 18 hero tiers');
