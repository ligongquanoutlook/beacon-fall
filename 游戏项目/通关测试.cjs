const {chromium,assert,V,errors,open,fight}=require('./战役测试工具.cjs');
async function journey(b){
 const o=await open(b,390,844,875,null),{p,click,shot,read}=o;
 await click('.audio');await click('#start');
 for(let i=0;i<5;i++){
   await click('[data-zone="'+i+'"]');
   await fight(o,i);
   await click('#quit');await click('#hire');
   if(i===1){await click('#hire');await click('[data-out="0"]');assert.deepEqual((await read()).team,[2,1])}
   if(i===4){await shot('crew-all');break}
   await click('[data-tab="2"]');await click('[data-buy="'+['post','strip','wall','post'][i]+'"]');
   if(i===3)await shot('fort-built');
   await click('[data-tab="3"]');
   if(i<3)await click('[data-buy="power"]');
   if(!i){await click('#equipment');await click('[data-gear="1"]');await click('[data-module="1"]')}
   await click('[data-tab="0"]');
   const d=await read();console.log('camp',V.progress(d),d.parts,d.chips,d.up,d.mod,d.team);
   await p.reload();await click('#start');assert.deepEqual(await read(),d);
   assert.equal(await p.locator('.pin.active').getAttribute('data-zone'),String(i+1));
 }
 await click('[data-tab="0"]');await shot('map-cleared');
 const d=await read();assert.equal(d.won,5);assert.equal(V.progress(d),5);assert.equal(d.staff.length,6);
 await p.close()
}
async function defeat(b){
 // 守到第 15 波失守，才能验证重试与夜战进度。平衡更新会改变给定种子的胜负。
 const {sim}=require('./模拟工具.cjs');
 const manual=V.fresh();manual.autoCaptain=false;
 const seed=Array.from({length:128},(_,i)=>(33+i)%128+1).find(s=>{
   const g=sim(s,0,manual,'random',false);
   return g.status==='lost'&&g.wave===15&&g.wonWaves===14
 });
 assert.ok(seed,'首关需有未使用主动技、首张选卡、14 波后失守的场景');
 console.log('wave 15 loss seed',seed);
 const o=await open(b,1240,768,seed,manual),{p,click,read}=o;
 await click('#start');await fight(o,0,false);
 assert.equal((await read()).won,0);assert.ok((await read()).parts>0);
 await click('#retry');await p.keyboard.press('Escape');await click('#quit');await click('#back');await p.reload();const lost=await read();assert.equal(lost.stars[0],0);assert.equal(lost.nights[0],4);
 await click('#start');assert.equal(await p.locator('.pin.active').getAttribute('data-zone'),'0');
 assert.ok((await p.textContent('.record')).includes('已守 14 波'));
 await click('[data-tab="4"]');assert.ok(await p.isDisabled('#huntStart'));
 await click('[data-tab="0"]');await click('#depart');await click('#pause');await click('#quit');
 assert.deepEqual(await read(),lost);console.log('loss and restart verified',lost.best);await p.close()
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{const results=await Promise.allSettled([journey(b),defeat(b)]);for(const r of results)if(r.status==='rejected')errors.push(r.reason.stack);assert.deepEqual(errors,[]);console.log('PASS FULL')}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
