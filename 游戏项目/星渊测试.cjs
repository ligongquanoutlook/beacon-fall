'use strict';
const {open,chromium,V,assert,errors}=require('./战役测试工具.cjs');
const {save}=require('./守望校验.cjs'),H=require('./源码/engine'),L=V.lootKit;
const live=process.argv.includes('--live'),smoke=process.argv.includes('--smoke');
async function check(b,w,h){
 const d=save(20);d.ranks[19]=3;d.pact.xp[4]=V.P.limit;d.pact.stars[4]=5;d.team=[4,1];
 d.vault.gems=Array.from({length:30},(_,j)=>j%4+1);
 const obj=L.gear(d.vault,4,4,()=>.4,0);L.wear(d.vault,obj.id);
 const {p,click,read,shot}=await open(b,w,h,875,V.parse(JSON.stringify(d)),live);
 const tick=n=>p.evaluate(n=>{for(let i=0;i<n;i++)advance(95)},n);
 const press=(key,id)=>click('[data-'+key+'="'+id+'"]');
 const snap=async(name,all=false)=>{
  if(w===390||all)await shot('v160-'+w+'-'+name);
  const bad=await p.evaluate(()=>[...document.querySelectorAll('body,#home,.story,.mainDeck,#panel,#library,#libResult,.libGrid,.libLink,.libTiles button,.libLevels button,.libActions button,.pathTabs button,.pathConfig,.pathMain,.mutTabs button,.tabs,.libNav button,#page,.astralSchools,.climateStrip,.legendTag,.pick,.line1,.kitentry')].filter(o=>o.clientWidth>0&&o.scrollWidth>o.clientWidth+3).map(o=>[o.id||o.className,o.scrollWidth,o.clientWidth]));
  assert.deepEqual(bad,[],name+JSON.stringify(bad));assert.deepEqual(errors,[])
 };
 p.setDefaultTimeout(5500);
 try{
  await snap('home',true);assert.equal(await p.textContent('.story small'),'V19.3');
  await click('#riftDemo');await tick(10);await snap('rift',true);await click('#exitTide');
  await click('#libraryHome');await snap('skills',true);await press('family',4);await press('lv',3);await snap('tier3');
  await press('lv',6);await snap('tier6');await click('#labBranch');await tick(10);await snap('branch',true);
  assert.equal(await p.getAttribute('[data-fork="4"]','aria-pressed'),'true');
  await press('branch',1);await click('#tryLegend');await tick(12);await snap('legend');
  await click('#applyPath');assert.deepEqual((await read()).currents,[0,1,0]);
  await p.reload();await click('#libraryHome');await p.fill('#seek','黑洞');assert.equal(await p.locator('[data-family]').count(),1);
  await press('lv',3);assert.ok((await p.innerText('.libFocus')).includes('坠星奇点'));
  await p.fill('#seek','宝石');await snap('search');await click('#gemIndex');await snap('gem');
  assert.equal(await p.getAttribute('[data-pane="1"]','aria-pressed'),'true');
  assert.equal(await p.locator('.gemGrid .faceted').count(),30);
  await press('gem',4);await snap('facets');
  await click('#labFind');await snap('gear',true);await p.fill('#seek','神器');await click('#idolIndex');await snap('idol');
  assert.ok(await p.isVisible('#bindIdol'));await click('#back');
  await click('#gearHome');await click('#bagIndex');await snap('equipped');assert.match(await p.innerText('.legendTag'),/双生引力/);
  await click('#back');await click('#seeHero');await snap('hero',true);assert.ok(await p.isVisible('.starSkin2'));
  await click('#back');await click('#libraryHome');await press('section',2);await click('#trainCrew');await snap('stars');await click('#back');
  if(w===390&&!smoke){
    await click('#libraryHome');await click('#pathTrial');
    for(let i=0;i<6;i++){
      await press('fork',i);
      for(let branch=0;branch<2;branch++){
        await press('branch',branch);
        for(let n=1;n<=6;n++){
          await press('testlevel',n);await tick(10);assert.deepEqual(errors,[]);
          if(i===1&&branch===0&&n===6)await snap('lightning')
        }
      }
    }
    await click('#exitPath');assert.deepEqual((await read()).currents,[0,1,0])
  }
  await click('#start');await snap('map');await click('#depart');
  for(let j=0;j<30&&!await p.isVisible('.pick');j++)await tick(8);
  await snap('choice',true);assert.equal(await p.locator('.pick .crest .orb').count(),3);
  await click('#pathChoice');await press('fork',4);assert.equal(await p.getAttribute('[data-branch="1"]','aria-pressed'),'true');
  await press('branch',0);await click('#applyPath');await click('[data-card="0"]');await tick(6);await snap('combat');
  await click('[data-learned="rift"]');assert.equal(await p.locator('[data-ability="rift"] .currentSkill').count(),1);
  await snap('tooltip');await click('#dismiss');assert.equal(await p.getAttribute('#panel','class'),'pause');
  assert.deepEqual((await read()).currents,[0,1,0]);assert.deepEqual(errors,[]);
  console.log('PASS',w,h,'home, catalogue, six levels, preview, save, search, equipment, heroes, climate, battle override')
 }catch(e){await shot('v160-'+w+'-failure');console.log('page',p.url().slice(-53),errors,(await p.locator('body').innerText()).slice(-290));throw e}
 finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{for(const [w,h] of smoke?[[390,844]]:[[390,844],[320,568],[812,375],[1440,960]])await check(b,w,h)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
