const H=require('./源码/engine.js'),{Game,SKILLS}=H,V=require('./源码/campaign.js'),assert=require('node:assert/strict');
function build(area){
 const d=V.fresh();for(let i=0;i<area;i++){
  d.stars[i]=2;d.won++;d.parts+=V.first(i).parts;d.chips+=V.first(i).chips+2;
  V.recruit(d,i+1);if(i===0)V.equip(d,1);
  V.improve(d,['post','strip','wall','post'][i]);
  V.improve(d,'power');
  if(i===1)V.deploy(d,2,0);
 }
 return d
}
const {plans,sim}=require('./模拟工具.cjs');
function isolated(types){
 const g=new Game(7,true);g.autoHorn=false;/* 单独验证原招式，自动鸣笛另见深渊校验 */g.foes=[];g.left=80;g.spawnGroup(types);
 for(const z of g.foes){z.x=z.base=222;z.y=305;z.since=1}
 return g
}
const d=V.fresh();
assert.equal(V.recruit(d,1),false);assert.equal(V.improve(d,'post'),false);assert.equal(V.equip(d,4),false);
for(let i=0;i<5;i++){
 const a=sim(875,i,build(i),'arc rapid boost splash');
 assert.equal(a.status,'won');assert.ok(a.evos.has('storm'));
 const r=V.settle(d,a);assert.ok(r.initial);const copy=JSON.stringify(d);
 assert.equal(V.settle(d,a),null);assert.equal(copy,JSON.stringify(d));
 const b=sim(875,i,build(i),'arc rapid boost splash');
 const r2=V.settle(d,b);assert.ok(!r2.initial&&r2.gain===0&&r2.chips===4);
 assert.ok(V.recruit(d,i+1));assert.ok(!V.recruit(d,i+1));assert.ok(V.equip(d,i+1));
 assert.deepEqual(V.parse(JSON.stringify(d)),d)
}
assert.ok(!V.deploy(d,4));assert.ok(V.deploy(d,4,1));assert.deepEqual(d.team,[0,4]);
assert.equal(new Game(3,true,4,d).skills.arc,d.quality[5]>=3?2:1);
const q=V.fresh();q.chips=q.parts=5000;
for(const k of Object.keys(V.lab)){for(let i=0;i<6;i++)assert.ok(V.improve(q,k));assert.equal(q.up[k],6)}
const full=new Game(2,true,0,q);assert.equal(full.max,340);assert.equal(full.reload,13.5);
const highTier=structuredClone(q);highTier.parts=highTier.chips=100000;
for(const k of Object.keys(V.lab)){for(let i=6;i<20;i++)assert.ok(V.improve(highTier,k));assert.equal(highTier.up[k],20);assert.ok(!V.improve(highTier,k))}
for(const [id,e] of Object.entries(V.evolutions)){
 const g=isolated('t');g.night=!!e.base;
 for(let [k,n] of Object.entries(e.needs))for(let l=0;l<n;l++){
  g.status='choosing';g.choices=[k];assert.ok(g.take(k))
 }
 assert.ok(g.evos.has(id));assert.equal(g.events.filter(e=>e.type==='evolve').length,e.base?2:1);
 if(id==='tide'){g.horn();assert.equal(g.shield,45)}
 if(id==='storm'){g.foes[0].hp=g.foes[0].max=5000;for(let j=0;j<9;j++)g.mainShot(g.foes[0]);g.flightStep(.22);assert.ok(g.events.some(z=>z.type==='storm'))}
 if(id==='shard'){g.foes[0].cold=1;g.damage(g.foes[0],500,'main');assert.ok(g.events.some(z=>z.type==='shard'))}
 if(id==='wing'){g.droneCD[2]=0;g.update(1/60);assert.ok(g.events.some(z=>z.type==='drone'))}
}
let g=isolated('vt');const h=g.foes[1].hp;g.damage(g.foes[0],900,'main');assert.equal(g.foes[1].hp,h-54);
g=isolated('v');g.foes[0].y=665;g.foes[0].attack=.01;g.update(1/60);assert.equal(g.hp,g.max-24);
g=isolated('s');g.damage(g.foes[0],900,'main');assert.equal(g.foes.filter(a=>a.kind==='n').length,2);
g=isolated('c');g.update(1/60);assert.ok(!g.target());g.select(221,280);assert.ok(g.target());g.select(0,500);g.horn();assert.ok(g.foes[0].reveal>0);assert.ok(!g.horn());
g=isolated('mt');g.foes[0].cast=0;g.foes[1].hp=1;g.update(1/60);assert.ok(g.foes[1].hp>1);
g=isolated('u');for(let i=0;i<3;i++){g.foes[0].cast=0;g.update(1/60)}assert.equal(g.foes.filter(a=>a.kind==='n').length,4);
g=isolated('b');g.area=2;g.bossCD=3;g.horn();assert.equal(g.bossCD,9);assert.ok(g.events.some(e=>e.type==='interrupt'));
g=isolated('b');g.area=4;g.bossCD=.001;g.update(1/60);assert.equal(g.hp,g.max-60);
g=isolated('t');g.team.add(5);g.horn();for(let n=0;n<124;n++)g.update(1/60);assert.equal(g.events.filter(e=>e.type==='horn').length,2);
g=isolated('t');g.failsafe=true;g.impact(222,200);assert.equal(g.hp,70);assert.ok(!g.failsafe);
function spec(id,target='b'){
 const g=isolated(target);g.left=0;
 g.foes.forEach(z=>z.hp=z.max=999999);
 g.night=true;
 for(const [key,rank] of Object.entries(V.evolutions[id].needs)){
   for(let j=0;j<rank;j++){
     g.status='choosing';g.choices=[key];assert.equal(g.take(key),true)
   }
 }
 assert.ok(g.evos.has(id));assert.equal(g.events.filter(e=>e.type==='evolve'&&e.id===id).length,1);
 return g
}
{
 const a=spec('tempest');for(let j=0;j<6;j++)a.mainShot(a.foes[0]);a.flightStep(.22);assert.equal(a.events.filter(e=>e.type==='storm').length,2);
 const f=spec('glacier');f.frostCD=0;f.update(1/60);assert.ok(f.events.some(e=>e.type==='shard'));assert.equal(f.foes[0].stun,1.35);
 const shard=spec('glacier');shard.paths[2]=1;shard.frostCD=0;shard.update(1/60);assert.equal(shard.foes[0].stun,.9);
 const wing=spec('fleet');wing.droneCD.fill(0);wing.update(1/60);assert.equal(wing.events.filter(e=>e.type==='beam'&&e.side!==0).length,4);
 const horn=spec('aurora');horn.horn();for(let j=0;j<60;j++)horn.update(1/60);
 assert.equal(horn.shield,80+10); // 极光进化与回港灯塔叠加
 const echo=spec('aurora');echo.currents[2]=1;echo.horn();assert.equal(echo.shield,80);assert.equal(horn.events.filter(e=>e.type==='horn').length,2);
 const sun=spec('nova');sun.timers.meteor=0;sun.update(1/60);
 assert.equal(sun.rain.targets.length,2);
 for(let j=0;j<28;j++)sun.update(1/60);
 assert.equal(sun.fields.length,0);assert.equal(sun.events.filter(e=>e.type==='meteor').length,0);
 sun.update(1/60);assert.equal(sun.rain,null);
 assert.equal(sun.fields.length,2);assert.equal(sun.events.filter(e=>e.type==='meteor').length,2);
 for(let j=0;j<45;j++)sun.update(1/60);// 两片火海各跳一次，目标身上的余火单独结算一次。
 assert.equal(sun.events.filter(e=>e.source==='fire').length,3);
 const r=spec('singularity');r.timers.rift=0;for(let j=0;j<156;j++)r.update(1/60);
 assert.ok(r.events.some(e=>e.type==='collapse'));assert.ok(r.events.some(e=>e.source==='rift'));
 const both=isolated('t');both.skills.drone=both.skills.meteor=2;both.status='choosing';both.choices=['boost'];both.take('boost');
 assert.deepEqual([...both.evos],['wing','flame']);
 const k=isolated('k'),tank=k.foes[0];k.damage(tank,100,'storm');assert.equal(tank.hp,tank.max-10);
 assert.ok(k.horn());assert.equal(tank.shell,false);k.damage(tank,100,'storm');assert.equal(tank.hp,tank.max-128);
 const fresh=V.fresh();assert.equal(V.setTower(fresh,1),false);assert.ok(!V.setTower(fresh,'0'));
 for(const t of [0,1,2]){
   assert.ok(V.setTower(q,t));const p=isolated('b');p.up=q.up;p.tower=t;p.pulseCD=0;p.update(1/60);
   assert.equal(p.dealt.post,[130,108,648][t]);assert.equal(p.foes[0].cold>0,t===1);assert.equal(p.pulseCD,3.5);
 }
 assert.deepEqual(V.parse(JSON.stringify(q)),q);
 const two={...V.fresh(),version:2,stars:Array(5).fill(0),records:Array(5).fill(0)};delete two.nights;delete two.tower;
 assert.deepEqual(V.parse(JSON.stringify(two)),V.fresh());
 assert.throws(()=>V.parse(JSON.stringify({...q,up:{...q.up,post:21}})));
 assert.throws(()=>V.parse(JSON.stringify({...V.fresh(),tower:2})));

}

