const V=require('./源码/campaign.js'),prior=require('./历史版本/06.0_星痕觉醒/源码/campaign.js'),{Game}=require('./源码/engine.js'),{W,lootKit:L}=V;
const assert=require('node:assert/strict'),fs=require('node:fs');
const clone=d=>V.parse(JSON.stringify(d));
function save(n=5,full=false){
 const d=V.fresh();d.stars.fill(3,0,n);d.won=n;d.ranks.fill(1,0,n);d.nights.fill(5,0,n);d.audio=false;
 d.staff=[0,1,2,3,4,5];d.team=[4,1];d.up.power=d.up.post=d.up.wall=d.up.strip=Math.min(6,2+Math.floor(n/4));d.mod=5;d.quality[5]=Math.min(4,Math.floor(n/6));d.drill=Math.floor(n/2);V.X.recommend(d);
 if(full)for(const [slot,k] of [1,0,3].entries())L.wear(d.vault,L.gear(d.vault,4,k,()=>.1,slot).id);
 return clone(d)
}
function simulate(d,event,area,seed,retire=0){
 const g=new Game(seed,true,area,d,{event}),seen=new Set(),phases=[],log=[];
 const queue=['arc','rapid','boost','splash','meteor','frost','drone'];
 for(let j=0;j<60*3600;j++){
  for(const e of g.events)if(e.type==='kingShift')phases.push(e.phase);
  g.events.length=0;
  if(g.status==='choosing'){
   const key=queue.find(k=>g.choices.includes(k))||g.choices[0];assert.ok(g.take(key));log.push(g.turn)
  }
  if(g.status!=='playing')break;
  if(retire&&g.passed>=retire){g.status='retired';break}
  seen.add(g.turn);
  if(!g.heroCD&&(g.boss?.hp||g.foes.length>8))g.command();
  if(!g.cd&&(g.boss?.hp&&g.bossCD<=4||g.foes.some(z=>z.y>=620)))g.horn();
  g.update(1/60)
 }
 assert.ok(['lost','retired','won'].includes(g.status),g.status+' '+g.turn);
 if(g.status==='won'){assert.equal(event,'king');assert.equal(g.turn,15);assert.equal(log.length,14);assert.deepEqual(phases,[2,3])}
 if(event==='depth'&&g.turn>=16){assert.ok(seen.has(16));assert.ok(log.slice(14).every(x=>!(x%5)))}
 return g
}
if(require.main===module){
 const old=prior.fresh(),up=clone(old);assert.deepEqual(up.watch,W.fresh());
 for(const bad of [null,{}, {...up.watch,peak:-1},{...up.watch,peak:5},{...up.watch,kings:[1,...Array(9).fill(0)]},{...up.watch,service:[0,0,1,0,0,0]}])assert.throws(()=>clone({...up,watch:bad}));
 for(const event of ['king','depth']){
   assert.throws(()=>new Game(1,true,4,up,{event}));assert.throws(()=>new Game(1,true,0,save(5),{event}));
 }
 for(const [i,n] of W.stars.entries()){
   const fresh=V.fresh();fresh.stars.fill(1,0,n);assert.equal(W.rank(fresh,0),i);
   fresh.stars.fill(0);fresh.watch.service[0]=W.wins[i];assert.equal(W.rank(fresh,0),i)
 }
 for(let i=0;i<6;i++){
   const d=save(30);d.team=[i,(i+1)%6];
   for(let slot=0;slot<3;slot++)L.wear(d.vault,L.gear(d.vault,4,i,()=>.2,slot).id);
   const g=new Game(833,true,29,clone(d));assert.deepEqual(g.watch.legend,[i]);
   g.foes.forEach(z=>{z.y=320;z.hp=z.max=1e7});
   g.hp-=100;g.pulseCD=0;g.towerPulse(1);
   assert.deepEqual(g.events.filter(e=>e.type==='resonate').map(e=>e.id),d.team);
   for(let j=0;j<8;j++)g.mainShot(g.foes[0]);g.flightStep(.22);
   assert.deepEqual(g.events.filter(e=>e.type==='legend').map(e=>e.id),[i]);
   assert.ok(g.events.some(e=>e.type==='signature'&&e.id===i));
   assert.ok(g.command());if(i===0)assert.equal(g.foes[0].stun,3);
   if(i===1)assert.ok(g.shield>=85);
   if(i===2||i===5)assert.equal(g.orderTicks,8);
   if(i===3)assert.equal(g.marked,12);if(i===4)assert.equal(g.orderTicks,4)
 }
 const results=[];
 for(let c=0;c<10;c++){
   const area=4+c*5,record=[];
   for(const gear of [false,true]){
     const d=save(area+1,gear),org=clone(d),wins=[];
     for(let k=0;k<3;k++){
       const g=simulate(d,'king',area,900+c*3+k),s=V.settle(d,g);assert.ok(s);
       assert.equal(V.settle(d,g),null);assert.deepEqual(clone(d),d);
       if(g.status==='won'){
         assert.equal(s.prize.q,[4,3,4][wins.length]);wins.push(Math.round(g.hp/g.max*100))
       }
       for(const key of ['won','ranks','stars','hunts','nights'])assert.deepEqual(d[key],org[key]);
       assert.deepEqual(d.vault.wins,org.vault.wins)
     }
     record.push(wins)
   }
   results.push(record);console.log('world',c+1,JSON.stringify(record))
 }
 const d=save(35,true),progress=clone(d);
 const retreat=simulate(d,'depth',4,650,21);
 assert.equal(retreat.passed,21);assert.equal(retreat.turn,21);const pay=V.settle(d,retreat);
 assert.equal(pay.gems,4);assert.equal(pay.dust,12);assert.equal(d.watch.peak,21);assert.equal(V.settle(d,retreat),null);
 const edge=simulate(d,'depth',34,345);
 assert.equal(edge.status,'lost');const pay2=V.settle(d,edge);
 assert.equal(pay2.gems,Math.floor(edge.passed/5));assert.equal(d.watch.peak,Math.max(21,edge.passed));
 assert.deepEqual(d.stars,progress.stars);assert.deepEqual(d.vault.wins,progress.vault.wins);assert.deepEqual(d,clone(d));
 const full=save(10,true);while(full.vault.bag.length<L.limit)L.gear(full.vault,0,1,()=>.3,0);
 const at=simulate(full,'king',4,430);assert.equal(at.status,'won');const reward=V.settle(full,at);
 assert.equal(reward.prize.drop,null);assert.equal(full.vault.pending[4],1);assert.deepEqual(full,clone(full));
 fs.writeFileSync('验证/守望挑战.json',JSON.stringify({results,exit:retreat.passed,defeat:edge.passed,boxes:pay2.gems},null,2));
 console.log('PASS 6 heroes, 6 legendary effects, 10 world bosses, depth',edge.passed,'exit, capacity, save checks')
}
module.exports={save,simulate};
