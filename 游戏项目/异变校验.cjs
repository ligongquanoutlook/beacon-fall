const assert=require('node:assert/strict'),crypto=require('node:crypto');
const V=require('./源码/campaign.js'),H=require('./源码/engine.js'),A=require('./源码/audio.js');
const prior=require('./历史版本/12.0_流派工坊/源码/campaign.js');
const {save}=require('./守望校验.cjs'),L=V.lootKit,M=L.M;
function squad(i,qs,awake=false,mixed=false){
 const d=save(20);d.team=[0];d.mod=0;d.up.post=0;
 for(const [slot,q] of qs.entries()){
   const o=L.gear(d.vault,q,mixed?slot:i,()=>.34,slot);if(awake&&q===4)o.rank=3;
   L.wear(d.vault,o.id)
 }
 return d
}
function field(d){
 const g=new H.Game(124,true,0,d);
 g.foes=[];g.spawnGroup('wwwwwwww');
 g.foes.forEach((z,j)=>Object.assign(z,{x:210+9*j,base:210+9*j,y:400+(j%2)*15,hp:1e6,max:1e6}));
 for(const k in g.skills)g.skills[k]=0;
 return g
}
function advance(g,dt=1/60){
 for(let i=0;i<Math.ceil(4.5/dt);i++){g.clock+=dt;M.step(g,dt)}
 assert.equal(g.morph.fields.length,0)
}
const samples=new Set();
for(const {k,i} of M.data){
 for(const [qs,t] of [[[],0],[[1,1,1],0],[[2,1],0],[[2,2],1],[[3],1],[[3,2],1],[[4,3],2],[[3,3],2],[[4,4,3],2],[[4,4,4],3]]){
   const m=M.read(squad(i,qs).vault)[i];assert.equal(m.tier,t);assert.equal(m.gold,false)
 }
 for(const tier of [1,2,3]){
   const d=squad(i,[[3],[3,3],[4,4,4]][tier-1]),g=field(d),s=g.morph.states[k],z=g.foes[0];
   assert.equal(s.tier,tier);
   M.cast(g,k,z,H.POWER[k][3]);assert.equal(s.casts,0);
   for(const f of g.foes.slice(-2))f.y=f===g.foes.at(-1)?H.GATE+1:H.LINE-1;
   g.skills[k]=3;
   if(k==='frost'){z.cold=2;z.hp=1;g.damage(z,88,'main')}
   else M.cast(g,k,z,H.POWER[k][3]);
   assert.equal(s.casts,1);assert.equal(g.morph.fields[0].count,1+tier+Number(k==='arc'||k==='frost'));
   const hp=g.foes.map(u=>u.hp);
   advance(g,tier===2?.17:1/60);
   assert.ok(s.damage>0&&s.hits>0,k);
   assert.equal(s.damage,g.foes.reduce((sum,u,j)=>sum+hp[j]-u.hp,0));
   assert.deepEqual(g.foes.slice(-2).map(f=>f.hp),[1e6,1e6]);
   if(k==='frost'){assert.equal(s.casts,1);assert.ok(g.foes.slice(1).some(u=>u.cold>0))}
   if(k==='siren')assert.equal(s.hits,6*(1+tier));
   if(k==='arc')assert.equal(s.hits,2+tier)
 }
 const d=squad(i,[4,4,4],true),json=JSON.stringify(d);
 assert.deepEqual(prior.parse(json),V.parse(json));
 const g=field(V.parse(json)),s=g.morph.states[k],z=g.foes[0];
 assert.ok(s.gold);assert.equal(g.skills[k],0);
 for(let j=1;j<=15;j++)g.land(z,j);
 assert.equal(s.echoes,0);g.land(z,16);assert.equal(s.echoes,1);assert.equal(g.morph.fields.length,1);
 assert.equal(g.morph.fields[0].count,M.pulses(k,3)+1);
 advance(g);assert.ok(s.hits&&s.damage>0);assert.equal(s.casts,0);
 for(const [t,gold] of [[1,false],[2,false],[3,false],[3,true]]){
   const fx=A.describe({type:'mutate',k,t,gold},g),pcm=A.sample(fx.name,fx.n);
   assert.ok(pcm.length&&pcm.every(Number.isFinite)&&pcm.some(v=>Math.abs(v)>.03));
   samples.add(crypto.createHash('sha256').update(pcm).digest('hex'))
 }
}
assert.equal(samples.size,24);
const mixed=field(squad(0,[4,4,4],true,true));
for(let j=0;j<16;j++)M.strike(mixed,mixed.foes[0],H.POWER);
assert.deepEqual(mixed.morph.all.map(s=>s.echoes),[1,1,1]);
M.clear(mixed);assert.equal(mixed.morph.fields.length,0);
console.log('PASS gear, impact, bounds, charge, stacking, V12 saves, 24 distinct sounds');
for(const {i,k,name} of M.data){
 const d=squad(i,[4,4,4],true);d.up.post=6;d.team=[4,1];
 const g=new H.Game(875,false,19,d),s=g.morph.states[k];
 for(let j=0;j<60*900;j++){
   if(g.status==='choosing')g.take([k,'arc','rapid','boost','meteor'].find(a=>g.choices.includes(a))||g.choices[0]);
   if(g.status!=='playing')break;
   if(!g.cd)g.horn();
   if(!g.heroCD&&(g.boss?.hp||g.foes.length>8))g.command();
   g.update(1/60)
 }
 console.log(name,g.status,g.wave,'casts',s.casts,'echoes',s.echoes,'hits',s.hits,'damage',s.damage);
 assert.equal(g.status,'won');assert.equal(g.wave,15);assert.equal(s.echoes,Math.floor(g.morph.strikes/16));
 assert.ok(s.casts>0&&s.echoes>0&&s.hits>0&&s.damage>0&&Number.isFinite(s.damage))
}
console.log('PASS six 15-wave battles at port 20')

