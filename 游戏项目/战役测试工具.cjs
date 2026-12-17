const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'验证'),url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const V=require('./源码/campaign.js'),errors=[];
async function open(browser,width,height,seed,profile,live=false){
  const mobile=width<=500,p=await browser.newPage({viewport:{width,height},offline:!live,isMobile:mobile,hasTouch:mobile});
  p.on('pageerror',e=>{errors.push(String(e));console.log('error',String(e))});
  p.on('request',r=>{if(live&&r.url().startsWith('http://127.0.0.1:49715/play'))return;if(!r.url().startsWith('data:')&&!r.url().startsWith('file:'))errors.push('network')});
  p.setDefaultTimeout(4000);
  await p.addInitScript(({seed,profile})=>{
    if(profile&&!sessionStorage.loaded){
      localStorage.setItem(profile.version?'fogport.ferry.'+profile.version:'fogport.ferry.1',JSON.stringify(profile));sessionStorage.loaded='1'
    }
    Date.now=()=>seed;
    // 只推进游戏自己的帧时钟，所有奖励和敌人均由正式战斗逻辑产生。
    let frame,now=performance.now();
    const schedule=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=cb=>{if(cb.name==='frame'){frame=cb;return 0}return schedule(cb)};
    window.advance=(ms=121)=>{now=Math.max(now,performance.now())+ms;frame(now)};
  },{seed,profile});
  await p.goto(live?'http://127.0.0.1:49715/play?v=19.3':url);await p.waitForTimeout(160);
  const click=s=>mobile?p.tap(s):p.click(s);
  const shot=async n=>{await p.waitForTimeout(230);await p.screenshot({path:path.join(dir,n+'.png')})};
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('fogport.ferry.5')));
  return {p,click,shot,read}
}

async function fight(o,i,win=true,extra={}){
  const {p,click,read,shot}=o,prior=await read(),tag=extra.name||(win?'area'+i:'loss15');
  await click(extra.deep?'#deepStart':extra.hunt?'#huntStart':'#depart');await click('#speed');
  assert.equal(await p.textContent('#nTotal'),'15');
  assert.equal(await p.locator('#stages .step').count(),15);
  assert.equal(await p.textContent('#wave14 b'),'15');
  const order=extra.order||(win?['连锁电弧','超频','能量增幅','余震']:[]);
  const log=[],waves=[],boss=[],snaps=[];
  for(let n=0;n<45;n++){
    const s=await p.evaluate(({order,snaps,win})=>{
      const $=id=>document.getElementById(id);
      const waves=[],boss=[];
      for(let j=0;j<1600;j++){
        const wave=+$('nWave').textContent;
        if(!waves.includes(wave))waves.push(wave);
        if(!$('captain').hidden&&!boss.includes(wave))boss.push(wave);
        if(!$('layer').hidden){
          const kind=$('panel').className;
          const cards=[...document.querySelectorAll('.pick .name')].map(e=>e.firstChild.nodeValue);
          const key=order.find(k=>cards.includes(k))||cards[0];
          return {kind,key,index:cards.indexOf(key),wave,waves,boss,kills:+$('nKill').textContent}
        }
        if(win){
          if(!window.noCommand&&!$('command').hidden&&!$('command').disabled&&(!$('captain').hidden||wave===1))$('command').click();
          if(!window.noShield&&!$('danger').hidden&&!$('horn').disabled)$('horn').click();
        }
        if([5,10,11,15].includes(wave)&&!snaps.includes(wave)&&$('layer').hidden&&$('notice').hidden)return {pause:true,wave,waves,boss};
        window.advance()
      }
      throw Error('frame timeout')
    },{order,snaps,win});
    waves.push(...s.waves);boss.push(...s.boss);
    if(s.pause){
      snaps.push(s.wave);
      if(s.wave===5&&extra.onWaveFive)await extra.onWaveFive()
      assert.equal(await p.locator('#stages .step').count(),15);
      assert.equal(Number(await p.textContent('#stages .current b')),s.wave);
      if(s.wave===11)assert.deepEqual(await read(),prior,'wave 10 must not pay');
      if(i===0||extra.hunt||extra.deep||(i===4||i===49)&&s.wave===15)await shot(tag+'-wave'+s.wave);
      if(s.wave===11&&extra.exit){
        await click('#pause');await click('#quit');await p.reload();await click('#start');
        assert.deepEqual(await read(),prior);console.log('PASS no early payout');return
      }
    }else if(s.kind==='choice'){
      assert.deepEqual(await read(),prior);
      if(await p.isVisible('.linkNow')&&!snaps.includes('fusion')&&extra.hunt){snaps.push('fusion');await shot('fusion-offer')}
      if(s.wave===11&&i===0)await shot(tag+'-supply');
      await p.waitForTimeout(178);
      await p.locator('[data-card="'+s.index+'"]').evaluate(el=>el.click());log.push(s.key)
    }else{
      const d=await read();
      console.log(tag,s.kind,s.wave,s.kills,'cleared',V.progress(d),'boxes',d.recent.slice(0,3).map(e=>e.q),'fusions',d.fused);
      await shot(tag+'-end');assert.equal(s.kind,win?'win':'loss');
      assert.equal(await p.locator('#extend').count(),0);
      if(win){
        assert.equal(new Set(waves).size,15);assert.equal(log.length,14);
        assert.deepEqual([...new Set(boss)],extra.hunt||extra.deep?[5,10,15]:[10,15]);
        assert.equal(await p.locator('.drops .drop').count(),extra.hunt||extra.deep?3:2);
        if(extra.hunt){
          assert.deepEqual(d.stars,prior.stars);assert.equal(d.won,prior.won);
          assert.ok(d.hunts[i]>=extra.tier+1);assert.ok(d.recent.some(r=>r.box===15&&r.q>=2));
          assert.ok(d.fused.length)
        }else{
          assert.ok(d.stars[i]>0);assert.equal(d.won,(prior?.won||0)+1);
          assert.equal(d.nights[i],5);if(!prior?.stars[i]){if(i<5)assert.ok(d.quality[i+1]>=2);else assert.ok(d.recent[1].q>=2&&d.recent[1].id<6)}
          assert.equal(d.vault.wins[i],(prior?.vault.wins[i]||0)+1);
        }
      }else{assert.equal(d.won,0);assert.ok(!d.stars[0]);assert.equal(d.recent[0].box,10)}
      if(i===0){await click('.resultstats summary');await shot(tag+'-report')}
      return d
    }
  }
  throw Error('no settlement')
}

module.exports={chromium,assert,V,errors,open,fight};
