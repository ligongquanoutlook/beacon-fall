'use strict';
const {open,chromium,assert,errors,V}=require('./战役测试工具.cjs'),{save}=require('./守望校验.cjs'),L=V.lootKit,B=V.B;
const live=process.argv.includes('--live'),sizes=process.argv.includes('--smoke')?[[390,844]]:[[390,844],[320,568],[812,375],[1440,960]];
function base(){
 const d=save(20),v=d.vault;d.audio=true;d.dust=1982;d.parts=13005;d.chips=1321;
 d.ranks.fill(3,0,20);d.watch.kings[3]=1;
 for(let j=0;j<2;j++)L.gear(v,3,j+1,()=>.15,j);
 for(let slot=2;slot>=0;slot--){const a=L.gear(v,slot===0?3:4,0,()=>.41,slot);a.rank=3;L.wear(v,a.id)}
 d.abyss=Array(30).fill(0);d.abyss[9]=3;
 return V.parse(JSON.stringify(d))
}
async function run(b,w,h){
 const d=base(),o=await open(b,w,h,875,d,live),{p,click,shot,read}=o;
 const step=n=>p.evaluate(n=>{for(let j=0;j<n;j++)advance(100)},n);
 async function snap(tag,saveAll=false){
   if(w===390||saveAll)await shot('v140-'+w+'-'+tag);
   const bad=await p.evaluate(()=>['body','.intro .story','#page','.capbar','#panel','.trench','.deepShelf','.mythLink','#locker','.seaCollection','.deepSteps','.mutModes button','.seaItem','#materials','#horn','.raidTabs button'].flatMap(sel=>[...document.querySelectorAll(sel)].filter(e=>e.scrollWidth>e.clientWidth+3).map(e=>[sel,e.clientWidth,e.scrollWidth])));
   if(bad.length)console.log('WIDE',tag,w,bad);assert.deepEqual(errors,[]);
   if(!process.argv.includes('--inspect'))assert.deepEqual(bad,[],tag)
 }
 try{
   p.setDefaultTimeout(6200);
   await snap('home',true);assert.equal(await p.textContent('.story small'),'V19.3');
   if(w===390){
     const probe=await p.evaluate(()=>{
       const cv=document.createElement('canvas');cv.width=480;cv.height=854;cv.id='field';
       const ctx=cv.getContext('2d'),limits=[],dashes=[];
       const clip=ctx.clip.bind(ctx),dash=ctx.setLineDash.bind(ctx);
       ctx.clip=(...a)=>{limits.push(1);clip(...a)};
       ctx.setLineDash=(a)=>{dashes.push(a.join());dash(a)};
       const g=new Harbor.Game(210,true,0,Voyage.fresh()),art=HarborArt.init(cv);
       g.foes=[];g.spawnGroup('ww');
       const [a,z]=g.foes;
       a.y=Harbor.LINE-12;z.y=Harbor.LINE+12;
       for(const f of [a,z]){f.x=f.base=240;f.hp=f.max=1e6}
       const read=()=>ctx.getImageData(174,95,132,48).data;
       art.draw(g,0);const plain=read();
       g.zone('rift',z,104,3,55);g.fields[0].tick=0;g.fieldsStep(.18);
       art.draw(g,0);const lit=read();
       let changed=0;
       for(let i=0;i<lit.length;i+=4)if(Math.abs(lit[i+3]-plain[i+3])>10)changed++;
       return {changed,entryHP:a.hp,hitHP:z.hp,limits,dashes,ratio:(Harbor.LINE-Harbor.ENTRY)/(Harbor.GATE-Harbor.ENTRY)}
     });
     assert.equal(probe.ratio,.1);assert.equal(probe.entryHP,1e6);assert.ok(probe.hitHP<1e6);
     assert.ok(probe.changed>3200);assert.ok(!probe.dashes.includes('10,9'));console.log('PASS area crosses invisible boundary',probe)
   }
   await click('#abyssHome');await snap('deep',true);
   for(let j=0;j<10;j++){
     await click('[data-curio="'+j+'"]');
     assert.match(await p.innerText('.seaItem'),new RegExp(B.relics[j].name));
     if(j>3)assert.ok(await p.isDisabled('#wearCurio'))
   }
   await click('[data-curio="3"]');await click('[data-deep="1"]');await click('#wearCurio');
   assert.equal((await read()).vault.keepsake,3);await snap('worn');
   await click('#deepSweep');const swept=await read();
   assert.equal(swept.vault.wins[19],1);assert.equal(swept.won,d.won+1);assert.equal(await p.locator('.drop').count(),3);
   await click('#closeSweep');await click('#mythTrial');
   for(let j=0;j<6;j++){
     await click('[data-mut="'+j+'"]');await step([16,12,6,8,12,14][j]);await snap(L.family[j]);
     assert.equal(await p.getAttribute('[data-form="5"]','aria-pressed'),'true');
     await step(20);assert.match(await p.innerText('#morphCount'),/追加命中 [1-9]/)
   }
   await click('#exitMut');assert.deepEqual(await read(),swept);
   await click('#deepBag');await click('[data-relic="5"]');await click('#ascendGear');
   await click('[data-fodder="1"]');await click('[data-fodder="2"]');assert.match(await p.innerText('.alloyNew'),/→.*%/);
   await snap('alloy',true);await click('#backAlloy');assert.deepEqual(await read(),swept);
   await click('#ascendGear');await click('[data-fodder="1"]');await click('[data-fodder="2"]');await click('#makeAlloy');
   const a=await read();assert.equal(a.parts,swept.parts-240);assert.equal(a.vault.bag.length,4);assert.equal(L.locate(a.vault,5).q,4);
   await snap('promoted');await p.reload();await click('#abyssHome');await click('[data-deep="1"]');await click('#deepStart');
   await step(15);await snap('battle',true);
   for(let i=0;i<16&&await p.isDisabled('#horn');i++)await step(1);
   await click('#horn');await step(4);await snap('shelter');assert.ok(await p.isDisabled('#horn'));assert.match(await p.innerText('#blow'),/免伤/);
   await click('#pause');await snap('paused');await click('#restart');assert.equal(await p.textContent('#blow'),'潮盾 ×1');
   await step(14);await click('#pause');await click('#quit');assert.ok(await p.isVisible('.trench'));
   assert.deepEqual(await read(),a);console.log('PASS',w,h,'deep, relics, three-star sweep, second forms, promote, reload, ward, retry')
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const [w,h] of sizes)await run(b,w,h);
  const {p,click,read}=await open(b,390,844,875,V.fresh(),live);
  await click('#abyssHome');assert.ok(await p.isDisabled('#deepSweep'));await click('#deepStart');assert.ok(await p.isDisabled('#depart'));assert.equal((await read()).won,0);
  await p.close();assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
