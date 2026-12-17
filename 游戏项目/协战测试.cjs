'use strict';
const {chromium,assert,V,errors,open}=require('./战役测试工具.cjs');
const old=require('./历史版本/07.0_英雄守望/源码/campaign.js');
const {save}=require('./守望校验.cjs');
function previous(){
 const {pact,...d}=save(35,true);
 d.watch.service=[12,2,6,9,48,46];d.team=[4,5];
 return old.parse(JSON.stringify(d))
}
async function test(b,w,h){
 const d=previous(),o=await open(b,w,h,875,d),{p,click,read,shot}=o;
 p.setDefaultTimeout(7000);
 const tick=n=>p.evaluate(n=>{for(let j=0;j<n;j++)window.advance(100)},n);
 const by=(k,v)=>click('[data-'+k+'="'+v+'"]');
 const snap=async n=>{
   await shot('v100-reg-'+w+'-'+n);
   const overflow=await p.evaluate(()=>['body','#panel','#page','.crewRoom','.crewStars','.personalItem','.duoControls','.dossier','.studyTabs','.studyLine','.duoSwitch'].flatMap(k=>Array.from(document.querySelectorAll(k),t=>[k,t.scrollWidth-t.clientWidth])).filter(i=>i[1]>2));
   assert.deepEqual(overflow,[]);assert.deepEqual(errors,[])
 };
 const view=()=>p.evaluate(()=>document.getElementById('duoField').toDataURL().slice(-24000));
 try{
  assert.equal(await p.textContent('.story small'),'V19.3');
  await snap('home');await click('#libraryHome');await click('[data-section="2"]');await click('#pairTrial');await tick(15);await snap('quick');await click('#exitDuo');
  if(w===390){
    await click('#libraryHome');await click('#seeFusion');
    for(const k of Object.keys(V.fusions)){await by('path',k);await tick(8);await snap('fusion-'+k)}
    await click('#dismiss')
  }
  assert.deepEqual(await read(),d);
  await click('#seeHero');await by('study',1);
  assert.ok((await p.textContent('#levelCard')).includes('× 35'));
  await by('teach','read');let now=await read();
  assert.equal(now.pact.books,34);assert.equal(now.pact.xp[4],4850);
  assert.equal(await p.isDisabled('[data-teach=b]'),true);
  for(let j=1;j<=5;j++){await by('teach','star');assert.equal(await p.locator('.crewStars .on').count(),j)}
  await by('teach','a');await by('teach','b');
  assert.equal((await read()).pact.trinkets[4],2);
  await snap('stars');
  await by('crew',5);for(let j=1;j<=5;j++)await by('teach','star');
  await by('teach','a');await by('study',2);await by('mate',4);await snap('pair');
  const snapshot=await read();
  await click('#peekDuo');await tick(15);await snap('max');
  assert.match(await p.textContent('#duoStage'),/45%/);
  await click('#holdDuo');const still=await view();await tick(3);assert.ok(await view()===still);
  await click('#holdDuo');await by('scale','base');await tick(15);
  assert.match(await p.textContent('#duoStage'),/0%/);assert.ok(await view()!==still);
  await snap('base');await by('scale','own');await tick(15);assert.match(await p.textContent('#duoStage'),/45%/);
  await by('scale','max');await click('#monster');await tick(10);assert.match(await p.textContent('#duoStage'),/Ⅱ/);await tick(19);
  assert.match(await p.textContent('#duoStage'),/Ⅲ/);await snap('giant');
  await click('#resetDuo');await tick(7);await click('#monster');
  if(w===390){
    for(const q of V.P.pairs){
      for(const i of [0,1])await p.selectOption('#actor'+i,q.key[i]);
      await tick(15);
      assert.ok((await p.textContent('.duoOverlay')).includes(q.name));
      if(['01','12','34','35','25'].includes(q.key))await snap('link'+q.key)
    }
    await p.selectOption('#actor0','3');await p.selectOption('#actor1','5');
    await p.evaluate(()=>{
      const original=Harbor.Game.prototype.emit;
      window.chase=[];
      Harbor.Game.prototype.emit=function(name,data){
        if(name==='duet')window.chase.push([data.q.key,!!data.z.monarch]);
        return original.apply(this,arguments)
      };
      window.resetProbe=()=>{Harbor.Game.prototype.emit=original}
    });
    await click('#monster');for(let j=0;j<10;j++){
      await p.selectOption('#duoRegion',''+j);await tick(29);
      assert.match(await p.textContent('#duoStage'),/Ⅲ/);
    }
    assert.deepEqual(await p.evaluate(()=>{window.resetProbe();return window.chase}),Array.from({length:10},()=>['35',true]));
  }
  await click('#exitDuo');assert.deepEqual(await read(),snapshot);
  await click('#makeDuo');now=await read();assert.deepEqual(now.team,[5,4]);
  assert.deepEqual(now.vault,d.vault);assert.deepEqual(now.watch,d.watch);
  await p.reload();await click('#seeHero');await by('study',1);
  assert.ok(await p.isDisabled('[data-teach=star]'));assert.deepEqual(await read(),now);
  await by('tab',4);await by('op','king');await by('region',9);await click('#trialGiant');await tick(7);
  await snap('last');await click('#exitDuo');assert.deepEqual(await read(),now);
  await by('region',0);await click('#specialStart');await tick(35);
  if(await p.isVisible('.pick')){await p.waitForTimeout(200);await click('.pick');await tick(10)}
  await snap('fight');assert.ok(await p.isVisible('#bondHud'));await click('#pause');await snap('pause');
  assert.match(await p.textContent('#panel'),/超新星/);assert.deepEqual(errors,[]);
  console.log('PASS',w,'V7 migration, 10 stars, swaps, trial playback, roster, portrait, giant phases, battle')
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{for(const s of [[390,844],[1440,900],[320,568],[812,375]])await test(b,...s)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
