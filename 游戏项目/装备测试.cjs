'use strict';
const {chromium,assert,V,errors,open,fight}=require('./战役测试工具.cjs'),old=require('./历史版本/04.2_火雨雷暴/源码/campaign.js'),L=V.lootKit;
async function check(b,w,h){
 const src=old.fresh();src.stars[0]=3;src.ranks[0]=1;src.nights[0]=5;src.won=1;src.parts=210;src.chips=12;src.dust=30;src.audio=false;
 const o=await open(b,w,h,875,src),{p,shot,click,read}=o;
 const snap=async label=>{
   const overflow=await p.evaluate(()=>{const el=document.getElementById('page');return el.scrollWidth-el.clientWidth});
   assert.equal(overflow,0,w+' '+label);await shot('v60-'+w+'-'+label)
 };
 p.setDefaultTimeout(6500);
 try{
   await click('#start');await snap('map');await click('#vaultOpen');await snap('gifts');
   await click('[data-type="0"]');await click('[data-claim="1"]');
   let d=await read();
   assert.equal(d.vault.bag.length,1);assert.equal(d.vault.gems[0],3);assert.deepEqual(d.vault.claimed,[1]);
   await click('#putOn');assert.equal((await read()).vault.worn[0],1);
   await click('#protect');assert.ok((await read()).vault.bag[0].locked);
   await click('#polish');assert.equal((await read()).dust,26);
   await click('[data-pane="1"]');await click('#combine');assert.equal((await read()).vault.gems[1],1);
   await click('#mount');assert.equal((await read()).vault.socket[0],1);
   await click('#unmount');assert.equal((await read()).vault.socket[0],-1);
   await snap('gems');await click('#mount');await click('[data-pane="0"]');await snap('kit');
   assert.equal(await p.isDisabled('#scrap'),true);
   await click('[data-pane="2"]');assert.ok(await p.isDisabled('[data-claim="1"]'));
   await click('#seek');assert.equal(await p.locator('.pin.active').getAttribute('data-zone'),'0');
   d=await read();await p.reload();await click('#start');assert.deepEqual(await read(),d);
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('fogport.ferry.4'))),src);
   await click('#train');assert.ok((await p.innerText('[data-school="meteor"]')).includes('1 级伤害'));await snap('bonus');
   await click('#resumeMap');await click('[data-zone="0"]');
   await click('#depart');await click('#pause');assert.ok((await p.innerText('#panel')).includes('星火陨落'));await snap('skill');
   await click('#quit');assert.deepEqual(await read(),d);
   if(w===390){
     for(let j=1;j<=3;j++){
       await fight(o,0,true,{name:'v60-rerun'+j});
       const x=await read();assert.equal(x.vault.wins[0],j);assert.equal(x.vault.bag.length,j+1);
       assert.equal(V.X.growth(x).total,2);
       if(j===3)assert.ok(x.vault.bag[0].q>=3);
       await click('#lootToBag');assert.ok((await p.innerText('.relicHead')).includes(L.title(x.vault.bag[0])));
       if(j!==3)await click('#closeKit')
     }
     await click('#putOn');await snap('farm');await click('[data-relic="2"]');await click('#scrap');await click('#scrapBack');
     assert.equal((await read()).vault.bag.length,4);await click('#scrap');await click('#scrapOk');
     assert.equal((await read()).vault.bag.length,3);const final=await read();await p.reload();await click('#start');assert.deepEqual(await read(),final)
   }
   console.log('PASS',w,'reward, gear, socket, combine, start skill, V4 and reload')
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const tests=await Promise.allSettled([check(b,390,844),check(b,1440,900),check(b,320,568)]);
 for(const t of tests)if(t.status==='rejected')errors.push(t.reason.stack);
 if(errors.length)throw Error(errors.join('\n'))
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
