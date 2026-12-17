'use strict';
const {open,fight,chromium,V,assert,errors}=require('./战役测试工具.cjs');
const {equipped}=require('./深渊战役.cjs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
   const d=equipped(19,5);d.watch.kings[3]=0;delete d.vault.keepsake;d.audio=true;
   const o=await open(b,390,844,875,d,process.argv.includes('--live')),{p,click,shot,read}=o;
   await p.evaluate(()=>window.noShield=true);
   await click('#abyssHome');assert.ok(await p.isDisabled('#wearCurio'));
   const after=await fight(o,19,true,{name:'v140-390-first',deep:true,order:['深海共振','应急加固','连锁电弧','能量增幅','超频']});
   assert.equal(after.abyss[9],3);assert.equal(V.B.rank(after,3),1);assert.equal(after.watch.kings[3],0);
   assert.match(await p.innerText('#curioDrop'),/烬火龙鳞/);await click('.resultstats summary');const result=await p.innerText('.resultstats');
   assert.match(result,/鸣笛 [1-9]/);assert.match(result,/返潮回响 · 传说 ×[1-9]/);assert.ok(!await p.isVisible('#warning'));
   await shot('v140-390-report');await click('#curioDrop');await click('#wearCurio');
   assert.equal((await read()).vault.keepsake,3);await p.reload();await click('#abyssHome');
   assert.equal(await p.getAttribute('[data-deep="2"]','aria-pressed'),'true');assert.equal(await p.innerText('#wearCurio'),'卸下');
   assert.deepEqual(errors,[]);console.log('PASS automatic foghorn, no shield pressed, first relic and next layer',result.slice(0,108));await p.close()
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
