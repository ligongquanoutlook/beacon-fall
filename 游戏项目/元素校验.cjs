// 隔离模拟器，校验六级上限、流派触发、旧档与三档主线的实际刷怪。
'use strict';
const assert=require('node:assert/strict'),V=require('./源码/campaign.js'),{T,lootKit:L}=V;
const {Game,SKILLS,POWER,health}=require('./源码/engine.js'),{save}=require('./守望校验.cjs');
const open=save(50);open.ranks.fill(3);
const raw={...open};delete raw.paths;
assert.deepEqual(V.parse(JSON.stringify(raw)).paths,[0,0,0]);
for(const paths of [[1],[0,2,1],[1,0,'1'],null])assert.throws(()=>V.parse(JSON.stringify({...open,paths})));
assert.throws(()=>new Game(6,false,0,V.fresh(),{trial:true}),/先守住/);
const arena=(d=V.fresh())=>{
 const g=new Game(5,true,0,d);g.index=1;g.nextGroup=100;g.events=[];
 for(const z of g.foes){z.x=z.base=220;z.y=288;z.hp=z.max=1e8;z.speed=0}
 return g
};
function take(g,k){g.status='choosing';g.choices=[k];return g.take(k)}
for(const [k,s] of Object.entries(SKILLS)){
 assert.equal(s.desc.length,6);const g=arena();
 assert.equal(g.cap(k),3);
 for(let n=1;n<=6;n++){
   if(n===4){
     assert.equal(take(g,k),false);assert.equal(g.skills[k],3);
     g.night=true;g.wave=11;assert.equal(g.cap(k),6)
   }
   assert.equal(take(g,k),true);assert.equal(g.skills[k],n);
   if(k==='siren'){assert.ok(g.horn());assert.equal(g.cd,g.cooldown(n))}
   for(let i=0;i<190;i++)g.update(1/60);
   for(const z of g.foes)assert.ok([z.x,z.y,z.hp,g.max,g.hp,g.left,g.cd,...Object.values(g.dealt)].every(Number.isFinite),k+' '+n);
   assert.ok(g.foes.length>0)
 }
 assert.equal(take(g,k),false);g.deal();assert.ok(!g.choices.includes(k));assert.equal(g.level,6)
}
let seen=0,combat=0;
for(let area=0;area<50;area++){
 for(const tier of [0,1,2,3]){
   const g=new Game(8,false,area,open,tier===3?{trial:true}:{tier});
   assert.equal(g.trialArea,tier===3?49:area);
   assert.equal(g.scale,[1,1.46,2.02,1.36][tier]);
   for(let wave=1;wave<=15;wave++){
     if(wave>1){g.foes.length=0;g.startWave()}
     const e=g.foes.filter(z=>z.elite);
     const n=tier>=2?1:tier*(wave%2);
     assert.equal(e.length,n,[area+1,tier,wave].join('/'));
     if(n)assert.equal(e[0].elite,1+(area+wave-1)%3);
     seen+=n;combat++;
     const multiplier=(wave<=10?[1,1.46,2.02,1.36]:[1,1.49,2.06,1.52])[tier];
     for(const z of g.foes.filter(z=>!z.elite)){
       const baseHP=health(z.kind,wave,area,g.trialArea,multiplier);
       if(z.banner!==undefined){
         assert.equal(z,g.front.head);assert.equal(z.banner,g.front.squads[wave]);
         assert.equal(z.max,Math.round(Math.round(z.baseHp*[2.95,3.45,3.9,5.4][tier])*1.5))
       }else assert.equal(z.max,baseHP)
     }
   }
 }
}
const g=arena(),[a,b]=g.foes;
g.skills.meteor=3;
g.damage(a,2,'meteor');let h=a.hp;
for(let i=1;i<=126;i++){
 T.step(g,1/60);
 if(i===21)assert.equal(a.hp,h);
 if(i===29){assert.ok(a.hp<h&&a.scorch>0);h=a.hp}
 if(i===54)assert.ok(a.hp<h&&a.scorch>0);
 if(i===78)assert.ok(a.pulses===0&&a.scorch>0)
}
assert.equal(a.pulses,0);assert.equal(a.scorch,0);
g.damage(b,7,'arc');assert.ok(b.charge>.9);T.step(g,1);assert.equal(b.charge,0);
a.plating=3;g.damage(a,10,'main');assert.equal(a.plating,2);g.horn();assert.equal(a.plating,0);
a.elite=2;a.stun=0;a.cycle=0;assert.ok(T.march(g,a,.1)>1);
a.charge=.3;assert.equal(T.march(g,a,.1),1);assert.equal(a.dash,0);
a.elite=3;a.cycle=0;a.scorch=.3;b.hp=100;T.march(g,a,.1);assert.equal(b.hp,100);
a.scorch=0;T.march(g,a,.1);assert.ok(b.hp>100);
for(const k of T.keys)for(const fork of [0,1])for(const n of [2,3,5,6]){
 const g=arena(),z=g.foes[0];g.paths[T.keys.indexOf(k)]=fork;g.skills[k]=n;g.arcs=2;
 T.cast(g,k,z,150,POWER[k][n]);
 if(n<3){assert.equal(g.fields.length+g.mists.length+g.delayed.length,0);continue}
 if(fork){
   for(let i=0;i<120;i++)T.step(g,1/60);
   assert.equal(g.events.filter(e=>e.type==='surge').length,k==='meteor'?(n===3?2:n===5?3:4):n);
   assert.equal(g.delayed.length,0);assert.ok(g.dealt[k]>0)
 }else if(k==='meteor'){
   const f=g.fields[0];assert.equal(f.life,({3:2.15,5:2.7,6:3.35})[n]);
   g.evos.add('flame');T.cast(g,k,z,150,POWER[k][n]);
   const plus=g.fields[1];assert.ok(plus.damage>f.damage&&plus.r>=f.r&&plus.life>=f.life);
   g.evos.add('nova');T.cast(g,k,z,150,POWER[k][n]);assert.equal(g.fields[2].damage,plus.damage*2)
 }else{
   assert.equal(g.mists.length,1);
   for(let i=0;i<30;i++)T.step(g,1/60);
   if(k==='arc')assert.ok(z.charge>0&&g.dealt.arc>0);
   else assert.ok(z.cold>0&&z.stun===({3:.45,5:.65,6:.9})[n])
 }
}
for(const [i,k] of V.A.families.entries()){
 const d=save(50);
 for(let slot=0;slot<3;slot++)L.wear(d.vault,L.gear(d.vault,4,i,()=>.1,slot).id);
 const g=arena(d);assert.equal(g.chorus,k);g.skills[k]=2;T.step(g,.01);assert.equal(g.chimes,0);
 g.skills[k]=3;
 for(const [t,c] of [[0,1],[7.99,1],[8,2],[16,3]]){g.clock=t;T.step(g,.01);assert.equal(g.chimes,c)}
 assert.equal(g.events.filter(e=>e.type==='resound').length,3)
}
console.log('PASS 10 x 6 ranks, 6 branches, fire ticks, 3 elites, 6 equipment sets,',combat,'wave starts and',seen,'elites');
