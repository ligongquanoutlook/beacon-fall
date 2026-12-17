'use strict';
const {open,chromium,V,assert,errors}=require('./战役测试工具.cjs');
async function play(b,w,h){
 const d=V.fresh();d.audio=false;
 const {p,click,read,shot}=await open(b,w,h,191,d,process.argv.includes('--live'));
 const tick=n=>p.evaluate(n=>{for(let i=0;i<n;i++)advance(100)},n);
 p.setDefaultTimeout(9500);
 try{
  assert.equal(await p.textContent('.story small'),'V19.3');
  const original=await read();
  await click('#libraryHome');await click('[data-family="3"]');await click('#labBranch');
  for(const n of [3,5,6]){
    await click('[data-testlevel="'+n+'"]');await tick(9);
    assert.match(await p.textContent('#pathTicks'),/空袭 [1-9]/);
    if(n===6){
      await shot('穿云-'+w+'-编队');
      const a=await p.textContent('#pathTicks');
      await click('#holdPath');await tick(4);assert.equal(await p.textContent('#pathTicks'),a);
      await click('#holdPath');await tick(6);assert.notEqual(await p.textContent('#pathTicks'),a);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
  }
  await click('[data-branch="1"]');await click('#slowPath');await tick(19);
  assert.match(await p.textContent('#pathTicks'),/空袭 [1-9]/);
  await p.reload();await click('#libraryHome');await click('#tideHome');await click('[data-tide="3"]');
  for(const n of [6,7]){
    await click('[data-try="'+n+'"]');await tick(11);
    assert.match(await p.textContent('#tideCount'),/空袭 [1-9]/);
    if(w===390&&n===7)await shot('穿云-390-双翼')
  }
  assert.deepEqual(await read(),original);
  console.log('PASS',w,h,'Lv3/5/6, branches, counters, restart, pause, half speed, magnetic crossfire, save parity')
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const [w,h] of [[390,844],[320,568],[812,375],[1000,812]])await play(b,w,h);
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
