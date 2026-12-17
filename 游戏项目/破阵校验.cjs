'use strict';
const H=require('./源码/engine.js'),{F,Game}=H,V=require('./源码/campaign.js');
const A=require('./源码/audio.js'),assert=require('node:assert/strict');
const d=require('./守望校验.cjs').save(50);d.ranks.fill(3);d.hunts.fill(3);
const before=JSON.stringify(d);
let waves=0,bands=0,bosses=0;
for(let area=0;area<50;area++)for(const mode of [{},{tier:1},{tier:2},{trial:true},{hunt:true},{hunt:true,tier:1},{hunt:true,tier:2}]){
 const g=new Game(53,false,area,d,mode),p=F.plan(area,V.route[area],g.tier,g.trial);
 assert.notEqual(p.a,p.b);
 for(let i=1;i<=15;i++){
   if(i>1){g.foes=[];g.startWave()}
   const f=g.front;
   if(p.waves.includes(i)){
     assert.equal(f.head.banner,p.squads[i]);
     assert.equal(f.head.kind,'w');assert.ok(!f.head.elite&&g.foes.includes(f.head));bands++
   }else assert.equal(f.head,null);
   if(g.boss){assert.deepEqual(f.stages,i===15?[p.b,p.a]:[p.a]);bosses++}
   assert.ok(g.foes.every(z=>!H.inRange(z)&&z.y<H.ENTRY));waves++
 }
}
assert.equal(JSON.stringify(d),before);
console.log('PASS',waves,'waves',bands,'squads',bosses,'boss encounters');
const tick=(g,n)=>{for(let i=0;i<n;i++)g.update(1/60)};
function scene(k,boss=false){
 const g=new Game(103,true);g.autoHorn=false;/* 单独验证原招式，自动鸣笛另见深渊校验 */g.foes=[];g.wave=boss?9:3;g.front.squads[4]=k;g.startWave();
 const f=g.front;
 if(boss)f.stages=[k];
 const z=boss?g.boss:f.head;
 g.foes=[z];g.spawnGroup('wwwww');
 g.events=[];g.nextGroup=90;g.left=90;g.tier=0;
 for(const [i,a] of g.foes.entries()){
   a.y=350;a.x=a.base=i===5?421:110+i*18;a.speed=0;
   a.max=10000;a.hp=7100
 }
 g.foes.at(-1).y=H.LINE-80;
 return g
}
for(const [k,t] of F.types.entries()){
 const g=scene(k),f=g.front,[z,a]=g.foes,beyond=g.foes.at(-1);
 tick(g,1);assert.equal(f.mates.length,4);
 beyond.y=350;assert.ok(!F.joined(g,beyond));
 if(k===0)assert.equal(F.speed(g,a),1.48);
 if(k===1){g.damage(a,100,'main');assert.equal(a.hp,7067)}
 if(k===2){tick(g,111);assert.equal(a.hp,8700);assert.equal(beyond.hp,7100)}
 if(k===3){
   tick(g,156);assert.equal(g.hp,g.max);
   assert.equal(g.spit.length,1);tick(g,65);assert.equal(g.hp,g.max-5)
 }
 if(k===4){
   for(const other of [...f.mates])g.damage(other,20000,'main');
   assert.equal(f.brood,3);assert.equal(g.foes.filter(u=>u.kind==='n'&&u.y<H.ENTRY).length,3)
 }
 const h=scene(k),head=h.front.head;tick(h,1);
 h.damage(head,1,'main');assert.equal(h.front.mute,0);
 h.damage(head,1,t.weak);assert.equal(h.front.mute,3);
 assert.ok(!F.joined(h,h.foes[1]));
 tick(h,179);assert.equal(h.front.mates.length,0);
 if(k===2){assert.ok(h.front.mute>.76&&head.pulses===0);tick(h,48)}
 tick(h,3);
 assert.equal(h.front.mates.length,4,JSON.stringify([k,h.front.mute,h.status]));
 h.tower=['arc','frost','meteor'].indexOf(t.weak);h.damage(head,3,'post');assert.equal(h.front.mute,3);
 h.damage(head,99999,'main');assert.equal(h.front.head,null);
 const b=scene(k,true),boss=b.boss;
 tick(b,1);assert.ok(b.front.core);
 const prev=b.foes[1].id;b.locked=prev;
 const point=F.point(boss);b.select(point.x,point.y);assert.equal(b.locked,boss.id);
 b.status='choosing';tick(b,180);assert.equal(b.front.left,4);
 b.status='playing';b.left=0;tick(b,65);
 assert.equal(b.front.broken,1);assert.equal(b.front.core,null);
 assert.equal(b.locked,prev);assert.ok(b.foes[1].stun>0);
 const life=boss.hp;b.damage(boss,100,'drone');assert.equal(life-boss.hp,135);
 tick(b,184);assert.equal(b.front.open,0);
 const u=scene(k,true);tick(u,1);u.damage(u.boss,1,t.weak);assert.equal(u.front.charges,1);
 u.damage(u.boss,1,t.weak);assert.equal(u.front.charges,1);
 tick(u,26);u.damage(u.boss,1,t.weak);assert.equal(u.front.broken,1);
 const v=scene(k,true);v.foes.at(-1).y=-800;tick(v,242);
 assert.equal(v.front.escaped,1);
 if(k===0){assert.equal(F.speed(v,v.boss),1.65);assert.equal(F.speed(v,v.foes.at(-1)),1)}
 if(k===1){v.damage(v.boss,100,'main');assert.equal(v.boss.hp,7067)}
 if(k===2){assert.equal(v.boss.hp,7700);assert.equal(v.foes[1].hp,10000)}
 if(k===3){
   assert.equal(v.spit.length,3);assert.equal(v.hp,v.max);tick(v,95);assert.equal(v.hp,v.max-18)
 }
 if(k===4)assert.ok(v.foes.slice(-3).every(a=>a.y<H.ENTRY)&&v.foes.slice(-3).map(a=>a.kind).join('')==='rsr');
 const a1=scene(k,true);tick(a1,4);a1.damage(a1.boss,99999,'main');assert.equal(a1.front.stopped,1);tick(a1,260);assert.equal(a1.front.escaped,0);
 const cue=A.describe({type:'edict',k},g);assert.ok(A.sample(cue.name,cue.n).length>1000);
}
const last=scene(3,true);last.wave=15;last.front.stages=[3,2];tick(last,1);
last.damage(last.boss,2300,'main');assert.ok(last.boss.angry);tick(last,250);
assert.equal(last.front.casts,1);last.bossCD=8;tick(last,116);assert.equal(last.front.core.k,2);
assert.equal(last.front.stages.length,0);
console.log('PASS all five pack effects and counters, towers, charge lock, auto release, vulnerability, pause, death, delayed fire, phase 2 and audio')
