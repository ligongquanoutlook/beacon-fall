// 将双屏试演中的两块实战画布直接输出为 30 帧对照短片。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证');
const url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const plan=[
 ['meteor',10,'','火雨','赤红熔核变成苍蓝双尾，陨石半径增加 10%'],
 ['meteor',20,'','火雨','紫色星轨展开为金色日冕，陨石半径加成达到 20%'],
 ['arc',20,'','雷电','绯红双轨变为金色雷网，首击引下天雷'],
 ['frost',10,'','冰潮','冰环长出六芒雪晶，冰潮半径增加 10%'],
 ['rift',20,'','漩涡','血月双星变成日蚀，牵引时间加成达到 0.6 秒'],
 ['meteor',10,'2','火雨符文','裂星向两侧迸出火种，每处造成 42% 范围伤害'],
 ['meteor',10,'set','熔火套装','三件套召来一颗小陨石，额外造成 55% 伤害'],
 ['meteor',10,'relic','火雨神器','熔日之心在落点升起太阳，追加 115% 范围伤害']
];
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true}),errors=[];
 let ff;
 try{
  const p=await browser.newPage({viewport:{width:1260,height:940},offline:true});
  p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{
    let frame,clock=1000;const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>{if(f.name==='frame'){frame=f;return 0}return raf(f)};
    Object.defineProperty(performance,'now',{value:()=>clock});
    window.nextFrame=dt=>{clock+=dt*1000;frame(clock)}
  });
  await p.goto(url);await p.click('#awakenTrial');
  await p.evaluate(async()=>{
    await document.getElementById('cinders').decode();
    const bg=getComputedStyle(document.querySelector('.splitView .range')).backgroundImage;
    const art=new Image();art.src=bg.slice(bg.indexOf('data:image/png;base64,')).split('"')[0].split(')')[0];await art.decode();
    const frame=document.createElement('canvas'),ctx=frame.getContext('2d');
    frame.width=1080;frame.height=864;
    const text=(t,x,y,s,col)=>{ctx.font='bold '+s+'px "Microsoft YaHei"';ctx.fillStyle=col;ctx.fillText(t,x,y)};
    window.capture=(i,n,title,detail,fast)=>{
      window.nextFrame(fast?1/30:1/60);
      ctx.fillStyle='#05131f';ctx.fillRect(0,0,1080,864);
      const tint=document.querySelector('#astralView').style.getPropertyValue('--ast');
      text('雾港尸潮   /   '+title,24,52,32,'#fdf6e9');
      text('星痕觉醒    V6.0',831,50,25,'#a1becb');
      for(const [j,el] of [...document.querySelectorAll('.splitView canvas')].entries()){
        const x=20+j*529,w=511,y=135,h=646,col=j?tint:'#abc7d5';
        ctx.fillStyle=j?'#123346':'#102735';ctx.fillRect(x,77,w,58);
        text(el.nextElementSibling.textContent,x+18,116,28,col);
        ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
        ctx.drawImage(art,x,y-124,w,909);
        ctx.fillStyle='#0517215e';ctx.fillRect(x,y,w,h);
        ctx.drawImage(el,x,y-124,w,909);ctx.restore();
        ctx.fillStyle=col;ctx.fillRect(x,y-3,w,3)
      }
      text(detail,22,832,26,'#eff5fb');
      ctx.fillStyle=tint;ctx.fillRect(20,855,1040*(i+n/72)/8,5);
      return frame.toDataURL('image/jpeg',.965).split(',')[1]
    }
  });
  ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'星痕觉醒对比-V6.0.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  for(const [i,[key,level,mode,title,desc]] of plan.entries()){
    const click=(tag,n)=>p.locator('[data-'+tag+'="'+n+'"]').evaluate(el=>el.click());
    await click('view',key);await click('rank',level);
    if(mode)await click('mode',mode);
    for(let j=0;j<72;j++){
      const b=await p.evaluate(([i,j,title,desc])=>window.capture(i,j,title,desc,j<10||j>=62),[i,j,title,desc]);
      if(!ff.stdin.write(Buffer.from(b,'base64')))await once(ff.stdin,'drain');
    }
    console.log(i+1,title)
  }
  ff.stdin.end();assert.equal((await done)[0],0);assert.deepEqual(errors,[])
 }finally{ff?.stdin.end();await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
