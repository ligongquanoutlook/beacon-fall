// 仅在版本切换时运行，隔离 Chrome 档案。测试等待外部发布，不会自行修改正式文件。
'use strict';
const {open,fight,assert,errors,chromium,V}=require('./战役测试工具.cjs');
const prior=require('./历史版本/19.0_破浪回声/源码/campaign.js');
const {setTimeout:wait}=require('node:timers/promises'),fs=require('node:fs');
const live=process.argv.includes('--live');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const d=prior.fresh();d.audio=false;
  const o=await open(b,390,844,875,d,live),{p,shot,click,read}=o;
  assert.equal(await p.textContent('.story small'),'V19.0');await click('#start');
  const oldSize=fs.statSync('雾港尸潮.html').size;
  const result=await fight(o,0,true,{name:'穿云交接'+(live?'网页':'离线'),onWaveFive:async()=>{
    console.log('READY V19.0 wave 5',live?'live':'offline');
    for(let i=0;i<240;i++){
      if(oldSize!==fs.statSync('雾港尸潮.html').size)break;
      await wait(1000)
    }
    assert.notEqual(fs.statSync('雾港尸潮.html').size,oldSize);
    assert.equal(await p.textContent('.story small'),'V19.0');
    assert.equal(await p.textContent('#nWave'),'05')
  }});
  assert.equal(result.vault.wins[0],1);assert.deepEqual(result.paths,[0,0,0]);
  await p.reload();assert.equal(await p.textContent('.story small'),'V19.3');
  await click('#start');await shot('穿云交接'+(live?'网页':'离线')+'新版');
  assert.ok((await p.innerText('.mapBadge')).includes('1 / 50'));
  await click('#train');await click('[data-add="meteor"]');
  const upgraded=await read();
  assert.deepEqual(upgraded.vault,result.vault);assert.deepEqual(upgraded.stars,result.stars);
  assert.equal(upgraded.parts,result.parts);assert.equal(upgraded.chips,result.chips);
  assert.equal(upgraded.spec.meteor,1);assert.deepEqual(upgraded.watch,result.watch);assert.deepEqual(upgraded.pact,result.pact);assert.deepEqual(upgraded.paths,[0,0,0]);assert.deepEqual(upgraded.attune,result.attune);
  assert.deepEqual(errors,[]);
  console.log('PASS V19.0 mid-game update -> wave 15 -> V19.3 retained loot, gems, resources, stars, crew ledger and training')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
