'use strict';
const {open,fight,chromium,assert,errors,V}=require('./战役测试工具.cjs'),{save}=require('./守望校验.cjs');
const live=process.argv.includes('--live'),L=V.lootKit,M=L.M;
async function run(b,w,h){
 const d=save(6);d.audio=true;d.dust=26;
 for(let i=0;i<3;i++){
   const o=L.gear(d.vault,4,0,()=>.7,i);o.rank=2;L.wear(d.vault,o.id);
 }
 const o=await open(b,w,h,875,d,live),{p,click,shot,read}=o;
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)advance(100)},n);
 const snap=async(tag,force=false)=>{
   if(w===390||force)await shot('v130-'+w+'-'+tag);
   const bad=await p.evaluate(()=>['body','#panel','#home','.intro .story','#mutView','.mutAside','.mutText','#page','.mutTabs button','.mutModes button','.mutHead','#morphInspect','.relicButtons button','#forgeBody'].flatMap(sel=>[...document.querySelectorAll(sel)].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[sel,e.scrollWidth-e.clientWidth])));
   assert.deepEqual(errors,[]);assert.deepEqual(bad,[],tag+JSON.stringify(bad))
 };
 try{
   p.setDefaultTimeout(8200);await snap('home',w===320);assert.equal(await p.innerText('.story small'),'V19.3');
   await click('#libraryHome');await click('#mutateHome');await step(16);await snap('meteor',true);
   for(const [i,a] of M.data.entries()){
     await click('[data-mut="'+i+'"]');await step([17,11,6,8,12,14][i]);await snap(a.k);
     await step(19);const count=await p.innerText('#morphCount');console.log(w,a.k,count);
     assert.match(count,/追加命中 [1-9]/)
   }
   await click('[data-mut="2"]');await click('#mutSlow');await step(10);await click('#mutPause');
   const mark=await p.getAttribute('#mutTime','style');await step(3);assert.equal(await p.getAttribute('#mutTime','style'),mark);await click('#mutSlow');
   await click('#mutAgain');await step(8);await click('[data-form="0"]');await step(9);assert.match(await p.innerText('#morphCount'),/基础/);
   for(const n of [1,2,3,4]){await click('[data-form="'+n+'"]');await step(15);assert.match(await p.innerText('#morphCount'),/追加命中 [1-9]/)}
   await snap('gold',true);await click('#exitMut');assert.deepEqual(await read(),d);
   await click('#libraryHome');await click('#mutateHome');await click('#mutGear');await snap('kit');
   assert.match(await p.innerText('#polish'),/觉醒/);await click('#polish');await snap('awakened');
   const changed=await read();assert.equal(changed.dust,11);assert.equal(changed.vault.bag[0].rank,3);assert.ok(M.read(changed.vault)[0].gold);
   await click('#morphInspect');await step(11);assert.equal(await p.getAttribute('[data-form="4"]','aria-pressed'),'true');await snap('awake',w===812);
   await click('#mutTravel');assert.ok(await p.isVisible('#depart'));await click('#quickPlans');assert.match(await p.innerText('#forgeBody'),/熔火裂峰.*觉醒/);
   await click('#writePlan');await click('#savePlan');await click('#forgeExit');await p.reload();await click('#gearHome');await click('#forgeHome');assert.ok(await p.isDisabled('#usePlan'));
   await click('#forgeExit');assert.equal((await read()).dust,11);assert.deepEqual(errors,[]);
   console.log('PASS',w,h,'six previews, controls, gear upgrade, save and presets')
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
   for(const [w,h] of [[390,844],[320,568],[812,375],[1440,960]])await run(b,w,h);
   const {click,p,read}=await open(b,360,740,21,V.fresh(),live);
   await click('#libraryHome');await click('#mutateHome');await click('[data-mut="5"]');await click('#mutTravel');
   assert.ok(await p.isDisabled('#depart'));assert.equal((await read()).won,0);await p.close();assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
