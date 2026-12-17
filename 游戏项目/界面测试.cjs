const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'验证'),url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const V=require('./源码/campaign.js'),errors=[];
async function open(browser,width,height,seed,profile){
  const mobile=width<=500,p=await browser.newPage({viewport:{width,height},offline:true,isMobile:mobile,hasTouch:mobile});
  p.on('pageerror',e=>{errors.push(String(e));console.log('error',String(e))});
  p.on('request',r=>{if(!r.url().startsWith('data:')&&!r.url().startsWith('file:'))errors.push('network')});
  p.setDefaultTimeout(4000);
  await p.addInitScript(({seed,profile})=>{
    if(profile&&!sessionStorage.loaded){
      localStorage.setItem(profile.version?'fogport.ferry.'+profile.version:'fogport.ferry.1',JSON.stringify(profile));sessionStorage.loaded='1'
    }
    Date.now=()=>seed;
  },{seed,profile});
  await p.goto(url);await p.waitForTimeout(160);
  const click=s=>mobile?p.tap(s):p.click(s);
  const shot=async n=>{await p.waitForTimeout(230);await p.screenshot({path:path.join(dir,n+'.png')})};
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('fogport.ferry.5')));
  return {p,click,shot,read}
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  for(const [w,h,n] of [[1440,900,'desktop'],[390,844,'mobile'],[320,568,'small']]){
   const {p,click,shot,read}=await open(b,w,h,104,n==='small'?{won:2,best:191,audio:false}:null);
   assert.ok((await p.title()).includes('穿云机群 V19.3'));
   assert.equal(await p.innerText('.story strong'),'每站 15 波');
   await shot(n+'-v100-reg-reg-home');
   const fits=async selector=>p.locator(selector).evaluateAll(els=>els.length>0&&els.every(el=>{
     const r=el.getBoundingClientRect();return r.width>0&&r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1
   }));
   assert.ok(await fits('#start,#manual,.mainDeck button,#riftDemo'),n+' home skills');
   await click('#libraryHome');await click('#seeFusion');
   assert.deepEqual(await p.locator('.tracks button span').allTextContents(),Object.values(V.fusions).map(v=>v.name));
   assert.ok(await fits('.tracks button,.tabs button'),n+' paths');
   await shot(n+'-v100-reg-reg-guide');await click('#dismiss');
   await click('#seeHero');assert.equal(await p.locator('[data-crew]').count(),6);await click('#crewBook');assert.equal(await p.locator('.heroEntry').count(),6);
   for(const cmd of V.commands)assert.ok((await p.textContent('#guide')).includes(cmd.name));
   if(n==='mobile')await shot('mobile-v100-reg-reg-heroes');
   await click('#basic');assert.equal(await p.locator('.ability').count(),10);
   await click('.ability summary');assert.equal(await p.locator('.ability[open] p').count(),6);
   await click('#dismiss');await click('#back');await click('#libraryHome');await click('#seeEvo');assert.equal(await p.locator('[data-path]').count(),6);
   await click('#dismiss');await click('#manual');assert.equal(await p.locator('#rules').getAttribute('aria-pressed'),'true');
   await click('#dismiss');
   await click('#start');await shot(n+'-map');
   console.log(n,await p.evaluate(()=>['#page','#depart','#nav'].map(s=>{const el=document.querySelector(s);return [el.offsetHeight,el.scrollHeight,el.getBoundingClientRect().bottom]})));
   await click('[data-zone="4"]');assert.ok(await p.isDisabled('#depart'));
   await click('[data-tab="1"]');await shot(n+'-crew');
   assert.ok(await p.locator('.faces .avatar').first().evaluate(el=>getComputedStyle(el).backgroundImage.startsWith('url("data:image/png')));
   assert.ok(await p.locator('.faces .avatar').last().evaluate(el=>getComputedStyle(el).backgroundPosition==='100% 100%'));
   if(n==='small'){
    await click('#hire');assert.deepEqual((await read()).team,[0,1]);assert.equal((await read()).best,191);
   }
   await click('[data-tab="2"]');if(n!=='desktop')await shot(n+'-fort');
   if(n==='small'){await click('[data-buy="post"]');assert.equal((await read()).parts,10)}
   await click('[data-tab="3"]');await click('#equipment');if(n==='mobile')await shot('mobile-equipment');
   if(n==='small'){await click('[data-gear="1"]');await click('[data-module="1"]');assert.equal((await read()).mod,1)}
   await click('#fieldBook');await click('#evolution');if(n==='mobile')await shot('mobile-recipes');
   const save=await read();
   for(const k of ['storm','shard','wing','flame','void','tide']){
     await click('[data-path="'+k+'"]');
     for(const stage of [0,1,2]){
       await click('[data-form="'+stage+'"]');
       assert.equal(await p.locator('.forms button[aria-pressed=true]').getAttribute('data-form'),String(stage));
       assert.ok(await p.locator('#sample').isVisible());
       assert.ok(await p.locator('#sample').evaluate(canvas=>{
         const a=canvas.getBoundingClientRect(),b=canvas.parentElement.getBoundingClientRect();
         return a.height>b.height*1.3&&a.top<b.top&&a.bottom>b.bottom&&a.width>=120&&a.right>=b.left+b.width*.66
       }),n+' preview visible area');
     }
     if(k==='void'||k==='flame'){
       await p.waitForTimeout(400);
       assert.ok(await p.evaluate(()=>document.querySelector('#sample').getContext('2d').getImageData(0,160,720,870).data.some(x=>x>0)));
       await shot(n+'-showcase-'+k)
     }
   }
   await click('#fusions');
   for(const k of Object.keys(V.fusions)){
     await click('[data-path="'+k+'"]');await click('[data-form="0"]');await click('[data-form="1"]');await click('[data-form="2"]');
     assert.ok((await p.locator('.demoinfo h3').textContent()).includes(V.fusions[k].name));
     if(k==='hail'||k==='solar'){await p.waitForTimeout(295);await shot(n+'-'+k)}
   }
   assert.deepEqual(await read(),save);
   await p.evaluate(()=>document.getElementById('panel').scrollTop=0);
   await click('#enemies');await click('#dismiss');await click('[data-tab="4"]');await shot(n+'-hunts');
   await click('[data-hunt="4"]');assert.ok(await p.isDisabled('#huntStart'));await click('[data-tab="0"]');
   await click('[data-zone="'+(n==='small'?1:0)+'"]');await click('#depart');
   if(await p.getAttribute('#autoCaptain','aria-pressed')==='true')await click('#autoCaptain');await p.waitForSelector('#command:enabled');await shot(n+'-battle');
   assert.equal(await p.textContent('#nTotal'),'15');
   assert.equal(await p.locator('#stages .step').count(),15);
   assert.equal(await p.textContent('#wave14 b'),'15');
   if(n==='desktop')assert.ok(await fits('#stages .step,#info .hint'),'15 waves visible');
   await click('#pause');
   await click('#pauseBook');await p.keyboard.press('Escape');assert.ok(await p.isVisible('#resume'));
   await click('#resume');await click('#command');assert.ok(await p.isDisabled('#command'));await p.waitForSelector('.pick',{timeout:20000});await shot(n+'-cards');
   const cards=await p.locator('.pick').allTextContents(),roll=await p.textContent('#shuffle');
   await click('#choiceBook');assert.ok((await p.textContent('.formula')).includes('0/2'));
   await click('[data-path="net"]');await click('#frombook');
   assert.deepEqual(await p.locator('.pick').allTextContents(),cards);
   assert.equal(await p.textContent('#shuffle'),roll);
   await click('#choiceBook');await p.keyboard.press('Escape');
   assert.deepEqual(await p.locator('.pick').allTextContents(),cards);
   await click('#shuffle');await p.waitForTimeout(210);await click('.pick');
   if(await p.isEnabled('#horn'))await click('#horn');await click('#speed');await click('#pause');await click('#quit');await click('#back');await p.close()
  }
  assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