// 已通关存档，保留原装备加成，逐局对照关闭异变、开启异变与开启觉醒的表现。
if(process.argv.includes('--tiers')){
 for(const area of [19,49]){
  for(const tier of [0,1,2]){
   const stats=[];
   for(let mode=0;mode<3;mode++){
    const row={area:area+1,tier:V.tiers[tier].name,mode:['原技能','异变','觉醒'][mode],wins:0,total:0,seconds:0,wear:0,walk:0,elite:0,boss:0};
    for(const {i,k} of M.data)for(const seed of [875,322,153,87]){
      const d=save(area+1),equip=squad(i,[4,4,4],true);d.vault=equip.vault;d.ranks[area]=3;
      const g=new H.Game(seed,false,area,d,{tier});
      if(mode===0)g.morph=M.create(V.fresh().vault,H.LINE,H.GATE);
      if(mode===1)g.morph.states[k].gold=false;
      const visible=new Map(),span={w:[],elite:[],b:[]};
      for(let j=0;j<60*900;j++){
        if(g.status==='choosing')g.take([k,'arc','rapid','boost','meteor'].find(a=>g.choices.includes(a))||g.choices[0]);
        if(g.status!=='playing')break;
        if(!g.cd)g.horn();
        if(!g.heroCD&&(g.boss?.hp||g.foes.length>8))g.command();
        for(const z of g.foes)if(H.inRange(z))visible.set(z,(visible.get(z)||0)+1/60);
        g.update(1/60)
      }
      assert.ok(['won','lost'].includes(g.status));row.total++;
      row.wins+=Number(g.status==='won');row.seconds+=g.clock;row.wear+=1-Math.max(0,g.hp)/g.max;
      for(const [z,time] of visible){
        if(z.kind==='b')span.b.push(time);
        else if(z.elite)span.elite.push(time);
        else if(z.kind==='w')span.w.push(time)
      }
      const mean=l=>l.reduce((a,b)=>a+b,0)/Math.max(1,l.length);
      row.walk+=mean(span.w);row.elite+=mean(span.elite);row.boss+=mean(span.b)
    }
    for(const a of ['seconds','wear','walk','elite','boss'])row[a]=+(row[a]/row.total).toFixed(2);
    stats.push(row)
   }
   console.log('DIFFICULTY',JSON.stringify(stats))
  }
 }
}