for(const [id,f] of Object.entries(V.fusions)){
  const g=isolated('bk');g.foes.forEach(z=>z.hp=z.max=99999);
  for(const k of [...f.pair,...f.pair]){
    g.status='choosing';g.choices=[k];assert.ok(g.take(k))
  }
  assert.ok(g.links.has(id));assert.equal(g.events.filter(e=>e.type==='fusion'&&e.id===id).length,1);
  g.cd=10;g.linkStep(.3);assert.ok(g.dealt[id]>0);assert.equal(g.linkCD[id],f.cd);
  const dmg=g.dealt[id];g.linkStep(.1);assert.equal(g.dealt[id],dmg);
  if(id==='net')assert.ok(!g.foes[1].shell);
  if(id==='abyss')assert.equal(g.cd,7);
  if(id==='hail')assert.ok(g.foes[1].cold>0);
  if(id==='solar')assert.ok(g.fields.some(f=>f.kind==='fire'));
}
for(let id=0;id<6;id++){
 const s=isolated('bk');s.leader=id;s.hp=50;s.cd=10;s.bossCD=3;
 assert.ok(s.command());assert.equal(s.heroCD,V.commands[id].cd);assert.ok(!s.command());assert.equal(s.orders,1);
 if(id===0)assert.ok(s.cd===0&&s.boss.stun===2);
 if(id===1)assert.ok(s.hp===105&&s.shield===55&&s.pulseCD===0);
 if(id===2){for(let i=0;i<6;i++)s.orderStep(1);assert.equal(s.hp,122)}
 if(id===3)assert.ok(!s.foes[1].shell&&s.marked===8);
 if(id===4){
   // 完整晶甲抵消 90%，35 点雷伤剩 3.5，按原规则取整。
   assert.deepEqual(s.events.filter(e=>e.type==='hit'&&e.source==='hero').map(e=>e.dmg),[35,4]);
   assert.equal(s.dealt.hero,39);
   s.foes[1].shell=false;s.orderStep(1);assert.equal(s.dealt.hero-39,70)
 }
 if(id===5)assert.ok(s.dealt.hero===120&&s.bossCD===9);
}
{
 const gear=V.fresh();
 assert.ok(!V.forge(gear,1));assert.ok(!V.forge(gear,0));gear.dust=66;
 for(let i=0;i<4;i++)assert.ok(V.forge(gear,0));
 assert.equal(gear.dust,0);assert.ok(!V.forge(gear,0));assert.equal(V.maxHp(gear),178);
 assert.ok(!V.lead(gear,3));assert.throws(()=>new Game(1,false,0,gear,{hunt:true}));
 for(const change of [{pity:6},{dust:-1},{quality:[0,1,0,0,0,0]},{hunts:[1,0,0,0,0]}])assert.throws(()=>V.parse(JSON.stringify({...gear,...change})));
 const main=sim(875,0,gear,plans[1]);const prev=JSON.stringify(gear);
 main.wonWaves=10;assert.equal(V.settle(gear,main),null);assert.equal(JSON.stringify(gear),prev);
 main.wonWaves=15;gear.pity=5;main.dropRandom=()=>.95;const r=V.settle(gear,main);
 assert.equal(r.loot[0].q,3);assert.equal(r.loot[1].q,2);assert.equal(gear.pity,1);assert.equal(gear.quality[0],4);
 assert.equal(gear.dust,11);assert.ok(V.allowed(gear,0,true,0));assert.ok(!V.allowed(gear,0,true,1));
 const h=sim(875,0,gear,plans[1],true,{hunt:true});assert.equal(h.status,'won');
 assert.ok(V.settle(gear,h).firstTier);assert.equal(gear.hunts[0],1);assert.equal(gear.won,1);
 const guard=isolated('b');guard.tier=1;guard.hunt=true;guard.escort();assert.ok(!guard.guarded);guard.foes[1].y=305;const boss=guard.boss;
 guard.damage(boss,100,'main');assert.equal(boss.max-boss.hp,10);
 guard.damage(guard.foes[1],99999,'main');assert.ok(!guard.guarded);
 guard.damage(boss,100,'main');assert.equal(boss.max-boss.hp,110);
}

