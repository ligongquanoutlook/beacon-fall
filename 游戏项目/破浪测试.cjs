'use strict';
const {open,chromium,V,assert,errors}=require('./战役测试工具.cjs'),{save}=require('./守望校验.cjs'),L=V.lootKit;
function fixture(){
 const d=save(20);d.vault=V.fresh().vault;d.parts=75000;d.chips=5000;d.dust=0;
 const v=d.vault;v.gems[0]=10;
 const add=(q,school=0,slot=0)=>L.gear(v,q,school,()=>.3,slot);
 const main=add(1);add(1,1);add(1,2);
 for(const q of [0,1,2,3,4])add(q);
 add(4).eclipse=true;add(3).locked=true;L.wear(v,main.id);
 return V.parse(JSON.stringify(d))
}
async function check(b,w,h){
 const d=fixture(),{p,click,read,shot}=await open(b,w,h,123,d,process.argv.includes('--live'));
 const tap=(t,i)=>click('[data-'+t+'="'+i+'"]'),snap=async n=>{
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(w!==1000){await p.locator('#toast').waitFor({state:'hidden',timeout:5000});await shot('破浪-'+w+'-'+n)}
 };
 p.setDefaultTimeout(4800);
 assert.equal(await p.textContent('.story small'),'V19.3');
 await click('#gearHome');await click('#bagIndex');await tap('pane',1);
 for(const n of [7,4,1]){
  await click('#combine');
  const {vault:v}=await read();assert.equal(v.gems[0],n);assert.equal(v.gems[1],(10-n)/3);
  assert.equal(await p.getAttribute('[data-gem="'+(n===1?1:0)+'"]','aria-pressed'),'true');
  if(n===4)await snap('宝石')
 }
 await tap('pane',0);await tap('relic',1);await click('#ascendGear');await tap('fodder',2);
 assert.ok(await p.isDisabled('#makeAlloy'));await tap('fodder',3);
 assert.match(await p.innerText('.alloyNew'),/→.*%/);assert.equal((await p.innerText('#makeAlloy')).trim(),'合成升品');
 await snap('升品');await tap('fodder',2);assert.ok(await p.isDisabled('#makeAlloy'));await tap('fodder',2);
 await click('#makeAlloy');const craft=await read();assert.equal(craft.vault.bag.length,8);
 assert.equal(L.locate(craft.vault,1).q,2);assert.ok(craft.parts<d.parts);
 for(const cancel of [true,false]){
  await click('#clearBag');await tap('salvage',2);await tap('salvage',4);
  assert.match(await p.innerText('.salvageSum'),/已选 2 件/);if(cancel)await snap('品质');await click('#salvageGo');
  if(cancel){await snap('分解');await click('#salvageBack');await click('#omitSalvage');assert.deepEqual(await read(),craft)}
  else await click('#salvageGo')
 }
 const split=await read();assert.equal(split.dust,37);assert.deepEqual(split.vault.bag.map(x=>x.id).sort((a,b)=>a-b),[1,4,5,7,9,10]);
 await click('#clearBag');await click('#allGrades');await click('#salvageGo');await click('#salvageGo');
 const end=await read();assert.deepEqual(end.vault.bag.map(x=>x.id).sort((a,b)=>a-b),[1,10]);assert.equal(end.vault.worn[0],1);
 await p.reload();await click('#start');await tap('tab',2);await tap('buy','wall');
 let a=await read();assert.equal(a.up.wall,7);assert.equal(a.parts,end.parts-280);
 await tap('tune','wall');assert.equal((await read()).parts,a.parts);
 await tap('tune','wall');a=await read();assert.equal(a.parts,end.parts-375);assert.notEqual(a.tuning.wall.now,a.tuning.wall.next);
 await snap('防线');await p.reload();await click('#start');await tap('tab',2);await tap('accept','wall');
 assert.deepEqual((await read()).tuning.wall,{now:a.tuning.wall.next});
 await tap('tab',3);await tap('tune','power');const old=await read();await tap('tune','power');await tap('keep','power');
 const kept=await read();assert.equal(kept.chips,old.chips-4);assert.deepEqual(kept.tuning.power,old.tuning.power);
 await p.close();console.log('PASS',w,h,'gem chain, exact material preview, selected salvage and cancellation, protected gear, upgrade, reroll, reload, accept and retain')
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{for(const [w,h]of [[390,844],[320,568],[1000,812]])await check(b,w,h);assert.deepEqual(errors,[])}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
