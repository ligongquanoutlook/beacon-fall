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
 const legacy={best:191,won:4,audio:false};
 const {p,click,read}=await open(b,1280,800,8959,legacy);
 await click('#start');
 assert.equal(await p.locator('.pin.active').getAttribute('data-zone'),'1');
 await click('[data-tab="1"]');await click('#hire');await click('[data-tab="2"]');await click('[data-buy="wall"]');
 const d=await read();assert.equal(d.parts,28);assert.deepEqual(d.team,[0,1]);assert.equal(d.won,4);assert.equal(d.best,191);
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('fogport.ferry.1'))),legacy);
 await click('#archive');
 const [file]=await Promise.all([p.waitForEvent('download'),click('#export')]);
 const bytes=fs.readFileSync(await file.path());assert.deepEqual(V.parse(bytes.toString('utf8')),d);
 const guest=await open(b,390,844,913,null);
 await guest.click('#start');await guest.click('#archive');
 await guest.p.locator('#saveFile').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from('{"version":3}')});
 await guest.p.waitForFunction(()=>document.getElementById('saveNote').textContent.includes('无法识别'));
 assert.equal(await guest.read(),null);
 await guest.p.locator('#saveFile').setInputFiles({name:'fog.json',mimeType:'application/json',buffer:bytes});
 await guest.p.waitForSelector('#accept');assert.equal(await guest.read(),null);await guest.click('#accept');
 assert.deepEqual(await guest.read(),d);
 await guest.p.reload();await guest.click('#start');assert.equal(await guest.p.locator('.pin.active').getAttribute('data-zone'),'1');
 await guest.click('#depart');assert.equal(await guest.p.locator('#hp').textContent(),'188 / 188');
 await guest.p.close();await p.close();
 const prior=require('./历史版本/03_红潮夜战/源码/campaign.js');
 const old={...prior.fresh(),version:2,best:221,won:4,stars:[3,3,2,1,0],team:[1,2],staff:[0,1,2,3,4],parts:700,chips:48,mod:3,found:['tide','wing','storm'],audio:false};
 delete old.nights;delete old.ranks;delete old.tower;
 for(const k in old.up)old.up[k]=3;
 const v2=await open(b,390,844,875,old);
 if(!process.argv.includes('--preview')){
   // 从原游戏路径进入新版启动页。此时仅原路径有构造的旧档，无初始化写入。
   const entry=require('node:url').pathToFileURL(path.join(__dirname,'启动雾港尸潮-50关-V19.3.html')).href;
   await v2.p.goto(entry,{waitUntil:'commit'});
   await v2.p.waitForURL(url+'?v=19.3');
   await v2.p.waitForSelector('#libraryHome');
   assert.ok((await v2.p.title()).includes('穿云机群 V19.3'));
   assert.ok((await v2.p.innerText('#high')).includes('221'));
   assert.deepEqual(await v2.p.evaluate(()=>JSON.parse(localStorage.getItem('fogport.ferry.2'))),old);
   assert.equal(await v2.read(),null);
   console.log('PASS direct V19.3 launcher re-opens original game and reads previous local save')
 }
 await v2.click('#start');assert.equal(await v2.p.locator('.pin.active').getAttribute('data-zone'),'4');
 await v2.click('[data-tab="2"]');await v2.click('[data-core="1"]');assert.equal((await v2.read()).tower,1);
 assert.equal(await v2.p.isDisabled('[data-core="2"]'),true);
 for(let n=3;n<6;n++)await v2.click('[data-buy="post"]');
 assert.equal(await v2.p.isDisabled('[data-buy="post"]'),true);
 await v2.click('[data-core="2"]');const up=await v2.read();assert.equal(up.up.post,6);assert.equal(up.parts,135);
 assert.equal(up.tower,2);assert.equal(up.mod,old.mod);assert.deepEqual(up.stars,old.stars.concat(Array(45).fill(0)));assert.deepEqual(up.found,old.found);
 assert.deepEqual(up.team,old.team);await v2.shot('fort-solar');
 await v2.p.reload();await v2.click('#start');assert.deepEqual(up,await v2.read());assert.deepEqual(await v2.p.evaluate(()=>JSON.parse(localStorage.getItem('fogport.ferry.2'))),old);
 await v2.click('[data-tab="2"]');assert.equal(await v2.p.locator('[data-core="2"]').getAttribute('aria-pressed'),'true');
 await v2.click('[data-tab="3"]');for(let n=3;n<6;n++)await v2.click('[data-buy="power"]');
 assert.equal((await v2.read()).up.power,6);assert.equal((await v2.read()).chips,18);
 await v2.shot('lab-v3');
 if(!process.argv.includes('--preview')){
   const afterLab=await v2.read();
   assert.equal(afterLab.up.power,6);assert.equal(afterLab.chips,18);
   await v2.p.goto(url);await v2.p.waitForSelector('#libraryHome');
   assert.deepEqual(await v2.read(),afterLab);
   assert.ok((await v2.p.innerText('#high')).includes('221'));
   console.log('PASS same V5 save on original path after launcher progression')
 }
 await v2.p.close();
 const third=prior.fresh();Object.assign(third,{stars:[3,1,0,0,0],ranks:[2,0,0,0,0],nights:[5,3,0,0,0],won:6,team:[1,0],staff:[0,1,2],mod:2,parts:210,chips:10,best:415,found:['wing','fleet']});third.up.post=5;third.tower=2;
 const p3=await open(b,390,844,310,third);
 await p3.click('#start');assert.equal(await p3.p.locator('.pin.active').getAttribute('data-zone'),'2');
 await p3.click('[data-tab="1"]');await p3.click('[data-crew="0"]');await p3.click('#lead');
 const expected=V.parse(JSON.stringify(third));expected.team=[0,1];assert.deepEqual(await p3.read(),expected);
 await p3.p.reload();await p3.click('#start');assert.deepEqual(await p3.read(),expected);
 assert.deepEqual(await p3.p.evaluate(()=>JSON.parse(localStorage.getItem('fogport.ferry.3'))),third);
 await p3.click('[data-zone="0"]');await p3.click('[data-tier="2"]');await p3.shot('archive3');
 await p3.click('[data-tab="4"]');await p3.click('[data-hunt="0"]');assert.ok(await p3.p.isDisabled('[data-tier="1"]'));await p3.p.close();
 console.log('PASS V3 intact, retained stars, partial nights, team change, tower, difficulty, migration to V5');
 assert.deepEqual(errors,[]);console.log('PASS V1 upgrade, old intact, download, reject bad save, confirmation, transfer, V2 intact, three cores, level 6, reload')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
