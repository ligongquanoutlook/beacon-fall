// 将双屏试演中的两块实战画布直接输出为 30 帧对照短片。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证');
const url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const plan=[
 [0,0,1,0,-1,'江澜  /  雾港撤离','潮刃拖出蓝色浪纹，左塔的潮汐锚让前排减速。'],
 [1,2,2,1,0,'秦叔  /  铁锈船坞','熔钉带着齿轮旋转。试穿熔星，主攻每 8 次引发爆炸。'],
 [2,4,2,1,2,'沈青  /  白潮群岛','叶羽与生命树亮起绿光，霜环塔芯冻结前排。'],
 [3,3,3,2,3,'阿烁  /  余烬城区','红隼锁定最强敌人。传说蜂刺从两翼追加合击。'],
 [4,6,3,0,1,'顾星  /  极地电站','双螺旋主攻进化为金色四轨，超导风暴增加到 5 轮。'],
 [5,9,3,2,4,'唐梨  /  风暴核心','日轮灯与曙光合击，星坠把周围敌人拉向落点。']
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
  await p.goto(url);await p.click('#seeHero');await p.click('#sortie');
  await p.evaluate(async()=>{
    await document.getElementById('cinders').decode();
    let art,zone;
    const source=s=>getComputedStyle(document.querySelector(s)).backgroundImage.split('url("')[1].split('")')[0];
    const portrait=new Image();portrait.src=source('.faces .avatar');await portrait.decode();
    window.landscape=async()=>{
      const el=document.querySelector('.splitView .range');
      zone=+el.className.match(/land(\d)/)[1];
      art=new Image();art.src=source('.splitView .range');await art.decode()
    };
    const frame=document.createElement('canvas'),ctx=frame.getContext('2d');
    frame.width=1080;frame.height=864;
    const text=(t,x,y,s,col)=>{ctx.font='bold '+s+'px "Microsoft YaHei"';ctx.fillStyle=col;ctx.fillText(t,x,y)};
    window.capture=(i,n,title,detail,fast)=>{
      window.nextFrame(fast?1/30:1/60);
      ctx.fillStyle='#05131f';ctx.fillRect(0,0,1080,864);
      const tint=document.querySelector('#crewRange').style.getPropertyValue('--ast');
      const pw=portrait.width/3,ph=portrait.height/2;
      ctx.drawImage(portrait,(i%3)*pw,Math.floor(i/3)*ph,pw,ph,21,8,60,60);
      text(title,101,50,34,'#fdf6e9');
      text('雾港尸潮   /   英雄守望   V7.0',705,49,24,'#a1becb');
      for(const [j,el] of [...document.querySelectorAll('.splitView canvas')].entries()){
        const x=20+j*529,w=511,y=135,h=646,col=j?tint:'#abc7d5';
        ctx.fillStyle=j?'#123346':'#102735';ctx.fillRect(x,77,w,58);
        text(el.nextElementSibling.textContent,x+18,116,28,col);text(j?document.querySelector('#coreTrial').selectedOptions[0].textContent:'电涌塔芯',x+370,115,24,col);
        ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
        if(zone)ctx.drawImage(art,(zone-1)%2*art.width/2,Math.floor((zone-1)/2)*art.height/2,art.width/2,art.height/2,x,y-124,w,909);else ctx.drawImage(art,x,y-124,w,909);
        ctx.fillStyle='#0517215e';ctx.fillRect(x,y,w,h);
        ctx.drawImage(el,x,y-124,w,909);ctx.restore();
        ctx.fillStyle=col;ctx.fillRect(x,y-3,w,3)
      }
      text(detail,22,832,26,'#eff5fb');
      ctx.fillStyle=tint;ctx.fillRect(20,855,1040*(i+n/96)/6,5);
      return frame.toDataURL('image/jpeg',.965).split(',')[1]
    }
  });
  ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'英雄与双塔-V7.0.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  for(const [i,[hero,zone,step,core,word,title,desc]] of plan.entries()){
    const click=(tag,n)=>p.locator('[data-'+tag+'="'+n+'"]').evaluate(el=>el.click());
    await click('unit',hero);await click('step',step);
    for(const [sel,val] of [['#coreTrial',core],['#region',zone],['#word',word]])await p.selectOption(sel,String(val));
    await p.evaluate(()=>window.landscape());
    for(let j=0;j<96;j++){
      const b=await p.evaluate(([i,j,title,desc])=>window.capture(i,j,title,desc,j<3||j>=24),[i,j,title,desc]);
      if(!ff.stdin.write(Buffer.from(b,'base64')))await once(ff.stdin,'drain');
    }
    console.log(i+1,title)
  }
  ff.stdin.end();assert.equal((await done)[0],0);assert.deepEqual(errors,[])
 }finally{ff?.stdin.end();await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
