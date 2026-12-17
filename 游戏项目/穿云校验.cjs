// node 穿云校验.cjs。对比同一批静止目标，另测实战步进和分支，所有进度在内存中。
const assert=require('node:assert/strict'),V=require('./源码/campaign'),H=require('./源码/engine'),A=require('./源码/audio');
const old=require('./历史版本/19.0_破浪回声/源码/engine'),Wing=require('./源码/airWing');
function room(points,api=H,fx=true){
 const d=V.fresh();d.team=[];const g=new api.Game(513,fx,0,d,{preview:true});
 g.foes=[];g.events=[];g.nextGroup=99;g.left=99;g.skills.drone=6;
 for(let i=0;i<points.length;i+=8)g.spawnGroup('w'.repeat(Math.min(8,points.length-i)));
 g.foes.forEach((z,i)=>{z.x=z.base=points[i][0];z.y=points[i][1];z.since=1;z.hp=z.max=points[i][2]||5000;z.speed=0});
 return g
}
const points=[[240,604],[240,345],[240,181],[66,427],[240,H.LINE-.1],[124,405,7],[240,H.GATE+1]];
for(const fps of [60,30,15,8]){
 const g=room(points),[front,mid,far,edge,safe,weak,behind]=g.foes;
 H.D.trigger(g,'drone',mid);
 const f=g.surge.fields[0];assert.equal(f.air.length,7);
 for(const a of f.air){
   let y=Infinity;
   for(let t=0;t<1.91;t+=1/60){const p=Wing.pose(a,t);assert.ok(p.y<y);y=p.y}
 }
 const when=new Map();let from=0;
 for(let i=0;i<fps*2;i++){
   H.D.step(g,1/fps);
   for(const e of g.events.slice(from))if(e.type==='hit'&&e.air){
    assert.ok(e.air.actual>0);if(!when.has(e.z.id))when.set(e.z.id,f.age)
   }
   from=g.events.length
 }
 assert.ok(when.get(front.id)<when.get(mid.id)&&when.get(mid.id)<when.get(far.id));
 assert.deepEqual(g.foes.map(z=>z.max-z.hp),[106,106,106,42,0,7,0]);
 assert.deepEqual(g.airLog,{hits:8,damage:367,kills:1});
 assert.equal(g.dealt.drone,g.airLog.damage);
 const evt=g.events.find(e=>e.type==='hit'&&e.air);
 assert.equal(A.describe(evt,g).name,'strafe');assert.ok(A.sample('strafe',3).some(x=>Math.abs(x)>.01));
 assert.ok(g.events.every(e=>e.z!==safe&&e.z!==behind));assert.equal(weak.hp,0);
 assert.equal(g.surge.fields.length,0);
 console.log('PASS',fps,'Hz',g.airLog)
}
for(const mix of [true,false]){
 const g=room([[240,400],[30,400],[453,400],[240,H.LINE-.1]]);
 H.D.trigger(g,'drone',g.foes[0],mix);
 for(let i=0;i<120;i++)H.D.step(g,1/60);
 assert.deepEqual(g.foes.map(z=>z.max-z.hp),mix?[114,0,0,0]:[106,42,42,0]);
 assert.equal(g.dealt[mix?'mix':'drone'],g.airLog.damage)
}
for(const n of [3,4,5,6]){
 const g=room([[60,405],[180,366],[240,472],[285,340],[351,293],[420,510],[396,H.LINE-1]]);
 g.skills.drone=n;
 if(n===6)H.D.trigger(g,'drone',g.foes[0]);
 H.R.cast(g,'drone',g.foes[0],40);
 for(let i=0;i<120;i++){H.D.step(g,1/60);H.R.step(g,1/60)}
 assert.equal(g.foes.at(-1).hp,5000);
 if(n<6)assert.equal(g.airLog.hits,n<5?3:5);
 assert.equal(g.airLog.damage,g.dealt.drone);
 console.log('PASS lvl',n,g.airLog)
}
const grid=[610,505,386,266,162].flatMap(y=>[69,124,177,240,294,356,411].map(x=>[x,y,60]));
for(const api of [old,H]){
 const g=room(grid,api);api.D.trigger(g,'drone',g.foes[17]);
 for(let i=0;i<120;i++)api.D.step(g,1/60);
 if(api===H)assert.ok(g.kills<grid.length&&g.kills>7);
 console.log('35 targets / one level 6 ultimate',api===old?'V19.0':'V19.1',g.kills,g.dealt.drone)
}
for(const mode of [0,1]){
 const run=(api,fx)=>{
  const g=room(grid.map(([x,y])=>[x,y,1000]),api,fx);g.currents[0]=mode;g.wave=13;g.left=0;
  for(let i=0;i<240;i++){g.update(1/60);g.events.length=0}
  return {kills:g.kills,damage:g.dealt.drone,hp:g.foes.map(z=>z.hp)}
 };
 const a=run(old,true),b=run(H,true);assert.deepEqual(run(H,false),b);
 console.log('4s spread 35 high-HP targets',mode,'drone incl support',a.damage,'->',b.damage,'visual parity OK')
}
console.log('PASS bounds, health, no double count by row, audio, crossfire and moving formation')
