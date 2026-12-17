const {chromium,assert,V,errors,open,fight}=require('./战役测试工具.cjs');
const old=require('./历史版本/04.2_火雨雷暴/源码/campaign.js');
const X=V.X;
function profile(lib,n){
 const d=lib.fresh();d.audio=false;d.parts=2000;d.chips=150;d.stars.fill(3,0,n);d.records.fill(411,0,n);
 d.ranks.fill(1,0,n);d.nights.fill(5,0,n);d.won=n;d.staff=[0,1,2,3,4,5];d.team=[4,1];d.mod=5;d.quality=[1,2,3,2,2,4];
 d.tower=2;for(const k in d.up)d.up[k]=6;
 return d
}
async function inspect(b,width,height){
 const legacy=profile(old,5);
 const o=await open(b,width,height,875,legacy),{p,click,shot,read}=o;
 const capture=key=>shot('v60-'+width+'-'+key);
 const place=()=>p.locator('.pin.active').getAttribute('data-zone');
 const fits=async label=>{
   const sizes=await p.evaluate(()=>{const q=document.getElementById('page'),b=document.getElementById('depart');return [q.clientWidth,q.scrollWidth,q.clientHeight,q.scrollHeight,b?Math.round(b.getBoundingClientRect().bottom):0]});
   assert.equal(sizes[0],sizes[1],label);console.log(width,label,sizes)
 };
 try{
   await click('#start');assert.equal(await place(),'5');
   assert.equal(await read(),null);await capture('map');await fits('chapter 2');
   await click('#chooseChapter');assert.equal(await p.locator('[data-chapter]').count(),10);await capture('all');
   await click('[data-chapter="9"]');await click('[data-zone="49"]');
   assert.equal(await place(),'49');assert.ok(await p.isDisabled('#depart'));await capture('locked');await fits('chapter 10');
   await click('#chooseChapter');await click('#goFront');assert.equal(await place(),'5');
   await click('#train');assert.equal(await p.textContent('#free'),'10');await click('[data-add="meteor"]');
   const first=await read();assert.equal(first.version,5);assert.equal(first.spec.meteor,1);
   assert.deepEqual(first.stars.slice(0,5),legacy.stars);assert.equal(first.stars.length,50);
   assert.equal(first.quality.length,6);assert.deepEqual(first.staff,legacy.staff);
   await click('[data-take="meteor"]');assert.equal((await read()).spec.meteor,0);
   await click('#drill');const up=await read();assert.equal(up.drill,1);assert.equal(up.parts,legacy.parts-120);assert.equal(up.chips,legacy.chips-4);
   await click('#recommend');assert.equal(await p.textContent('#free'),'0');
   await click('#refund');assert.deepEqual((await read()).spec,X.empty());
   await click('[data-add="arc"]');await click('[data-add="meteor"]');await capture('training');await fits('training');
   const data=await read();assert.deepEqual(V.parse(JSON.stringify(data)),data);
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('fogport.ferry.4'))),legacy);
   await p.reload();await click('#start');await click('#train');assert.equal(await p.textContent('#free'),'8');assert.deepEqual(await read(),data);
   await click('#recommend');await click('#resumeMap');
   if(width===390){
     for(let c=0;c<10;c++){
       await click('#chooseChapter');await click('[data-chapter="'+c+'"]');
       for(let i=5*c;i<5*c+5;i++){
         await click('[data-zone="'+i+'"]');assert.ok((await p.innerText('.brief h2')).includes(V.route[i].name));
         assert.equal(await p.isDisabled('#depart'),i>5)
       }
     }
     await click('#chooseChapter');await click('#goFront');await fight(o,5,true,{name:'v60-stage6'});
     await click('#develop');assert.equal(await p.textContent('#free'),'2');await click('#resumeMap');assert.equal(await place(),'6');
   }
 }finally{await p.close()}
}
async function finish(b){
 const d=profile(V,49);d.drill=24;X.recommend(d);
 const o=await open(b,390,844,875,d),{p,click,shot,read}=o;
 try{
  await click('#start');assert.equal(await p.locator('.pin.active').getAttribute('data-zone'),'49');
  await shot('v60-final');await click('#train');await shot('v60-veteran');await click('#resumeMap');
  const data=await fight(o,49,true,{name:'v60-finale'});assert.equal(V.progress(data),50);assert.equal(X.growth(data).free,2);
  await click('#next');assert.ok((await p.innerText('.mapBadge')).includes('全线通航'));await shot('v60-complete');
  await click('[data-tab="4"]');assert.equal(await p.locator('[data-hunt]').count(),5);
  await click('[data-hunt="49"]');assert.equal(await p.isDisabled('#huntStart'),false);
  await shot('v60-last-hunt');await click('#priorChapter');await click('[data-hunt="44"]');
  await click('#mainSite');assert.equal(await p.locator('.pin.active').getAttribute('data-zone'),'44');
  await p.reload();await click('#start');assert.deepEqual(await read(),data);
 }finally{await p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
   const jobs=await Promise.allSettled([inspect(b,1440,900),inspect(b,390,844),inspect(b,320,568),finish(b)]);
   for(const r of jobs)if(r.status==='rejected')errors.push(r.reason.stack);
   assert.deepEqual(errors,[]);console.log('PASS V4 migration, 10 chapters, 50 gates, training, stage 6 and 50, final hunt')
 }finally{await b.close()}
})().catch(e=>{console.error(errors.join('\n'));process.exitCode=1})
