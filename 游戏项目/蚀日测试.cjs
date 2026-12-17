'use strict';
const {open,chromium,V,assert,errors}=require('./战役测试工具.cjs'),{save}=require('./守望校验.cjs');
const L=V.lootKit;
async function run(b,w,h){
 const d=save(20);d.audio=false;d.dust=80;d.vault=V.fresh().vault;
 for(let j=0;j<3;j++){
  const o=L.gear(d.vault,4,4,()=>.3,j);o.rank=3;L.wear(d.vault,o.id);d.vault.gems[20]++;L.mount(d.vault,j,20)
 }
 const {p,click,shot,read}=await open(b,w,h,774,V.parse(JSON.stringify(d)),process.argv.includes('--live'));
 p.setDefaultTimeout(5400);
 const advance=n=>p.evaluate(n=>{for(let i=0;i<n;i++)advance(96)},n);
 const tap=(a,i)=>click('[data-'+a+'="'+i+'"]');
 const snap=async name=>{
   if(w===390||w===1000||name==='暗金'||name==='三阶3')await shot('蚀日-'+w+'-'+name);
   const bad=await p.evaluate(()=>[...document.querySelectorAll('body,#panel,.formSwitch,.pathConfig,.pathMain,.pathStage,.materialToggles,#locker,.kitFilters,.setSix,.relic,.novaGrid,.packItem,.wornRow')].filter(o=>o.clientWidth&&o.scrollWidth>o.clientWidth+4).map(v=>[v.className,v.clientWidth,v.scrollWidth]));
   assert.deepEqual(bad,[]);assert.deepEqual(errors,[])
 };
 try{
   const original=await read();assert.equal(await p.textContent('.story small'),'V19.3');
   await click('#novaHome');await click('#finalNova');
   for(let i=0;i<6;i++){
     await tap('nova',i);await advance([15,8,9,14,10,7][i]);assert.match(await p.innerText('#polarHits'),/[1-9]/);
     assert.match(await p.innerText('.novaLink'),/5 级/);await snap('三阶'+i)
   }
   await click('#normalNova');assert.match(await p.innerText('.novaLink'),/3 级/);await click('#exitNova');
   await click('#libraryHome');await tap('family',4);await click('#labBranch');
   for(let n=1;n<=6;n++){await tap('testlevel',n);await advance(9);await snap('漩涡'+n)}
   await click('#tryArtifact');await advance(9);await snap('夜幕星盘');await click('#tryDark');await advance(10);await snap('双星蚀');
   for(let i=0;i<6;i++){await tap('fork',i);await advance(9);await snap('叠加'+i)}
   await p.reload();assert.deepEqual(await read(),original);
   await click('#gearHome');await click('#bagIndex');await tap('relic',3);
   assert.match(await p.innerText('.setSix'),/6\/6/);await snap('共鸣');
   await click('#imprint');await click('#cancelImprint');assert.equal((await read()).dust,80);
   await click('#imprint');await click('#confirmImprint');const q=await read();
   assert.equal(q.dust,20);assert.ok(q.vault.bag[0].locked&&q.vault.bag[0].eclipse);
   await snap('暗金');await tap('filter',3);assert.equal(await p.locator('[data-relic]').count(),1);
   await tap('pane',1);await click('#unmount');assert.match(await p.innerText('.setSix'),/5\/6/);
   await click('#mount');assert.match(await p.innerText('.setSix'),/6\/6/);
   await p.reload();assert.deepEqual(await read(),q);assert.deepEqual(errors,[]);
   console.log('PASS',w,h,'6 forms, 6 levels, relic, dark, combined, imprint/cancel, sockets, reload');
 }catch(e){await shot('蚀日-'+w+'-error');console.log(errors,(await p.innerText('body')).slice(-160));throw e}
 finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});
try{for(const [w,h] of [[390,844],[320,568],[812,375],[1000,812]])await run(b,w,h)}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
