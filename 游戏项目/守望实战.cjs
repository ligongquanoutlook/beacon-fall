'use strict';
const {chromium,assert,V,errors,open}=require('./战役测试工具.cjs');
const {save}=require('./守望校验.cjs');
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    const d=save(35,true);
    const {p,click,shot,read}=await open(b,390,844,903,d);
    p.setDefaultTimeout(9500);
    await click('#start');await click('[data-tab="4"]');await click('[data-op="king"]');
    await click('[data-region="6"]');await click('#specialStart');await click('#speed');
    async function clear(event){
      let snaps=[],choices=0;
      for(let a=0;a<44;a++){
        const s=await p.evaluate(({snaps,event})=>{
          const $=k=>document.getElementById(k);
          const path=['连锁电弧','超频','能量增幅','余震','星火陨落','极寒潮汐','巡航无人机'];
          for(let j=0;j<1400;j++){
            const wave=+$('nWave').textContent;
            if(!$('layer').hidden){
              const cards=[...document.querySelectorAll('.pick .name')].map(e=>e.firstChild.nodeValue);
              const key=path.find(k=>cards.includes(k))||cards[0];
              return {kind:$('panel').className,wave,index:cards.indexOf(key)}
            }
            if(event==='depth'&&wave===16)return {kind:'withdraw',wave};
            if(event==='king'&&wave===15&&!$('captain').hidden&&$('notice').hidden){
              const phase=$('bossName').textContent.split(' · ')[1];
              if(phase&&!snaps.includes(phase))return {kind:'snap',phase,wave}
            }
            if(!$('command').hidden&&!$('command').disabled&&(!$('captain').hidden||wave===1))$('command').click();
            if(!$('danger').hidden&&!$('horn').disabled)$('horn').click();
            advance(120)
          }
          throw new Error('stalled')
        },{snaps,event});
        if(s.kind==='choice'){
          await p.waitForTimeout(180);await p.locator('[data-card="'+s.index+'"]').evaluate(el=>el.click());choices++;
        }else if(s.kind==='snap'){
          snaps.push(s.phase);await shot('远征首领'+snaps.length)
        }else if(s.kind==='withdraw'){
          await p.evaluate(()=>window.advance(81));await shot('无尽第16波');
          await click('#pause');await click('#quit');assert.ok((await p.textContent('#panel')).includes('已撤离'));
          await shot('无尽结算');assert.equal(choices,14);break
        }else{
          console.log(event,s.kind,s.wave,'phase',snaps);assert.equal(s.kind,'win');assert.equal(choices,14);assert.equal(s.wave,15);
          assert.ok(await p.isVisible('#expeditionDrop'));await shot('远征首胜');break
        }
      }
      const result=await read();assert.deepEqual(result.stars,d.stars);assert.deepEqual(result.vault.wins,d.vault.wins);assert.deepEqual(result.hunts,d.hunts);
      assert.deepEqual(V.parse(JSON.stringify(result)),result);
      return result
    }
    const r=await clear('king');
    assert.equal(r.pact.books,1);for(const id of d.team)assert.equal(r.pact.xp[id],150);
    assert.match(await p.innerText('#panel'),/训练日志/);
    assert.equal(r.watch.kings[6],1);assert.equal(r.vault.bag[0].q,4);assert.equal(r.dust,d.dust+22);
    await click('#next');await click('[data-op=depth]');await click('[data-region="0"]');await click('#specialStart');await click('#speed');
    const f=await clear('depth');assert.equal(f.watch.peak,15);assert.equal(f.dust,r.dust+9);
    assert.equal(f.pact.books,2);for(const id of d.team)assert.equal(f.pact.xp[id],210);
    assert.match(await p.innerText('#panel'),/训练日志/);
    await p.reload();await click('#start');await click('[data-tab="4"]');await click('[data-op=depth]');assert.ok((await p.innerText('.frontier')).includes('15 波'));assert.deepEqual(await read(),f);
    assert.deepEqual(errors,[]);console.log('PASS World boss, legendary reward, continuous wave 16, retreat and persisted record');
  }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
