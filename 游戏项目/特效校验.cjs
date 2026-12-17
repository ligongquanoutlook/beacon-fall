// 走正式试演入口并截取确定时刻。可选 --clip 将实际战场画布逐帧编码为本地预览。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证'),clip=process.argv.includes('--clip');
const url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const issues=[];
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true});
 let ff,done;
 try{
  const p=await browser.newPage({viewport:{width:430,height:880},offline:true,deviceScaleFactor:1.3});
  p.on('pageerror',err=>issues.push(String(err)));
  p.on('request',r=>{if(!/^(file:|data:)/.test(r.url()))issues.push('network request')});
  await p.addInitScript(()=>{
    let frame,clock=1000;
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>{if(f.name==='frame'){frame=f;return 0}return raf(f)};
    Object.defineProperty(performance,'now',{value:()=>clock});
    window.nextFrame=()=>{clock+=1000/30;frame(clock)};
  });
  await p.goto(url);
  await p.evaluate(()=>document.querySelector('#cinders').decode());
  const capture=async tag=>p.screenshot({path:path.join(out,'v60-'+tag+'.png')});
  const click=async s=>p.locator(s).evaluate(b=>b.click());
  await capture('home');
  assert.equal(await p.innerText('.story small'),'V19.3');
  if(clip){
    ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'火雨与雷暴-V19.3.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
    done=once(ff,'close');
  }
  for(const [id,skill,frames] of [['fire','双日焚海',[19,28,43]],['storm','九霄雷暴',[11,30,51]]]){
    await click('#libraryHome');await click('#seeEvo');await click('[data-path="'+(id==='fire'?'flame':'storm')+'"]');
    assert.ok((await p.innerText('.demoinfo h3')).includes(skill));
    for(const s of ['#stage','.range'])assert.ok(await p.locator(s).evaluate(el=>getComputedStyle(el).backgroundImage.includes('data:image/png;base64,')),s+' 缺少场景原画');
    await p.waitForTimeout(240);
    if(clip)await p.evaluate(async skill=>{
      const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
      canvas.width=720;canvas.height=1000;
      const world=document.querySelector('#sample'),img=new Image();
      const bg=getComputedStyle(document.querySelector('.range')).backgroundImage;
      img.src=bg.slice(bg.indexOf('data:image/png;base64,')).split('"')[0].split(')')[0];
      await img.decode();
      window.exportFrame=()=>{
       ctx.fillStyle='#061622';ctx.fillRect(0,0,720,1000);
       ctx.save();ctx.beginPath();ctx.rect(0,92,720,908);ctx.clip();
       ctx.drawImage(img,0,-23,720,1281);
       ctx.fillStyle='rgba(5,16,31,.35)';ctx.fillRect(0,92,720,908);
       ctx.drawImage(world,0,-23,720,1281);
       ctx.restore();
       ctx.fillStyle='#fff2dc';ctx.font='900 38px "Microsoft YaHei"';ctx.fillText(skill,29,60);
       ctx.textAlign='right';ctx.font='bold 24px "Microsoft YaHei"';ctx.fillStyle='#9ac2c9';ctx.fillText('雾港尸潮  /  技能试演',690,57);ctx.textAlign='left';
       ctx.fillStyle=skill==='双日焚海'?'#ff813e':'#88c4ff';ctx.fillRect(0,89,720,3);
       return canvas.toDataURL('image/jpeg',.97).split(',')[1]
      }
    },skill);
    const target=clip?138:Math.max(...frames);
    for(let i=1;i<=target;i++){
      const png=await p.evaluate(video=>{window.nextFrame();return video?window.exportFrame():null},clip);
      if(clip&&!ff.stdin.write(Buffer.from(png,'base64')))await once(ff.stdin,'drain');
      if(frames.includes(i))await capture(id+'-'+i);
    }
    for(const rank of [0,1,2]){
      await click('[data-form="'+rank+'"]');
      await p.evaluate(()=>{for(let i=0;i<44;i++)window.nextFrame()});
      assert.equal(await p.locator('.forms button[aria-pressed=true]').getAttribute('data-form'),String(rank))
    }
    await click('#dismiss');
  }
  if(clip){ff.stdin.end();assert.equal((await done)[0],0)}
  assert.deepEqual(issues,[]);
  console.log('PASS V19.3 atlas, four preview controls, three ranks of both skills, no external requests',clip?'and clip':'');
 }finally{if(ff&&ff.exitCode===null)ff.stdin.end();await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
