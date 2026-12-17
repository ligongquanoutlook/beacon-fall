'use strict';
const {chromium,assert,V,errors,open,fight}=require('./战役测试工具.cjs');
const old=require('./历史版本/05.1_长夜航线/源码/campaign.js');
const {A,lootKit:L}=V;
async function check(b,w,h){
 const src=old.fresh();src.stars.fill(3,0,5);src.ranks.fill(1,0,5);src.nights.fill(5,0,5);src.won=5;src.parts=331;src.chips=19;src.dust=30;src.audio=false;
 const o=await open(b,w,h,875,src),{p,shot,click,read}=o;
 const tick=n=>p.evaluate(n=>{for(let j=0;j<n;j++)window.advance(100)},n);
 const snap=async label=>{
   const info=await p.evaluate(()=>['#panel','#page','body','#sanctuary','.labTabs','.astralSchools','.viewRanks','.casts'].map(s=>document.querySelector(s)).filter(el=>el&&el.clientWidth>0).map(el=>[el.id||el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]));
   console.log(w,label,info.filter(x=>x[1]||x[2]>0));
   await shot('v60-'+w+'-'+label);
   assert.ok(info.every(x=>x[1]<=2))
 };
 const by=(name,x)=>click('[data-'+name+'="'+x+'"]');
 try{
   p.setDefaultTimeout(6500);
   await snap('start');await click('#libraryHome');await click('#awakenTrial');await tick(8);await snap('fire10');
   await click('#demoHold');const f=()=>p.evaluate(()=>document.getElementById('afterRank').toDataURL().slice(-38000));
   const paused=await f();await tick(8);assert.equal(await f(),paused);await click('#demoHold');
   await by('rank',20);await tick(8);await snap('fire20');
   await by('view','arc');await tick(6);await snap('arc20');
   if(w===390||w===1440){
     await by('view','meteor');await by('mode','relic');await tick(12);await snap('sun');
     await by('mode','set');await tick(8);await snap('three');
   }
   if(w===390){
     for(const k of A.keys){
       await by('view',k);
       const variants=[];
       for(const r of [0,5,10,15,20]){
         await by('rank',r||5);await tick(({meteor:8,arc:6,post:6,main:6,siren:6,frost:9,rift:8,drone:4})[k]);
         const hash=await p.evaluate(r=>{const data=document.querySelector(r?'#afterRank':'#beforeRank').getContext('2d').getImageData(0,0,540,880).data;let hash=17;for(let i=0;i<data.length;i+=16)hash=(hash*31+data[i])>>>0;return hash},r);
         variants.push(hash);
       }
       assert.equal(new Set(variants).size,5,k+' needs visual distinction '+variants);
       if(A.families.includes(k))for(const opt of ['1','2','set','relic','mine']){
         await by('mode',opt);await tick(k==='drone'?8:k==='siren'?8:12);
         if(opt==='relic'&&['frost','rift','siren','drone'].includes(k))await snap(k)
       }
     }
   }
   assert.deepEqual(await read(),src);
   await click('#exitDemo');await click('#start');await click('#train');await snap('points');
   await by('peek','meteor');await tick(8);await click('#exitDemo');
   for(let j=0;j<10;j++)await by('add','meteor');
   assert.equal((await read()).spec.meteor,10);
   await click('#sanctum');await by('rune',2);await click('#bindIdol');await p.waitForSelector('#toast',{state:'hidden'});await snap('rune');
   assert.deepEqual((await read()).attune,{runes:[2,0,0,0,0,0],relic:0});
   await click('#seeBound');await tick(12);assert.ok((await p.innerText('.previewText')).includes('熔日之心'));
   await click('#exitDemo');await click('#astTrain');await by('take','meteor');
   await click('#sanctum');assert.ok(await p.isDisabled('[data-rune="2"]'));assert.ok((await p.innerText('#sanctuary')).includes('休眠'));
   await click('#growth');await by('add','meteor');await click('#sanctum');assert.ok((await p.innerText('#sanctuary')).includes('已启用'));
   await click('#outfits');await by('type',0);await by('claim',1);await click('#putOn');
   await by('pane',2);await by('claim',5);await click('#putOn');await snap('outfit');
   await click('#setHint');assert.ok((await p.innerText('#sanctuary')).includes('2 / 3'));
   const d=await read();assert.deepEqual(V.parse(JSON.stringify(d)),d);assert.equal(d.parts,331);
   await p.reload();await click('#start');await click('#depart');await click('#pause');
   const t=await p.innerText('#panel');for(const note of ['苍焰','裂星','两件套','熔日之心'])assert.ok(t.includes(note),note);
   await snap('loadout');await click('#quit');assert.deepEqual(await read(),d);
   if(w===390){
     await fight(o,5,true,{name:'v60-runic',order:['星火陨落','能量增幅','连锁电弧','超频']});
     const e=await read();assert.deepEqual(e.attune,d.attune);assert.equal(V.progress(e),6);assert.equal(e.vault.wins[5],1)
   }
   console.log('PASS',w,'preview, V5.1, rune, relic, dormant, set, reload')
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const tests=await Promise.allSettled([check(b,390,844),check(b,1440,900),check(b,320,568)]);
 for(const t of tests)if(t.status==='rejected')errors.push(t.reason.stack);
 if(errors.length)throw Error(errors.slice(-5).join('\n'))
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
