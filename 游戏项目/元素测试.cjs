'use strict';
const {chromium,assert,V,errors,open}=require('./战役测试工具.cjs');
const old=require('./历史版本/08.0_双星协战/源码/campaign.js');
function preset(){
 const d=require('./守望校验.cjs').save(50,true);d.ranks.fill(3);d.audio=false;
 for(const i of d.team){d.pact.xp[i]=V.P.limit;d.pact.stars[i]=5;d.pact.trinkets[i]=1}
 return old.parse(JSON.stringify(d))
}
async function verify(b,w,h){
 const d=preset(),{p,click,shot,read}=await open(b,w,h,875,d);
 p.setDefaultTimeout(7000);
 const advance=n=>p.evaluate(n=>{for(let j=0;j<n;j++)advance(100)},n);
 const by=(k,i)=>click('[data-'+k+'="'+i+'"]');
 const snap=async n=>{
   await shot('v100-'+w+'-'+n);
   const bad=await p.evaluate(()=>['body','#panel','#page','.pathMain','.pathConfig','.pathHeading','#choices','.modalhead','.stylePair','.pick .name','.tiers','.pips','.story'].flatMap(s=>[...document.querySelectorAll(s)].map(t=>[s,t.scrollWidth-t.clientWidth])).filter(t=>t[1]>2));
   if(bad.length)console.log(w,n,bad);
   assert.deepEqual(bad,[]);assert.deepEqual(errors,[])
 };
 try{
   assert.equal(await p.textContent('.story small'),'V19.3');
   await snap('home');await click('#libraryHome');await click('#pathTrial');await advance(11);await snap('lab');
   const field=()=>p.locator('#pathField').evaluate(c=>c.toDataURL().slice(0,45000));
   await click('#holdPath');const staticFrame=await field();await advance(2);assert.ok(await field()===staticFrame);
   await click('#holdPath');await click('#slowPath');await click('#resetPath');await advance(5);await click('#slowPath');
   if(w===390){
     for(const k of [0,1,2]){
       await by('fork',k);
       for(const side of [0,1]){
         await by('branch',side);
         for(const rank of [1,3,5,6]){
           await by('testlevel',rank);await advance(k===1?7:10);
           if(rank===6||rank===3&&!side)await snap('path'+k+side+'-'+rank);
           await advance(27)
         }
       }
     }
   }
   await click('#exitPath');assert.deepEqual(await read(),d);
   await click('#libraryHome');await click('#pathTrial');await by('branch',1);await click('#applyPath');
   const saved=await read();assert.deepEqual(saved.paths,[1,0,0]);assert.deepEqual(saved.pact,d.pact);
   await p.reload();await click('#libraryHome');await click('#pathTrial');assert.equal(await p.getAttribute('[data-branch="1"]','aria-pressed'),'true');await click('#exitPath');
   await click('#start');await click('#chooseChapter');await by('chapter',0);await by('zone',4);
   const stats=[];
   for(const n of [0,1,2]){
     await by('tier',n);stats.push((await p.textContent('.mobHP')).match(/\d+/)[0]);
     if(n===2)await snap('dark')
   }
   assert.deepEqual(stats,['84','123','170']);
   await by('tide',3);await snap('trial');assert.match(await p.textContent('.mobHP'),/2980/);
   await click('#depart');await advance(6);await snap('battle');
   if(w===390||w===320){
     let count=0,reach=0;
     for(let j=0;j<21;j++){
       const a=await p.evaluate(()=>{
         const $=k=>document.getElementById(k);
         for(let n=0;n<3000;n++){
           if(!$('layer').hidden)break;
           if(!$('command').disabled)$('command').click();
           if(!$('danger').hidden&&!$('horn').disabled)$('horn').click();
           advance(120)
         }
         const cards=Array.from(document.querySelectorAll('.pick'),t=>({key:t.dataset.skill,total:t.querySelectorAll('.pips u').length,on:t.querySelectorAll('.pips .on').length,next:t.querySelectorAll('.pips .next').length,title:t.querySelector('.name b').textContent}));
         return {cards,kind:$('panel').className,wave:+$('nWave').textContent}
       });
       if(a.kind!=='choice'){assert.equal(a.kind,'win');assert.equal(a.wave,15);break}
       count++;assert.equal(a.cards.length,3);
       for(const t of a.cards){assert.equal(t.total,6);assert.equal(t.next,1);assert.match(t.title,/6 级/);assert.ok(t.on<6)}
       const card=['arc','rapid','meteor','frost'].map(k=>a.cards.find(t=>t.key===k)).find(Boolean)||a.cards[0];
       if(count===1){
         await snap('first');await click('#pathChoice');await by('fork',1);await by('branch',1);await click('#applyPath');
         assert.deepEqual(await read(),saved);assert.deepEqual(await p.locator('.pick').evaluateAll(bs=>bs.map(b=>b.dataset.skill)),a.cards.map(t=>t.key))
       }
       if(card.key==='arc'){
         reach=Math.max(reach,card.on+1);
         if(reach>=4)await snap('level'+reach)
       }
       await p.waitForTimeout(190);await p.locator('[data-skill="'+card.key+'"]').evaluate(el=>el.click());
       if(reach===6&&card.key==='arc'){
         await click('#pause');assert.match(await p.textContent('#panel'),/连锁电弧 6/);assert.match(await p.textContent('#panel'),/连锁天罚/);
         assert.equal(await p.locator('.gains .learned[data-level="6"] .on').count(),6);
         await snap('full');await click('#resume')
       }
     }
     assert.equal(count,14);assert.equal(reach,6);assert.ok(await p.locator('.gains .learned[data-level="6"] .on').count()>=6);await snap('paid');
     assert.match(await p.textContent('#panel'),/星砂 \+6/);
     const r=await read();assert.deepEqual(r.paths,[1,0,0]);assert.deepEqual(r.ranks,d.ranks);
     assert.equal(r.vault.wins[4],d.vault.wins[4]+1);assert.ok(r.dust>=d.dust+6);
     await click('#retry');await advance(2);await click('#pause');assert.match(await p.textContent('#panel'),/2980/);
     await click('#restart');await advance(2);await click('#pause');assert.match(await p.textContent('#panel'),/2980/)
   }
   assert.deepEqual(errors,[]);console.log('PASS',w,'trials, migration, path choice',w<=390?'15 waves, 14 choices, Lv6, payout and retries':'')
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{for(const s of [[390,844],[320,568],[1440,900],[812,375]])await verify(b,...s)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
