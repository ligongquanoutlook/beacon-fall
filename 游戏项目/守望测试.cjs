'use strict';
const {chromium,assert,V,errors,open}=require('./战役测试工具.cjs');
const old=require('./历史版本/06.0_星痕觉醒/源码/campaign.js');
function preset(){
  const d=old.fresh();d.stars.fill(3,0,35);d.ranks.fill(1,0,35);d.nights.fill(5,0,35);d.won=35;
  d.staff=[0,1,2,3,4,5];d.team=[4,1];d.audio=false;d.parts=1072;d.chips=47;d.up.post=6;d.up.wall=4;
  d.up.power=5;d.spec.main=20;d.spec.post=10;d.spec.arc=15;d.spec.meteor=15;d.mod=5;d.quality[5]=4;
  for(const [i,k] of [25,30,35].entries()){
    const p=old.lootKit.claim(d,k,[1,0,3][i],()=>.7);
    old.lootKit.wear(d.vault,p.id);old.lootKit.mount(d.vault,p.slot,p.school*5+(i===0?1:2))
  }
  return d
}
async function check(b,w,h){
  const d=preset(),o=await open(b,w,h,977,d),{p,click,read,shot}=o;
  const tick=(n,ms=100)=>p.evaluate(({n,ms})=>{for(let j=0;j<n;j++)window.advance(ms)},{n,ms});
  const snap=async name=>{
    await shot('v90-reg-reg-'+w+'-'+name);
    const dims=await p.evaluate(()=>['#panel','#page','body','.crewRoom','.armourRow','#crewRange','.faces','.crewCalls','.regionLedger'].map(s=>document.querySelector(s)).filter(el=>el&&el.clientWidth).map(el=>[el.id||el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]));
    console.log(w,name,dims.filter(q=>q[1]>0||q[2]>0));
    assert.ok(dims.every(t=>t[1]<=2));assert.deepEqual(errors,[])
  };
  const by=(k,i)=>click('[data-'+k+'="'+i+'"]');
  try{
    p.setDefaultTimeout(7000);assert.equal(await p.textContent('.story small'),'V19.3');
    await click('#seeHero');await snap('captain');
    await click('#sortie');await tick(12);await snap('demo');
    await click('#stopCrew');const still=()=>p.evaluate(()=>document.getElementById('newCrew').toDataURL().slice(-13000));
    const paused=await still();await tick(3);assert.equal(await still(),paused);await click('#stopCrew');
    if(w===390){
      const all=[];
      for(let i=0;i<6;i++){
        await by('unit',i);await tick(5);all.push(await still());await tick(23)
      }
      assert.equal(new Set(all).size,6);
      for(let i=0;i<10;i++){
        await p.selectOption('#region',String(i));
        await p.selectOption('#word',String(i%6));await tick(12);
        if([2,5,6,9].includes(i))await snap('sea'+i)
      }
      for(const step of [1,2,3]){await by('step',step);await p.selectOption('#coreTrial',String(step-1));await tick(13)}
    }
    await click('#exitCrew');assert.deepEqual(await read(),d);
    await by('crew',1);await click('#lead');
    const r=await read();assert.deepEqual(r.team,[1,4]);assert.deepEqual(r.vault,d.vault);assert.deepEqual(r.watch,V.W.fresh());
    await by('armour',0);await snap('word');assert.ok(await p.isVisible('.oathWord'));
    await click('#heroHop');await click('#heroTowers');await snap('fort');
    await by('tab',4);await by('op','king');await snap('king');
    await by('region',9);assert.ok(await p.isDisabled('#specialStart'));
    await by('region',0);await by('op','depth');await snap('depth');
    await click('#specialStart');await tick(18);await snap('battle');
    if(await p.isVisible('.pick')){await p.waitForTimeout(190);await click('.pick')}
    await click('#pause');await click('#quit');await click('#next');
    assert.ok(await p.isVisible('[data-op=depth][aria-pressed=true]'));
    await p.reload();await click('#seeHero');assert.deepEqual((await read()).team,[1,4]);assert.deepEqual(errors,[]);
    console.log('PASS',w,'V6.0 roster, preview, gear, towers, chapter locks, withdraw and reload');
  }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{for(const s of [[390,844],[1440,900],[320,568],[812,375]])await check(b,...s)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
