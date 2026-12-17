'use strict';
const V=require('./源码/campaign.js'),H=require('./源码/engine.js'),{lootKit:L,X}=V;
const {sim,plans}=require('./模拟工具.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const fixed=()=>.5,roundtrip=d=>assert.deepEqual(V.parse(JSON.stringify(d)),d);
function hit(d,area=0){
  const g=new H.Game(42,false,area,d),z={y:350,id:990,kind:'w',hp:10000};
  g.damage(z,78,'meteor');
  assert.equal(10000-z.hp,Math.round(g.preview('meteor')));
  return 10000-z.hp
}
for(const path of ['04.2_火雨雷暴','05.0_五十关基线']){
  const prior=require('./历史版本/'+path+'/源码/campaign.js').fresh();
  prior.stars[0]=3;prior.won=1;prior.ranks[0]=1;prior.nights[0]=5;prior.parts=210;prior.chips=12;
  const d=V.parse(JSON.stringify(prior)),v=d.vault;
  assert.equal(d.parts,210);assert.equal(d.chips,12);
  assert.deepEqual(L.claimable(d),[1]);assert.equal(X.growth(d).free,2);assert.equal(v.wins[0],0);
  assert.equal(hit(d),89);
  const o=L.claim(d,1,0,fixed);
  assert.ok(o&&!L.claim(d,1,0)&&!L.claim(d,5,1));
  assert.equal(o.lines[0][1],10);assert.ok(L.wear(v,o.id));
  assert.equal(hit(d),98);assert.equal(new H.Game(42,false,0,d).skills.meteor,1);
  assert.ok(L.mount(v,0,0));assert.ok(!L.merge(v,0));assert.ok(L.mount(v,0,-1));
  assert.ok(L.merge(v,0));assert.ok(L.mount(v,0,1));assert.equal(L.sets(v).ranks.meteor,2);assert.equal(hit(d),111);
  d.dust=27;
  for(let n=1;n<=3;n++)assert.ok(L.polish(d,o.id));
  assert.equal(d.dust,0);assert.ok(!L.polish(d,o.id));assert.equal(hit(d),114);
  roundtrip(d);assert.ok(!L.dismantle(d,[o.id]));assert.ok(L.wear(v,o.id));assert.equal(v.gems[1],1);
  o.locked=true;assert.ok(!L.dismantle(d,[o.id]));o.locked=false;
  assert.ok(!L.dismantle(d,[o.id,o.id]));assert.equal(L.dismantle(d,[o.id]),34);
  assert.equal(hit(d),89);roundtrip(d)
}
const d=V.fresh(),v=d.vault,loot=[];
for(let n=1;n<=10;n++){
  const g=sim(875+n,0,d,plans[1]);assert.equal(g.status,'won');
  const res=V.settle(d,g);
  assert.equal(res.initial,n===1);assert.ok(!V.settle(d,g));
  assert.equal(X.growth(d).free,2);assert.equal(v.wins[0],n);
  assert.equal(res.chest.drop.slot,(n-1)%3);
  assert.ok(res.chest.q>=(n===10?4:n%3===0?3:n===1?2:0));
  assert.equal(v.gems.reduce((a,b)=>a+b,0),n);
  loot.push(res.chest.q);roundtrip(d)
}
const fail=new H.Game(42,false,0,d);
assert.equal(V.settle(d,fail),null);fail.status='lost';assert.equal(V.settle(d,fail).chest,null);
assert.equal(v.wins[0],10);
for(let n=10;n<=L.limit;n++)L.award(d,{area:0,tier:0,gearRandom:fixed});
assert.equal(v.bag.length,L.limit);assert.equal(v.gems[0]+v.gems[1],L.limit+1);
const pending=v.pending.findIndex(Boolean);assert.ok(pending>=0);roundtrip(d);
assert.ok(!L.pending(v,pending)&&!L.claim(d,1,0));assert.deepEqual(L.claimable(d),[1]);
assert.ok(v.bag[0].eclipse&&v.bag[0].locked);assert.ok(!L.dismantle(d,[v.bag[0].id]));
assert.ok(L.dismantle(d,[v.bag.find(o=>!o.locked).id]));const item=L.pending(v,pending,fixed);
assert.equal(item.q,pending%5);assert.equal(item.school,Math.floor(pending/5));assert.ok(!L.pending(v,pending));roundtrip(d);
for(const slot of [1,2]){
  assert.equal(L.nextSlot(v,0),slot);
  const r=L.award(d,{area:0,tier:0,gearRandom:fixed});
  const saved=v.pending.findIndex(Boolean);assert.equal(saved,30*slot+r.q);
  roundtrip(d);assert.ok(L.dismantle(d,[v.bag.at(-1).id]));
  const next=L.pending(v,saved,()=>0);
  assert.equal(next.slot,slot);assert.equal(next.q,r.q);assert.equal(next.school,0);
  roundtrip(d)
}
for(const change of [a=>a.worn[0]=999,a=>a.socket[0]=2,a=>a.bag[0].lines[0][1]=900,a=>a.wins[1]=2,a=>a.claimed=[1,1]]){
  const bad=structuredClone(d);change(bad.vault);assert.throws(()=>V.parse(JSON.stringify(bad)))
}
const end=V.fresh(),base=[];
for(let i=0;i<49;i++){
  let g;
  for(let t=0;t<8;t++){
    g=sim(875+i*729+t*127,i,end,plans[1]);
    if(g.status==='won')break
  }
  assert.ok(V.settle(end,g).initial);
  if(i<5)V.recruit(end,i+1);
  if(i===0)V.equip(end,1);
  if(i>=4)while(V.forge(end,1)){}
  for(const k of ['post','wall','strip','power','echo','focus'])V.improve(end,k);
  if(end.up.post>=5)V.setTower(end,2);
  while(X.strengthen(end)){}
  X.recommend(end);
  if(i===3||i===48){
    const basic=V.fresh();basic.stars=[...end.stars];
    base.push({area:i+2,attack:X.growth(basic).attack,meteor:hit(basic,i+1)})
  }
}
assert.deepEqual(base.map(r=>r.meteor),[123,624]);
const results=[];
for(const [i,k] of L.family.entries()){
  const copy=structuredClone(end),bag=copy.vault;
  for(const m of [1,5,10]){
    const o=L.claim(copy,m,i,fixed);assert.ok(L.wear(bag,o.id));
    const id=i*5+L.gift(m).lv;assert.ok(L.merge(bag,id));assert.ok(L.mount(bag,o.slot,id+1))
  }
  roundtrip(copy);
  const game=new H.Game(875,false,49,copy),out=game.outfit;
  assert.equal(game.skills[k],1);assert.deepEqual([out.open,out.special,out.mark],[k,k,k]);
  assert.equal(out.ranks[k],6);assert.ok(Math.abs(out.boss[k]-out.hit[k]-(.18+.12))<.00001);
  const hp=plans.map((plan,j)=>{
    const g=sim(510+j*475+49,49,copy,plan);
    if(g.status==='won')assert.ok(g.dealt[k]>0);
    return g.status==='won'?Math.round(100*g.hp/g.max):0
  });
  results.push({school:k,wins:hp.filter(n=>n>0).length,hp})
}
console.log(JSON.stringify({base,loot,results}));
fs.writeFileSync('./验证/词条伤害与六系终关.json',JSON.stringify({base,loot,results},null,2));
assert.ok(results.every(r=>r.wins>0));
