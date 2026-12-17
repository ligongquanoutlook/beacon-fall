'use strict';
const {open,chromium,assert,V,errors}=require('./战役测试工具.cjs'),{save}=require('./守望校验.cjs');
async function check(b,w,h){
 const d=save(5,true);d.stars[0]=2;d.ranks[4]=2;d.vault.wins[4]=8;d.audio=true;
 const {p,read,click,shot}=await open(b,w,h,658,d);
 p.setDefaultTimeout(9000);
 const tick=n=>p.evaluate(n=>{for(let j=0;j<n;j++)advance(100)},n);
 const tap=(label,x)=>click('[data-'+label+'="'+x+'"]');
 const snap=async name=>{
   await shot('v100-'+w+'-'+name);
   const bad=await p.evaluate(()=>['body','#panel','#page','.pick .name','.departRow','#pickClock','.quickBook','.dual','#stage','.chestReveal'].flatMap(s=>[...document.querySelectorAll(s)].filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>[s,n.scrollWidth-n.clientWidth])));
   assert.deepEqual(bad,[]);assert.deepEqual(errors,[])
 };
 try{
   await snap('title');assert.match(await p.title(),/V19.3/);
   await p.evaluate(()=>{
     const start=AudioBufferSourceNode.prototype.start;
     window.clips=[];AudioBufferSourceNode.prototype.start=function(...args){
       clips.push({length:this.buffer.length,hz:this.buffer.sampleRate});return start.apply(this,args)
     }
   });
   await click('#libraryHome');await click('#pathTrial');await tick(12);await snap('sound');
   assert.ok((await p.evaluate(()=>clips.filter(x=>x.hz===32000).length))>=2);
   await click('#pathView #holdPath');await click('#panel .audio');
   const count=await p.evaluate(()=>clips.length);
   await tap('fork',1);await tick(13);assert.equal(await p.evaluate(()=>clips.length),count);
   await click('#panel .audio');await tick(15);assert.ok(await p.evaluate(()=>clips.length)>count);await click('#exitPath');
   await click('#start');await click('#chooseChapter');await tap('chapter',0);await tap('zone',0);assert.equal(await p.locator('#sweep').count(),0);
   await tap('zone',4);await tap('tier',2);assert.equal(await p.locator('#sweep').count(),0);
   await tap('tide',3);assert.equal(await p.locator('#sweep').count(),0);
   await tap('tier',1);await snap('sweep');
   await click('#sweep');await snap('loot');
   let x=await read();assert.equal(x.vault.wins[4],9);assert.equal(x.vault.bag.length,d.vault.bag.length+1);
   assert.equal(x.pact.books,d.pact.books+1);
   await click('#repeatSweep');x=await read();assert.equal(x.vault.wins[4],10);assert.equal(x.vault.bag.at(-1).q,4);
   assert.equal(x.won,d.won+2);assert.deepEqual(x.ranks,d.ranks);assert.equal(x.pact.books,d.pact.books+2);
   await click('#closeSweep');await p.reload();assert.deepEqual(await read(),x);
   await click('#start');await click('#chooseChapter');await tap('chapter',0);await tap('zone',4);await click('#depart');
   await tick(3);await snap('entrance');assert.equal(await p.textContent('#nKill'),'0');assert.ok(await p.isDisabled('#horn'));
   await tick(7);await snap('boundary');
   if(w===390||w===320){
     await click('#speed');
     const waitPick=()=>p.evaluate(()=>{for(let j=0;j<400&&!document.querySelector('.pick');j++)advance(100);return document.getElementById('panel').className});
     assert.equal(await waitPick(),'choice');await snap('timer');
     const sec=async()=>parseInt(await p.textContent('#seconds'));
     assert.equal(await sec(),15);await tick(36);assert.equal(await sec(),12);
     await click('#freezePick');await tick(175);assert.equal(await sec(),12);
     await click('#freezePick');await click('#choiceBook');await tick(165);await click('#dismiss');await tick(1);assert.equal(await sec(),12);
     await click('#pathChoice');await tick(170);await click('#exitPath');await tick(1);assert.equal(await sec(),12);
     await tick(90);assert.equal(await sec(),3);await snap('last3');
     const picks=await p.locator('.pick .name').evaluateAll(nodes=>nodes.map(n=>n.firstChild.textContent));
     await tick(25);assert.ok(await p.isHidden('#layer'));
     assert.ok(picks.some(n=>n&&n.length));const msg=await p.textContent('#cue');
     assert.ok(msg.includes('自动选择')&&picks.some(n=>msg.includes(n)),msg);
     assert.equal(await p.textContent('#level'),'LV.2');
     await snap('auto');
     assert.equal(await waitPick(),'choice');await tick(52);assert.equal(await sec(),10);
     await click('#shuffle');assert.equal(await sec(),15);
     await p.waitForTimeout(200);await click('.pick');assert.equal(await p.textContent('#level'),'LV.3');
     await click('#pause');await tick(200);assert.equal(await p.textContent('#level'),'LV.3');
     await click('#quit');assert.deepEqual(await read(),x)
   }
   assert.deepEqual(errors,[]);console.log('PASS',w,'3-star sweep, loot and saved pity, audio on/off, entry',w<=390?'15s real time at 2x, pause, book, path, random, manual and reroll':'')
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});
 try{for(const size of [[390,844],[320,568],[1440,900],[812,375]])await check(b,...size)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
