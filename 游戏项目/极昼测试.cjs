'use strict';
const {chromium,errors,open,V,assert}=require('./战役测试工具.cjs'),{save}=require('./守望校验.cjs');
const live=process.argv.includes('--live'),L=V.lootKit;
async function check(b,w,h){
 const d=save(20);d.currents=[1,1,1];d.audio=false;
 const equip=(school,slot)=>L.gear(d.vault,4,school,()=>.32,slot);
 d.vault=V.fresh().vault;
 const extra=equip(4,0);
 for(let i=0;i<3;i++)L.wear(d.vault,equip(0,i).id);
 d.vault.gems[4]=1;L.mount(d.vault,0,4);
 const {p,click,read,shot}=await open(b,w,h,4417,d,live);
 const advance=n=>p.evaluate(n=>{for(let i=0;i<n;i++)window.advance(95)},n);
 const snap=async name=>{
   await shot('v180-'+w+'-'+name);
   const bad=await p.evaluate(()=>[...document.querySelectorAll('body,#system,.systems,#home,.intro .story,.labHome,.labHome button,#panel,#pathView,.pathConfig,.novaGrid button,.libGrid,#page,#locker,.deltaCompare,.packItem,.relicHead,.slots,.statLines')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+4).map(v=>[v.id||v.className,v.scrollWidth,v.clientWidth]));
   assert.deepEqual(bad,[],name+JSON.stringify(bad));assert.deepEqual(errors,[])
 };
 try{
   assert.equal(await p.textContent('.story small'),'V19.3');const orig=await read();
   await snap('home');await click('#deskSave');await click('#dismiss');await click('#back');
   await click('#videoOptions');await click('[data-gfx="2"]');await click('[data-visual="shake"]');await click('[data-visual="light"]');await snap('settings');await click('#exitVideo');await p.reload();
   await click('#videoOptions');assert.equal(await p.getAttribute('[data-gfx="2"]','aria-pressed'),'true');await click('[data-gfx="0"]');await click('[data-visual="light"]');await click('#exitVideo');
   await click('#novaHome');await advance(7);await snap('low');await click('#exitNova');
   await click('#videoOptions');await click('[data-gfx="2"]');await click('#exitVideo');
   await click('#novaHome');
   for(let i=0;i<6;i++){
     await click('[data-nova="'+i+'"]');await advance([7,8,10,6,11,7][i]);
     if(w===390||i===2)await snap('super'+i);
     const hits=await p.innerText('#polarHits');assert.ok(/[1-9]/.test(hits),i+' '+hits);
     await click('#novaWait');await advance(9);assert.equal(await p.innerText('#polarHits'),hits);
     await click('#novaAgain');await advance(24);
   }
   await click('#exitNova');await click('#libraryHome');await p.fill('#seek','雷暴黑洞');await click('#novaIndex');
   assert.ok(await p.isVisible('[data-nova="3"][aria-pressed=true]'));await click('#exitNova');assert.deepEqual(await read(),orig);
   await click('#gearHome');await click('#bagIndex');await click('[data-relic="'+extra.id+'"]');await snap('gear');assert.equal(await p.locator('.deltaCompare').count(),1);assert.match(await p.innerText('.deltaCompare'),/失去/);
   assert.ok(await p.isVisible('.insetGem'));
   await click('#putOn');await snap('equip');assert.equal(await p.locator('.deltaCompare').count(),0);assert.equal((await read()).vault.socket[0],4);
   await click('#back');await click('#deskSave');await p.setInputFiles('#saveFile',{name:'存档.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(V.fresh()))});
   await click('#accept');assert.equal((await read()).currents,undefined);assert.deepEqual(errors,[]);
   console.log('PASS',w,h,'six combos, settings, search, save isolation, gear, archive');
 }catch(e){await shot('v180-'+w+'-error');console.log(errors,(await p.innerText('body')).slice(-230));throw e}finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{for(const [w,h] of [[390,844],[320,568],[812,375],[1440,960]])await check(b,w,h)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
