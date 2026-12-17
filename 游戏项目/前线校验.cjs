'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto'),H=require('./源码/engine.js'),V=require('./源码/campaign.js');
const {Game,LINE,ENTRY,GATE}=H,A=require('./源码/audio.js'),{sim}=require('./模拟工具.cjs'),{save}=require('./守望校验.cjs');
const clone=d=>V.parse(JSON.stringify(d));
assert.equal((GATE-LINE)/(GATE-ENTRY),.9);
const road=save(50);road.ranks.fill(3);road.hunts.fill(3);
let count=0;
for(let area=0;area<50;area++)for(const mode of [{},{tier:1},{tier:2},{trial:true},{hunt:true,tier:2}]){
 const g=new Game(area,true,area,road,mode);
 for(let i=1;i<=15;i++){
   if(i>1){g.foes.length=0;g.startWave()}
   for(const group of g.waves[i-1].groups.slice(1))g.spawnGroup(group);
   assert.ok(g.foes.every(z=>z.y<=ENTRY&&z.x>0&&z.x<480));count+=g.foes.length;
   assert.ok(!g.engaged&&!g.target()&&!g.strongest()&&!g.guarded);
   for(const z of g.foes)g.damage(z,1e8,'hero');
   assert.ok(g.foes.every(z=>z.hp===z.max));g.events.length=0
 }
}
const blank=(units='ww')=>{
 const g=new Game(368,true);g.autoHorn=false;/* 单独验证原招式，自动鸣笛另见深渊校验 */g.foes.length=0;g.spawnGroup(units,true);g.up.post=0;g.left=100;g.nextGroup=60;
 for(const z of g.foes){z.x=z.base=240;z.speed=0;z.y=320;z.hp=z.max=1e6}
 return g
};
{
 const g=new Game(62,true);g.nextGroup=100;
 assert.ok(!g.horn()&&!g.command());assert.equal(g.horns,0);
 let last=0;
 while(!g.engaged){
   const pos=g.foes.map(z=>z.y);
   assert.ok(!g.shots);
   g.update(1/60);
   assert.ok(g.foes.every((z,i)=>z.y-pos[i]<3&&z.y>=pos[i]));
   assert.ok(++last<180)
 }
 assert.ok(last>30);assert.equal(g.foes.find(H.inRange).y,LINE);
 assert.equal(g.flights.length,1);assert.ok(!g.dealt.main);g.flightStep(.2);assert.ok(g.dealt.main>0);
 console.log('PASS',count,'units enter from top; first engagement in',last,'frames')
}
for(const k of ['meteor','frost','arc','horn','main','post','hero','bond','net','rift','splash','shard','fire']){
 const g=blank('www'),[a,b,c]=g.foes;
 a.y=LINE-.001;b.y=LINE;c.y=GATE;
 for(const t of g.foes)g.damage(t,100,k);
 assert.equal(a.hp,a.max);assert.equal(b.hp,b.max-100);assert.equal(c.hp,c.max-100);
 assert.equal(g.dealt[({fire:'meteor',shard:'frost',horn:'siren'})[k]||k],200)
}
{
 const g=blank('wwww'),[a,b,z,e]=g.foes;
 a.y=LINE-.01;b.x=340.01;e.x=340;
 g.blast(z,100,130,'meteor');
 assert.equal(z.hp,z.max-130);assert.equal(a.hp,a.max);assert.equal(b.hp,b.max);assert.equal(e.hp,e.max-130);
 g.zone('fire',z,100,2,27);g.fieldsStep(.46);
 assert.equal(b.hp,b.max);assert.equal(e.hp,e.max-157);
 const t=blank('w'),u=t.foes[0];t.mainShot(u);assert.equal(u.hp,u.max);
 u.y=LINE-1;t.flightStep(1);assert.equal(u.hp,u.max);assert.equal(t.flights.length,0)
}
for(let j=0;j<6;j++){
 const g=blank('kwt'),[a,b,c]=g.foes;
 a.y=LINE-.5;b.y=c.y=LINE+10;
 g.select(a.x,a.y-a.size*26);assert.notEqual(g.locked,a.id);
 g.leader=j;g.command();g.horn();g.skills.frost=4;g.frostCD=0;g.skills.arc=5;g.shots=1;
 g.mainShot(b);g.flightStep(.3);g.up.post=6;g.pulseCD=0;g.towerPulse(.3);
 g.links=new Set(Object.keys(V.fusions));for(const k of g.links)g.linkCD[k]=0;g.linkStep(.1);
 g.pact.team=V.P.pairs[j];V.P.step(g,5);
 assert.equal(a.hp,a.max);assert.ok(a.shell&&!a.stun&&!a.kick&&!a.cold&&!a.scorch&&!a.charge);
}
{
 const g=blank('kvtw'),[k,v,t,w]=g.foes;
 g.damage(k,100,'arc');assert.equal(k.max-k.hp,10);k.cold=1;g.damage(k,100,'arc');assert.equal(k.max-k.hp,65);
 g.damage(v,100,'frost');assert.equal(v.max-v.hp,48);v.scorch=.3;g.damage(v,100,'frost');assert.equal(v.max-v.hp,148);
 t.stun=w.stun=1;for(let j=0;j<31;j++)g.update(1/60);assert.ok(!t.stun&&w.stun>.4);
 const u=blank('u');u.foes[0].y=555;u.update(1/60);assert.equal(u.spit.length,1);
 for(let j=0;j<48;j++)u.update(1/60);
 assert.equal(u.hp,u.max);u.update(.06);assert.equal(u.hp,u.max-4);assert.equal(u.spit.length,0)
}
console.log('PASS range, radius, status immunity, flight, enemy lob and resistances');
{
 const d=save(5),start=JSON.stringify(d);
 for(const args of [[0,1],[0,2],[0,3],[5,0],[50,0],[-1,0],[0,-1]])assert.equal(V.sweep(d,...args,H.lootRolls(88)),null);
 assert.equal(JSON.stringify(d),start);
 for(const stars of [1,2]){d.stars[0]=stars;assert.equal(V.sweep(d,0,0,H.lootRolls(88)),null)}
}
{
 const d=save(50,true);d.ranks.fill(3);d.pity=5;
 let rounds=0;
 for(let i=0;i<50;i++)for(let tier=0;tier<3;tier++){
   const no=rounds++,seed=1237+no,a=clone(d),b=clone(d);
   a.vault.wins[i]=b.vault.wins[i]=[0,2,9][tier];
   const g=new Game(seed,false,i,a,{tier});
   Object.assign(g,{kills:0,hp:g.max,wave:15,wonWaves:15,foes:[],status:'won',boxes:[10,15]});
   const actual=V.settle(a,g),instant=V.sweep(b,i,tier,H.lootRolls(seed));
   assert.deepEqual(b,a);assert.deepEqual(instant.chest,actual.chest);
   assert.equal(instant.stars,3);assert.equal(instant.chest.times,[1,3,10][tier]);
   for(const key of ['parts','chips','training','loot','initial','firstTier'])assert.deepEqual(instant[key],actual[key]);
   assert.deepEqual(b,clone(b))
 }
 const left=clone(d),right=clone(d),g=sim(433,4,left,'arc rapid boost splash',true,{tier:1});
 assert.equal(g.status,'won');const a=V.settle(left,g),b=V.sweep(right,4,1,H.lootRolls(433));
 for(const key of ['vault','dust','quality','pact','parts','chips','watch','recent','pity','ranks','won','stars'])assert.deepEqual(left[key],right[key],key);
 assert.deepEqual(a.chest,b.chest);
 for(let i=0;i<130;i++)V.sweep(right,0,0,H.lootRolls(i));
 assert.equal(right.vault.bag.length,120);assert.ok(right.vault.pending.some(n=>n));clone(right);
 console.log('PASS 150 sweep/settle pairs, full 15-wave replay, bad gates, storage overflow')
}
const digest=x=>crypto.createHash('sha256').update(Buffer.from(x.buffer)).digest('hex');
for(const key of ['meteor','arc','ice','rift','horn','drone','main','tower','hammer','burst']){
 const samples=[0,1,2,3].map(n=>A.sample(key,n));
 assert.equal(new Set(samples.map(digest)).size,4);
 for(const s of samples)assert.ok(s.length>1000&&s.every(n=>Number.isFinite(n)&&Math.abs(n)<.98)&&s.some(v=>v>.02));
}
assert.equal(new Set(V.P.pairs.map(p=>digest(A.sample('pair'+p.key,3)))).size,15);
console.log('PASS four sound tiers and 15 team motifs');