const density=[];
for(let i=0;i<V.route.length;i++){
 const account=V.fresh();account.stars.fill(3);account.ranks.fill(3);account.hunts.fill(3);
 for(const hunt of [false,true])for(const tier of [0,1,2]){
   const game=new Game(1,false,i,account,{tier,hunt});
   const waves=game.waves.map((wave,k)=>{
     const old=V.route[i].waves[k],groups=old.groups.slice();
     if(hunt&&k===4)groups[0]=groups[0][0]+'b'+groups[0].slice(2);
     if(k>=10&&tier>=1&&k%2===0)groups[1]='k'+groups[1].slice(1);
     if(k>=10&&tier===2)groups.splice(2,0,'wkrwrw');
     const before=groups.join(''),after=wave.groups.join('');
     assert.equal(after.replaceAll('w',''),before.replaceAll('w',''));
     assert.ok(Math.abs((wave.groups.length-1)*wave.gap-(groups.length-1)*old.gap)<1e-7);
     assert.ok(after.length>before.length&&wave.groups.every(g=>g.length<=8));
     return [before.length,after.length]
   });
   density.push({area:V.route[i].name,hunt,tier,waves})
 }
}
console.log('PASS',density.length*15,'wave compositions');
const metrics=[],drops=[0,0,0,0,0];let attempts=0;
for(let area=0;area<5;area++){
 const row=[];
 for(const [hunt,tier] of [[false,0],[true,0],[true,1],[true,2]]){
   for(const plan of plans){
    const n=hunt?12:25;
    let wins=0,fc=0,duration=0,hp=0;
    for(let j=0;j<n;j++){
      const d=build(area);
      if(hunt){
        d.stars[area]=3;d.won++;d.hunts[area]=tier;d.nights[area]=5;d.ranks[area]=1;
        if(tier){for(const k of Object.keys(d.up))d.up[k]=tier===1?4:6;
          d.tower=tier===1?1:2;d.quality[0]=tier===1?2:4;d.mod=0}
      }
      const game=sim(2971+713*j,area,d,plan,true,{hunt,tier});attempts++;
      assert.ok(game.waves.length===15&&game.waves.every(w=>w.groups.every(group=>group.length<=8)));
      const before=d.won,stars=d.stars.slice(),award=V.settle(d,game);assert.ok(award);
      if(game.status==='won'){
        wins++;duration+=game.clock;hp+=game.hp/game.max;
        assert.ok(award.loot.at(-1).q>=2);
        assert.equal(d.won,before+(hunt?0:1))
      }else assert.equal(d.won,before);
      if(hunt)assert.deepEqual(d.stars,stars);
      if(game.links.size)fc++;
      for(const a of award.loot)drops[a.q]++;
      assert.deepEqual(V.parse(JSON.stringify(d)),d);assert.equal(V.settle(d,game),null);
    }
    const result={area:V.route[area].name,hunt,tier,plan,n,wins,fusions:fc,winSeconds:wins?Math.round(duration/wins):null,winHp:wins?Math.round(100*hp/wins):null};
    metrics.push(result);if(plan==='random')row.push([wins,n].join('/'))
   }
 }
 console.log(V.route[area].name,'first-offered wins by campaign / 3 hunt tiers',row.join(' '))
}
const fs=require('node:fs'),path=require('node:path');
fs.writeFileSync(path.join(__dirname,'验证','远征模拟.json'),JSON.stringify({attempts,drops,metrics,density},null,2),'utf8');
console.log('PASS',attempts,'simulations; award counts',drops,'and all unit tests')
