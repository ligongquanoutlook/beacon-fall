'use strict';
const {open,chromium,assert,errors}=require('./战役测试工具.cjs'),{save}=require('./守望校验.cjs');
async function test(b,w,h){
 const d=save(5,true);d.audio=true;d.ranks[4]=3;
 const {p,read,click,shot}=await open(b,w,h,177,d);
 const tick=n=>p.evaluate(n=>{for(let j=0;j<n;j++)advance(100)},n);
 const snap=async label=>{
   await shot('v110-'+w+'-'+label);
   const bad=await p.evaluate(()=>['body','#panel','#frontView','#page','.frontTabs button','.frontActions button','#forecast','.casts button','#frontTrial'].flatMap(s=>[...document.querySelectorAll(s)].filter(a=>a.scrollWidth>a.clientWidth+2).map(a=>[s,a.scrollWidth-a.clientWidth])));
   assert.deepEqual(bad,[]);assert.deepEqual(errors,[])
 };
 p.setDefaultTimeout(6000);
 try{
   assert.equal(await p.innerText('.story small'),'V19.3');await snap('title');
   await click('#libraryHome');await click('[data-section="3"]');await click('#frontTrial');await tick(7);await snap('boss');
   await click('#frontFocus');await tick(14);await snap('broken');assert.match(await p.innerText('#frontState'),/破阵成功/);
   await click('[data-scene="0"]');await click('[data-front="1"]');await tick(9);await snap('pack');
   if(w===390){
     for(let i=0;i<5;i++){
       await click('[data-front="'+i+'"]');await tick(4);
       await click('#frontCast');await tick(10);assert.match(await p.innerText('#frontState'),/已封锁|已击退/);
       await click('[data-scene="1"]');await tick(43);assert.match(await p.innerText('#frontState'),/号令发动/);
       await click('#frontReset');await click('#frontCast');await tick(32);
       assert.match(await p.innerText('#frontState'),/破阵成功/);
       await click('[data-scene="0"]')
     }
   }
   await click('#exitFront');await click('#start');await click('#chooseChapter');await click('[data-chapter="0"]');await click('[data-zone="4"]');
   await snap('map');await click('#forecast');await tick(9);await snap('forecast');
   await click('[data-scene="1"]');await tick(5);await snap('moves');
   await click('#exitFront');await click('[data-tier="2"]');
   await click('#forecast');assert.ok((await p.innerText('.frontTabs')).includes('2 / 4 / 6 / 12'));
   await p.keyboard.press('Escape');assert.ok(await p.isHidden('#panel'));
   await click('[data-tab="4"]');await click('#huntForecast');assert.ok((await p.innerText('.frontTabs')).includes('5 / 10 波'));
   await click('#exitFront');assert.deepEqual(await read(),d);
   assert.deepEqual(errors,[]);console.log('PASS',w,'map, challenge, rehearsal, counters, save intact')
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{for(const [w,h] of [[390,844],[320,568],[812,375],[1440,960]])await test(b,w,h)}finally{await b.close()}})().catch(e=>{console.error(errors,e);process.exitCode=1})
