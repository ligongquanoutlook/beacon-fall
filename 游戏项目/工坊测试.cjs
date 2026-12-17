'use strict';
const {open,fight,chromium,assert,errors,V}=require('./战役测试工具.cjs'),{save}=require('./守望校验.cjs');
const live=process.argv.includes('--live'),L=V.lootKit;
async function test(b,w,h){
 const d=save(5,true);d.audio=true;d.vault.wins[4]=3;d.dust=50;d.vault.gems[1]=3;L.mount(d.vault,0,1);
 const {p,click,shot,read}=await open(b,w,h,875,d,live);
 const snap=async label=>{
   if(w===390||['plans','seals','roll'].includes(label))await shot('v120-'+w+'-'+label);
   const bad=await p.evaluate(()=>['body','.story','#panel','#page','#forgeBody','.forgeHero','.affixLine','.forgeKinds button','.sealGrid button','.rankPair','.rankLink','.relicButtons button','.lockerTools','.forgeOps button','.planKit>span','.sealDetail'].flatMap(s=>[...document.querySelectorAll(s)].filter(a=>a.scrollWidth>a.clientWidth+2).map(a=>[s,a.scrollWidth-a.clientWidth])));
   assert.deepEqual(bad,[],label+' '+JSON.stringify(bad));assert.deepEqual(errors,[])
 };
 p.setDefaultTimeout(5600);
 try{
   assert.equal(await p.innerText('.story small'),'V19.3');await snap('home');
   await click('#gearHome');await click('#forgeHome');await p.waitForSelector('#writePlan');await click('#toGear');
   await click('[data-pane="0"]');await click('[data-seat="0"]');await snap('gear');await click('#reforge');
   assert.equal(await p.innerText('#wash'),'首次免费洗练');
   await click('[data-pin="0"]');await click('[data-aim="pyro"]');await snap('temper');
   await click('#wash');await snap('roll');
   const pending=await read();assert.equal(pending.dust,50);assert.equal(pending.vault.refit.lines[1][0],'pyro');
   await p.reload();await click('#start');await click('#vaultOpen');await click('[data-pane="0"]');
   assert.equal(await p.innerText('#reforge'),'待确认');await click('#reforge');
   await click('#acceptNew');let data=await read();assert.deepEqual(L.locate(data.vault,1).lines,pending.vault.refit.lines);
   await click('[data-aim="volt"]');assert.match(await p.innerText('#wash'),/16 星砂/);
   await click('#wash');await click('#keepOld');data=await read();assert.equal(data.dust,34);
   assert.deepEqual(L.locate(data.vault,1).lines,pending.vault.refit.lines);
   await click('#forgeExit');await click('#vaultSeals');await click('[data-seal="0"]');await click('#wearSeal');
   assert.equal((await read()).vault.seal,0);await snap('seals');
   await click('[data-seal="9"]');assert.ok(await p.isDisabled('#wearSeal'));await click('[data-seal="0"]');
   await click('#toPlans');await click('#writePlan');await p.fill('#planName','潮汐火雨');await click('#savePlan');
   assert.equal((await read()).vault.plans[0].name,'潮汐火雨');await snap('plans');
   await click('#forgeExit');await click('#putOn');
   assert.ok(await p.isDisabled('#scrap'));assert.equal((await read()).vault.socket[0],-1);
   await click('#vaultPlans');await click('[data-plan="1"]');await click('#writePlan');await click('#savePlan');
   await click('[data-plan="0"]');await click('#usePlan');
   data=await read();assert.deepEqual(data.vault.worn,d.vault.worn);assert.deepEqual(data.vault.gems,d.vault.gems);assert.equal(data.vault.socket[0],1);
   await click('#toSeals');await click('[data-seal="0"]');await click('#huntSeal');await snap('map');await click('#mapSeal');await click('#forgeExit');
   await click('#sweep');assert.match(await p.innerText('.sealPrize'),/潮汐壁垒.*印记 \+1/);await snap('sweep');
   assert.equal((await read()).vault.wins[4],4);await click('#closeSweep');await click('#quickPlans');
   assert.ok(await p.isDisabled('#usePlan'));assert.match(await p.innerText('#forgeBody'),/潮汐壁垒 2 阶/);
   await click('#forgeExit');await click('#depart');await p.evaluate(()=>{for(let i=0;i<5;i++)advance(80)});await snap('combat');
   console.log('PASS',w,h,'refit, persistence, plans, gem, sweep, rank and seal activation');
 }finally{await p.close()}
}
async function trial(b){
 const d=save(20,true),v=d.vault;d.audio=true;v.wins[19]=10;
 const lens=L.gear(v,4,0,()=>.52,0);lens.lines=[['meteor',14],['pyro',10],['volt',12]];L.wear(v,lens.id);
 const o=await open(b,390,844,875,d,live),{p,click,shot}=o;
 try{
   await click('#gearHome');await click('#forgeHome');await click('#toSeals');await click('[data-seal="3"]');await click('#wearSeal');await shot('v120-390-ember');
   await click('#huntSeal');
   const after=await fight(o,19,true,{name:'v120-390-fire',order:['星火陨落','连锁电弧','超频','能量增幅','余震']});
   assert.equal(after.vault.seal,3);assert.equal(after.vault.wins[19],11);
   await click('.resultstats summary');const stats=await p.innerText('.gains');
   assert.match(stats,/不灭余烬 3 阶 · 触发 [1-9]/);assert.match(stats,/火焰穿透 .*生效 [1-9]/);
   await shot('v120-390-report');console.log('PASS 20/15',stats.split('\n').slice(0,3));assert.deepEqual(errors,[])
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  await trial(b);
  for(const [w,h] of [[390,844],[320,568],[812,375],[1440,960]])await test(b,w,h);
  const {p,click,read}=await open(b,360,720,91,V.fresh(),live);
  await click('#gearHome');await click('#forgeHome');await click('#writePlan');await click('#savePlan');assert.deepEqual((await read()).vault.plans[0].worn,[0,0,0]);
  await click('#toSeals');assert.ok(await p.isDisabled('#wearSeal'));await p.close();
  assert.deepEqual(errors,[]);console.log('PASS new players, no script errors or external network')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
