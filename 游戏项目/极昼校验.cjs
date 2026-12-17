'use strict';
const assert=require('node:assert/strict'),V=require('./源码/campaign'),H=require('./源码/engine'),audio=require('./源码/audio');
const prior=require('./历史版本/16.0_星渊裂变/源码/campaign'),{Game,N}=H;
const copy=x=>V.parse(JSON.stringify(x)),d=prior.fresh();
d.currents=[1,0,1];d.paths=[0,1,0];d.autoCaptain=false;
assert.ok(prior.lootKit.J.record(d,0,'旧版六系'));
assert.deepEqual(copy(d),d);
assert.equal(new Set(N.list.map(a=>a.pair.slice().sort().join())).size,6);
for(const k of H.R.keys)assert.equal(N.list.filter(a=>a.pair.includes(k)).length,2);
const aim=(g,z,x,y)=>Object.assign(z,{x,y,base:x,speed:0,attack:4,hp:50000,max:50000});
const sounds=new Set();
for(const a of N.list){
 const g=new Game(875,true,0,d,{preview:true});g.foes=[];g.events=[];
 for(const [i,k] of a.pair.entries()){
   g.skills[k]=2;assert.equal(N.next(g,k).includes(a),i===1);
   g.status='choosing';g.choices=[k];assert.ok(g.take(k));
   assert.equal(g.nova.open.includes(a),i===1)
 }
 N.unlock(g);assert.equal(g.nova.open.length,1);
 assert.equal(g.events.filter(e=>e.type==='resonance').length,1);
 g.spawnGroup('wwww');
 const [z,entry,far,dead]=g.foes;
 aim(g,z,242,H.LINE+50);aim(g,entry,238,H.LINE-1);aim(g,far,455,609);far.hidden=true;aim(g,dead,242,H.LINE+50);dead.hp=0;
 for(let i=0;i<150;i++){g.clock+=1/60;N.step(g,1/60)}
 assert.equal(g.nova.counts[a.key],1);
 assert.equal(g.events.filter(e=>e.type==='superhit').length,a.beats.length);
 assert.equal(z.max-z.hp,g.dealt[a.key]);assert.ok(g.dealt[a.key]>0);
 assert.equal(entry.hp,entry.max);assert.equal(far.hp,far.max);assert.equal(dead.hp,0);
 if(a.i===5)assert.equal(g.shield,12);
 const event=g.events.find(e=>e.type==='supercast'),note=audio.describe(event,g);
 const pcm=audio.sample(note.name,note.n);assert.ok(pcm.length>8000&&pcm.every(n=>Math.abs(n)<=1)&&pcm.some(n=>Math.abs(n)>.12));
 sounds.add(require('node:crypto').createHash('sha256').update(Buffer.from(pcm.buffer)).digest('hex'));
 g.clock+=a.cd;N.step(g,1/60);assert.equal(g.nova.counts[a.key],2);
 g.status='choosing';const time=g.nova.running[0].age;g.update(.05);assert.equal(g.nova.running[0].age,time);
 g.startWave();assert.equal(g.nova.running.length,0);
 console.log(a.name,g.dealt[a.key],pcm.length)
}
assert.equal(sounds.size,6);
for(const effects of [true,false]){
 const g=new Game(780,effects,0,V.fresh(),{preview:true});
 g.index=1;g.nextGroup=99;g.foes=[];g.spawnGroup('wwwwww');g.foes.forEach((z,i)=>aim(g,z,134+27*i,340));
 for(const k of H.R.keys)g.skills[k]=3;
 N.unlock(g);for(let j=0;j<60*15;j++)g.update(1/60);
 assert.equal(Object.keys(g.nova.counts).length,6);assert.ok(g.nova.open.every(a=>g.dealt[a.key]>0));
 console.log('concurrent',effects,g.nova.counts);
}
console.log('PASS thresholds, old save, actual damage, bounds, death, pause, cooldown, resets, 6 sounds, all schools');
