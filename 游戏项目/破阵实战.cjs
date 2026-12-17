'use strict';
// 独立测试档从第 1 波打到结算。读取实际坐标发出触控，不改敌人、技能或冷却。
const {open,chromium,assert,V,errors}=require('./战役测试工具.cjs');
async function check(b,w,h){
 const d=V.fresh();d.audio=true;
 const {p,click,shot,read}=await open(b,w,h,875,d,process.argv.includes('--live'));
 p.setDefaultTimeout(6500);
 try{
   await p.evaluate(()=>{
     const fn=Harbor.Game.prototype.update;
     Harbor.Game.prototype.update=function(dt){window.running=this;return fn.call(this,dt)};
     window.marked=new Set()
   });
   await click('#start');await click('#depart');
   const shots=new Set(),snap=async name=>{if(!shots.has(name)){shots.add(name);await shot('v110-'+w+'-play-'+name)}};
   for(let j=0;j<42;j++){
     const answer=await p.evaluate(()=>{
       const $=id=>document.getElementById(id);
       for(let i=0;i<2000;i++){
         if(!$('layer').hidden){
           if($('panel').className!=='choice')return {state:$('panel').className,f:{...running.front,head:null,mates:[]}};
           const buttons=[...document.querySelectorAll('[data-skill]')];
           const pick=['rapid','boost','splash','drone','arc'].map(k=>buttons.findIndex(a=>a.dataset.skill===k)).find(i=>i>=0)??0;
           return {state:'pick',pick,weak:!!document.querySelector('.weakTag')}
         }
         const g=window.running,f=g?.front;
         if(f?.core&&!marked.has(g.wave)&&f.left<3.72){
           marked.add(g.wave);
           const point=Harbor.F.point(g.boss),r=$('field').getBoundingClientRect();
           return {state:'cast',wave:g.wave,x:r.x+point.x*r.width/480,y:r.y+point.y*r.height/854}
         }
         if(f?.mates.length&&!marked.has('f')&&g.elapsed>1.5){marked.add('f');return {state:'pack'}}
         if(f?.open>0&&!marked.has('broken')){
           marked.add('broken');return {state:'broken'}
         }
         if(g?.foes.some(z=>z.y>619)&&!$('command').disabled)$('command').click();
         if(g&&(g.foes.some(z=>z.y>618)||g.boss&&g.bossCD<=4)&&!$('horn').disabled)$('horn').click();
         advance(100)
       }
       throw Error('timeout')
     });
     if(answer.state==='pick'){
       if(answer.weak)await snap('cards');
       await p.waitForTimeout(180);await click('[data-card="'+answer.pick+'"]')
     }else if(answer.state==='cast'){
       await snap('cast'+answer.wave);await p.touchscreen.tap(answer.x,answer.y);
       assert.ok(await p.evaluate(()=>running.boss.id===running.locked));
       await p.evaluate(()=>advance(105));await snap('locked')
     }else if(answer.state==='pack'||answer.state==='broken')await snap(answer.state);
     else{
       console.log(w,answer.state,answer.f,[...shots]);
       assert.equal(answer.state,'win');assert.ok(shots.has('pack')&&shots.has('cast10')&&shots.has('broken')&&shots.has('cards'));
       await click('.resultstats summary');assert.match(await p.innerText('.gains'),/破阵/);await snap('end');
       const result=await read();assert.equal(result.won,1);assert.equal(result.vault.wins[0],1);assert.deepEqual(errors,[]);
       console.log('PASS 15 waves, manual touch break, victory and drops');return
     }
   }
   throw Error('incomplete run')
 }finally{await p.close()}
}
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{for(const [w,h] of [[390,844],[320,568]])await check(b,w,h)}finally{await b.close()}})().catch(e=>{console.error(errors,e);process.exitCode=1})
