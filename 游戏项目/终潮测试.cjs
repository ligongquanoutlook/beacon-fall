'use strict';
const {open,chromium,V,assert,errors,fight}=require('./战役测试工具.cjs');
const {save}=require('./守望校验.cjs'),H=require('./源码/engine.js'),L=V.lootKit;
const live=process.argv.includes('--live'),smoke=process.argv.includes('--smoke');
function profile(){
 const d=save(20);d.ranks[19]=3;d.audio=true;d.watch.kings[3]=1;V.B.equip(d,3);
 for(const k of [0,1,2,3,4,5]){
   for(let slot=0;slot<3;slot++){
     const o=L.gear(d.vault,slot===2?3:4,k,()=>.37,slot);
     if(k===0){L.wear(d.vault,o.id);o.rank=3}
   }
 }
 d.vault.socket[0]=1;
 return V.parse(JSON.stringify(d))
}
async function check(b,w,h){
 const d=profile(),o=await open(b,w,h,875,d,live),{p,click,shot,read}=o;
 p.setDefaultTimeout(7000);
 const tick=n=>p.evaluate(n=>{for(let j=0;j<n;j++)advance(100)},n);
 const snap=async (n,all=false)=>{
   if(w===390||all)await shot('v150-'+w+'-'+n);
   const bad=await p.evaluate(()=>['.intro .story','#panel','#page','.mutFoot button','.mutTabs button','.comboKit','.mutText','.rankRow','.rankTabs button','#mixHint','.line1','.base','.pick','.crewCalls','#orderPolicy'].flatMap(s=>[...document.querySelectorAll(s)].filter(o=>o.scrollWidth>o.clientWidth+3).map(o=>[s,o.clientWidth,o.scrollWidth])));
   if(bad.length)console.log('OVERFLOW',n,w,bad);
   assert.deepEqual(errors,[]);if(!process.argv.includes('--inspect'))assert.deepEqual(bad,[])
 };
 try{
  assert.equal(await p.textContent('.story small'),'V19.3');await snap('home',true);
  await click('#libraryHome');await click('#tideHome');await tick(11);await snap('fire',true);
  const early=await read();assert.deepEqual(early,d);
  await click('#slowTide');await click('#stopTide');
  const moment=()=>p.locator('#mutTime').getAttribute('style'),a=await moment();
  await tick(3);assert.equal(await moment(),a);await click('#slowTide');await click('#replayTide');await tick(4);assert.notEqual(await moment(),a);
  for(const i of (w===390?[0,1,2,3,4,5]:[2])){
    await click('[data-tide="'+i+'"]');
    for(const m of [5,6,7]){
      await click('[data-try="'+m+'"]');await tick([11,8,8,8,10,8][i]);
      if(m===6||m===7&&i===0)await snap('school'+i+'-'+m);
      await tick(10);
      const val=await p.innerText('#tideCount');
      assert.match(val,/[1-9]/,'damage '+[i,m,val])
    }
  }
  assert.deepEqual(await read(),d);
  await click('[data-tide="0"]');await click('[data-try="7"]');
  await click('#useTide');assert.deepEqual(await read(),d);await snap('confirm');await click('#inspectTide');
  assert.deepEqual(await read(),d);
  await click('#useTide');await click('#useTide');await snap('worn');
  const newer=await read();assert.equal(H.D.mixed(L.pieces(newer.vault)).k,'meteor');
  const expected=structuredClone(d);expected.vault.worn=newer.vault.worn;assert.deepEqual(newer,expected);
  await click('#inspectTide');assert.match(await p.innerText('#mixHint'),/熔岩星井/);await snap('locker');
  await click('#mixHint');assert.equal(await p.getAttribute('[data-try="7"]','aria-pressed'),'true');await click('#exitTide');
  await p.reload();await click('#start');await click('[data-tab="1"]');
  await click('[data-crew="4"]');await snap('hero');
  await click('#orderPolicy');assert.equal((await read()).autoCaptain,false);
  await p.reload();await click('#start');await click('[data-tab="1"]');await click('[data-crew="4"]');
  assert.equal(await p.getAttribute('#orderPolicy','aria-pressed'),'false');
  await click('#orderPolicy');assert.equal((await read()).autoCaptain,true);
  await p.reload();await click('#abyssHome');await click('#deepStart');
  assert.equal(await p.getAttribute('#autoCaptain','aria-pressed'),'true');
  await click('#autoCaptain');assert.equal((await read()).autoCaptain,false);await tick(18);await snap('manual',true);
  assert.ok(await p.isEnabled('#command'));await click('#command');assert.ok(await p.isDisabled('#command'));
  await click('#pause');assert.match(await p.innerText('#panel'),/手动 1 次/);
  await click('#restart');assert.equal(await p.getAttribute('#autoCaptain','aria-pressed'),'false');await tick(14);
  await click('#autoCaptain');await tick(13);
  if(await p.isVisible('.pick'))await click('[data-card="0"]');assert.ok(await p.isDisabled('#command'));await snap('auto',true);
  await click('#pause');assert.match(await p.innerText('#panel'),/自动 1 次/);
  await click('[data-chart="time"]');await snap('pause');
  await p.reload();assert.equal((await read()).autoCaptain,true);
  if(w===390){
   await click('#manual');await click('#enemies');await p.locator('#guide summary').first().click();await snap('foes');
   await click('#dismiss');await click('#abyssHome');await p.evaluate(()=>{window.noCommand=true;window.noShield=true});
   const end=await fight(o,19,true,{deep:true,name:'v150-390-full',order:['星火陨落','能量增幅','超频','连锁电弧','余震','极寒潮汐']});
   assert.equal(end.abyss[9],3);
   await click('.resultstats summary');
   const words=await p.innerText('.resultstats');console.log('RESULT',words.slice(0,860));
   assert.match(words,/自动 [1-9]\d* 次 · 手动 0 次/);assert.match(words,/熔岩星井 ×[1-9]/);assert.match(words,/日冕风暴 ×[1-9]/);
   for(const sort of ['damage','kills','time','boss']){
     await click('[data-chart="'+sort+'"]');
     await p.locator('.rankBoard').evaluate(e=>e.scrollIntoView({block:'start'}));
     await snap('report-'+sort);
     const values=await p.locator('.rankRow').evaluateAll(all=>all.map(r=>+r.dataset.n));
     assert.ok(values.length>0&&values.every(v=>v>0));assert.deepEqual(values,values.slice().sort((a,b)=>b-a))
   }
   await click('.resultstats summary');await click('#next');assert.ok(await p.isVisible('#deepStart'));assert.deepEqual(await read(),end)
  }
  assert.deepEqual(errors,[]);console.log('PASS',w,h,'six forms/combos, preview pause, confirm, wardrobe, settings, restart, reload')
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{for(const [w,h] of smoke?[[390,844]]:[[390,844],[320,568],[812,375],[1440,960]])await check(b,w,h)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
