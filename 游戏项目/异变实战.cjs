const {open,fight,chromium,V,assert,errors}=require('./战役测试工具.cjs');
const {save}=require('./守望校验.cjs'),L=V.lootKit;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
   const d=save(20),v=d.vault;d.audio=true;v.wins[19]=10;
   for(const slot of [0,1,2]){
     const o=L.gear(v,4,0,()=>.52,slot);o.rank=3;L.wear(v,o.id)
   }
   const o=await open(b,390,844,875,d,process.argv.includes('--live')),{p,click,shot,read}=o;
   await click('#gearHome');await click('#forgeHome');await click('#toSeals');await click('[data-seal="3"]');await click('#wearSeal');await click('#huntSeal');
   const after=await fight(o,19,true,{name:'v130-390-battle',order:['星火陨落','连锁电弧','超频','能量增幅','余震']});
   assert.equal(after.vault.wins[19],11);assert.equal(after.vault.seal,3);
   await click('.resultstats summary');const stats=await p.innerText('.gains');
   assert.match(stats,/熔火裂峰 · 传说 ×[1-9].*觉醒 ×[1-9].*追加伤害 [1-9]/);
   assert.match(stats,/不灭余烬 3 阶 · 触发 [1-9]/);
   await shot('v130-390-report');
   await p.reload();const worn=L.M.read((await read()).vault)[0];assert.equal(worn.tier,3);assert.ok(worn.gold);
   assert.deepEqual(errors,[]);console.log('PASS 20/15',stats.split('\n').slice(0,2));await p.close()
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
