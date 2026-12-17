'use strict';
const assert=require('node:assert/strict'),V=require('./源码/campaign.js'),H=require('./源码/engine.js'),{save}=require('./守望校验.cjs');
const L=V.lootKit,J=L.J,copy=d=>V.parse(JSON.stringify(d)),same=assert.deepEqual,ok=assert.ok,eq=assert.equal;
const rng=H.makeRandom(406);
const old=require('./历史版本/11.0_破阵之夜/源码/campaign.js');
same(copy(old.fresh()),old.fresh());
{
 const d=save(5,true),v=d.vault,o=v.bag[0],before=structuredClone(o);
 ok(J.toggle(v,o,0));ok(J.toggle(v,o,2));eq(J.toggle(v,o,1),false);
 eq(J.fee(v,o,'volt'),0);ok(L.reroll(d,o,'volt',rng));eq(d.dust,0);
 const t=v.refit;same(t.lines[0],o.lines[0]);same(t.lines[2],o.lines[2]);eq(t.lines[1][0],'volt');
 eq(L.reroll(d,o,'chill',rng),false);eq(J.toggle(v,o,0),false);
 same(copy(d),d);ok(L.wear(v,o.id));eq(L.dismantle(d,[o.id]),false);
 const bad=structuredClone(d);bad.vault.refit.lines[0][1]++;assert.throws(()=>copy(bad));
 ok(J.finish(v,o.id,false));same(o.lines,before.lines);
 eq(J.fee(v,o,'volt'),18);d.dust=17;eq(L.reroll(d,o,'volt',rng),false);eq(d.dust,17);
 d.dust=18;ok(L.reroll(d,o,'volt',rng));eq(d.dust,0);same(copy(d),d);
 ok(J.finish(v,o.id,true));eq(o.lines[1][0],'volt');eq(o.q,before.q);eq(o.rank,before.rank);
 eq(J.finish(v,o.id,true),false);same(copy(d),d);
}
let trials=0;
for(let q=0;q<=4;q++)for(let family=0;family<6;family++){
 const d=V.fresh(),v=d.vault,o=L.gear(v,q,family,rng,1);
 d.dust=50000;
 for(let mask=0;mask<(1<<o.lines.length)-1;mask++){
   if(mask)o.pins=mask;else delete o.pins;
   for(const key of ['',...J.options])for(let n=0;n<4;n++){
     const start=d.dust,fee=J.fee(v,o,key),allow=!key||J.canAim(o,key);
     eq(L.reroll(d,o,key,rng),allow);
     if(!allow){eq(d.dust,start);continue}
     trials++;eq(d.dust,start-fee);
     const next=v.refit.lines;eq(next[0][0],L.family[family]);eq(new Set(next.map(r=>r[0])).size,o.lines.length);
     if(key)eq(next[o.lines.findIndex((a,i)=>i&&!J.pin(o,i))][0],key);
     o.lines.forEach((a,i)=>eq(JSON.stringify(a)===JSON.stringify(next[i]),J.pin(o,i)));
     same(copy(d),d);ok(J.finish(v,o.id,n!==0));same(copy(d),d)
   }
 }
}
console.log('PASS V11, pending, pin, 5 grades, 6 schools, targeted and random:',trials);
{
 const d=save(10,true),v=d.vault,id=v.worn[0];
 d.paths=[1,1,1];d.tower=1;d.attune.runes=[1,1,1,1,1,1];d.attune.relic=2;d.pact.trinkets[4]=1;
 ok(J.wear(d,0));v.gems[0]=3;ok(L.mount(v,0,0));ok(L.mount(v,1,0));
 const a=J.snapshot(d,'流派 1');ok(J.record(d,0,a.name));ok(J.record(d,3,'共用'));
 eq(J.reserved(v,0),2);eq(J.record(d,4,'越界'),false);eq(J.record(d,1,'<bad>'),false);
 ok(L.wear(v,id));ok(L.mount(v,1,-1));v.gems[5]=1;ok(L.mount(v,2,5));
 eq(v.gems[0],3);eq(L.merge(v,0),false);v.gems[0]+=2;ok(L.merge(v,0));eq(v.gems[0],2);
 const scrap=L.gear(v,0,1,rng,0);eq(L.dismantle(d,[id,scrap.id]),false);ok(L.locate(v,scrap.id));
 ok(L.wear(v,scrap.id));d.team=[0];d.tower=d.mod=0;d.pact.trinkets[4]=0;d.paths.fill(0);
 d.attune.runes.fill(0);d.attune.relic=-1;ok(J.wear(d,1));
 const b=J.snapshot(d,'流派 2');ok(J.record(d,1,b.name));const gems=v.gems.slice();
 same(copy(d),d);
 for(let i=0;i<20;i++){
  ok(J.apply(d,0));same(J.snapshot(d,a.name),a);eq(v.gems[0],0);eq(v.gems[5],1);
  ok(J.apply(d,1));same(J.snapshot(d,b.name),b);same(v.gems,gems)
 }
 same(copy(d),d);ok(J.active(d,v.plans[1]));ok(J.used(v,id));
 for(const change of [p=>p.worn[0]=999,p=>p.team=[1,1],p=>p.seal=9,p=>p.socket[0]=29,p=>p.paths[0]=8,p=>p.name='<b>']){
   const bad=structuredClone(d);change(bad.vault.plans[0]);const start=JSON.stringify(bad);
   assert.throws(()=>copy(bad));eq(J.apply(bad,0),false);eq(JSON.stringify(bad),start)
 }
 ok(J.erase(v,0));ok(J.used(v,id));ok(J.erase(v,3));ok(L.dismantle(d,[id]));same(copy(d),d)
}
console.log('PASS shared gear and gems, merge, atomic plan switch, invalid data, deletion');
{
 const d=save(50),v=d.vault;
 while(v.bag.length<L.limit)L.gear(v,0,0,rng,0);
 for(const [i,a] of J.perks.entries()){
   const site=a.area;eq(site,5*i+4);
   eq(J.seal(d,i).rank,1);
   for(let n=1;n<=10;n++){
     const r=V.sweep(d,site,0,H.lootRolls(site+n));eq(r.chest.sigil,i);eq(r.chest.drop,null);
     eq(J.seal(d,i).rank,n>=10?3:n>=4?2:1);eq(J.seal(d,i).n,n)
   }
   const king=new H.Game(25,false,site,d,{event:'king'});
   Object.assign(king,{status:'won',wave:15,wonWaves:15,kingPhase:3,foes:[]});
   ok(V.settle(d,king).prize);eq(J.seal(d,i).n,12);eq(V.settle(d,king),null);
   ok(J.wear(d,i));eq(J.seal(copy(d)).power,a.steps[2])
 }
 eq(v.pending.reduce((a,b)=>a+b,0),110);eq(v.bag.length,120);
 const empty=V.fresh();eq(J.wear(empty,0),false);empty.vault.seal=0;assert.throws(()=>copy(empty))
}
console.log('PASS 10 chapter ends, old stars, 100 sweeps + 10 kings, full bag, duplicate settlement');
function arena(seal=-1,kind='w',area=0,gear=null){
 const d=save(50);d.team=[0];d.mod=0;d.up.post=0;d.spec=V.X.empty();
 if(gear){const o=L.gear(d.vault,4,0,rng,2);o.lines=[['meteor',12],...gear];L.wear(d.vault,o.id)}
 if(seal>=0){d.vault.wins[J.perks[seal].area]=10;ok(J.wear(d,seal))}
 const g=new H.Game(133,true,area,copy(d));g.autoHorn=false;/* 单独验证原招式，自动鸣笛另见深渊校验 */g.foes=[];g.spawnGroup(kind);
 g.foes.forEach((z,i)=>Object.assign(z,{y:300+i,x:210+i,base:210+i,hp:1e7,max:1e7}));
 return [g,...g.foes]
}
function hit(g,z,source){
 const hp=z.hp;g.damage(z,1000,source);return hp-z.hp
}
const near=(a,b)=>ok(Math.abs(a-b)<.001,a+' vs '+b);
{
 const [g,t,k,w]=arena(-1,'tkw'),[p,a,b,c]=arena(-1,'tkw',0,[['pyro',10],['volt',12]]);
 for(const src of ['meteor','fire','solar','thaw','orbit']){
  near(hit(g,t,src)/hit(g,w,src),.55);near(hit(p,a,src)/hit(p,c,src),.65)
 }
 for(const src of ['arc','storm','shock','hail']){
  near(hit(g,k,src)/hit(g,w,src),.10);near(hit(p,b,src)/hit(p,c,src),.22)
 }
 b.cold=2;near(hit(p,b,'arc')/hit(p,c,'arc'),.67);p.outfit.stats.volt=45;eq(hit(p,b,'arc'),hit(p,c,'arc'));
 eq(p.pierce.pyro.count,5);eq(p.pierce.volt.count,6);
 eq(p.events.filter(e=>e.type==='penetrate').length,2);
 near(hit(p,b,'splash')/hit(p,c,'splash'),.1);
 p.outfit.stats.pyro=60;eq(hit(p,a,'meteor'),hit(p,c,'meteor'));p.outfit.stats.pyro=10;
 c.banner=3;near(hit(p,c,'fire')/hit(p,b,'fire'),.65);
 const [q,boss]=arena(-1,'b',19);near(hit(q,boss,'meteor')/q.rated(1000,'meteor',true),.55);
 a.y=H.LINE-1;eq(hit(p,a,'arc'),0);eq(hit(p,a,'fire'),0);
 const [x,z]=arena(-1,'w',0,[['chill',10],['volt',12]]);
 for(const m of [x,g]){m.skills.frost=3;m.frostCD=0;m.update(1/60)}
 near(z.cold/w.cold,1.1);near(z.stun/w.stun,1.1);
 console.log('PASS elemental ratios, armor, cap, entry line, frost/slow duration',z.cold,z.stun)
}
for(let i=0;i<10;i++){
 const [g,z,...rest]=arena(i,['w','ww','t','t','w','c','w','w','wwwwwwww','b'][i]);
 eq(g.sigil.rank,3);const power=g.sigil.power;
 if(i===0)eq(g.shield,power);
 if(i===1){rest[0].y=H.LINE-1;ok(g.horn());eq(z.cold,power);eq(rest[0].cold,0)}
 if([2,6,9].includes(i)){
   if(i===6)z.cold=1;
   if(i===9){hit(g,z,'main');eq(g.sigil.count,0);z.hp=z.max/2}
   near(hit(g,z,'main')/g.rated(1000,'main',i===9),1+power/100)
 }
 if(i===3){hit(g,z,'meteor');eq(z.pulses,2+power);for(let n=0;n<5;n++)V.T.step(g,.401);eq(z.pulses,0)}
 if(i===4){g.hp=1;g.kills=29;z.hp=1;hit(g,z,'main');eq(g.hp,1+power)}
 if(i===5){g.update(1/60);near(z.reveal,power-1/60);eq(z.hidden,false)}
 if(i===7){g.heroCD=5;g.kills=19;z.hp=1;hit(g,z,'main');eq(g.heroCD,5-power)}
 if(i===8){g.skills.arc=1;g.land(z,3);eq(g.events.filter(e=>e.type==='arc').length,3+power)}
 eq(g.sigil.count,1);eq(g.events.filter(e=>e.type==='inscribe').length,1)
}
console.log('PASS 10 unique seal effects, counters and audiovisual events');
const audio=require('./源码/audio.js'),hashes=new Set();
for(let k=0;k<10;k++)for(const rank of [1,2,3]){
 const fx=audio.describe({type:'inscribe',k,rank},{skills:{}});
 const sample=audio.sample(fx.name,fx.n,0);
 ok(sample.length&&sample.every(Number.isFinite)&&sample.some(n=>n>.01));
 hashes.add(require('node:crypto').createHash('sha256').update(sample).digest('hex'))
}
eq(hashes.size,30);console.log('PASS 10 x 3 distinct non-silent synthesized sound buffers')
