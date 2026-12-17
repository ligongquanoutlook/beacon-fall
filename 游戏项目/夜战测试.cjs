const {chromium,assert,V,errors,open,fight}=require('./战役测试工具.cjs');
async function testHunt(b,tier){
  const save=V.fresh();save.audio=false;save.won=5;
  save.stars.fill(3,0,5);save.ranks.fill(3,0,5);save.nights.fill(5,0,5);save.hunts[0]=tier;
  save.staff=[0,1,2,3,4,5];save.team=[1,4];save.mod=3;save.quality=[1,2,3,4,3,2];save.dust=38;save.pity=5;
  save.tower=2;for(const k in save.up)save.up[k]=6;
  const tag='hunt-'+tier;
  const o=await open(b,tier===1?320:390,tier===1?568:844,875,save);
  const {p,click,read,shot}=o;
  try{
    await click('#start');await click('[data-tab="1"]');await click('[data-crew="4"]');
    await click('#lead');assert.deepEqual((await read()).team,[4,1]);await shot(tag+'-leader');
    await click('[data-tab="4"]');await click('[data-hunt="0"]');await click('[data-tier="'+tier+'"]');
    await shot(tag+'-ready');
    const d=await fight(o,0,true,{hunt:true,tier,name:tag,order:['连锁电弧','极寒潮汐','巡航无人机','星火陨落']});
    assert.ok(d.recent[0].q>=3);
    await click('#openGear');await click('[data-gear="4"]');
    const id=d.quality.findIndex((q,i)=>i!==3&&q<4&&q>=2);
    await click('[data-gear="'+id+'"]');await shot(tag+'-stash');
    const before=await read(),q=before.quality[id];
    await click('#forge');const after=await read();assert.equal(after.dust,before.dust-V.grades[q].cost);
    assert.equal(after.quality[id],q+1);await click('[data-module="'+id+'"]');
    const stored=await read();assert.equal(stored.mod,id);
    await p.reload();await click('#start');assert.deepEqual(await read(),stored);
    await click('[data-tab="3"]');await click('#equipment');await shot(tag+'-loot');
    console.log('PASS hunt',tier,'loot',stored.recent.map(a=>a.q),'gear',stored.quality)
  }finally{await p.close()}
}
async function early(b){
  const o=await open(b,390,844,875,null);
  try{await o.click('#start');await fight(o,0,true,{name:'exit',exit:true})}finally{await o.p.close()}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
   const runs=await Promise.allSettled([early(b),testHunt(b,0),testHunt(b,1),testHunt(b,2)]);
   for(const r of runs)if(r.status==='rejected')errors.push(r.reason.stack);
   assert.deepEqual(errors,[]);console.log('PASS no early settlement, 3 challenge tiers, pity, promotion, leader changes, fusion')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
