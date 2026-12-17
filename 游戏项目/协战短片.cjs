// 将双屏试演中的两块实战画布直接输出为 30 帧对照短片。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证');
const url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const plan=[
 ['01',0,false,'江澜 × 秦叔    潮汐船坞','潮浪击退前排，防线恢复 10 点耐久。'],
 ['12',4,false,'秦叔 × 沈青    不落方舟','花瓣展开时，修复 14 点耐久并补充 12 点护盾。'],
 ['34',6,false,'阿烁 × 顾星    电磁猎场','电流击碎晶甲，对范围内的变异体追加 80 点伤害。'],
 ['45',2,false,'顾星 × 唐梨    超新星','引力场聚拢尸群，火海持续灼烧 2 秒。'],
 ['35',9,true,'阿烁 × 唐梨    极昼追猎','海渊君王进入第三阶段，双爪蓄力。抓住时机鸣笛打断。'],
 [['hail','net'],0,false,'技能融合    雷电','连锁电弧配冰潮冻结前排，配无人机破除晶甲。'],
 [['orbit','thaw'],0,false,'技能融合    陨落','日轮巡航追击最强目标，冰火新星对受冻敌人伤害翻倍。'],
 [['abyss','solar'],0,false,'技能融合    引力','深渊回响缩短雾笛冷却，坠星黑洞聚拢敌人并留下火场。']
];
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true}),errors=[];
 let ff;
 try{
  const p=await browser.newPage({viewport:{width:1260,height:940},offline:true});
  p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(url);
  assert.equal(await p.textContent('.story small'),'V8.0');
  await p.evaluate(async()=>{
    const V=Voyage;
    const roots=[0,1].map(()=>{
      const el=document.createElement('div');el.style='visibility:hidden;position:fixed;inset:0;pointer-events:none';
      return document.body.appendChild(el)
    });
    const textOnly=()=>'';
    const frame=document.createElement('canvas'),ctx=frame.getContext('2d');
    frame.width=1080;frame.height=864;
    const text=(t,x,y,s,col)=>{ctx.font='bold '+s+'px "Microsoft YaHei"';ctx.fillStyle=col;ctx.fillText(t,x,y)};
    let shots,zone,art,labels,colors,duet;
    window.setup=async ([ids,c,giant])=>{
      duet=typeof ids==='string';
      if(duet){
        labels=['初始阵容','双五星阵容'];colors=['#a9c6d4','#ffe283'];
        shots=roots.map((root,i)=>{
          const tick=duetShow(root,textOnly,textOnly,V.fresh(),+ids[0],+ids[1],c,giant);
          if(!i)root.querySelector('[data-scale=base]').click();
          return tick
        })
      }else{
        labels=ids.map(k=>V.fusions[k].name);colors=ids.map(k=>V.fusions[k].color);
        shots=roots.map((root,i)=>skillShowcase(root,textOnly,[],textOnly,true,null,ids[i]))
      }
      zone=duet?V.route[c*5+4].scene:0;
      const style=getComputedStyle(roots[0].querySelector(duet?'.duoScreen':'.range'));
      art=new Image();art.src=style.backgroundImage.split('url("')[1].split('")')[0];await art.decode()
    };
    window.capture=(n,count,j,[ids,c,giant,title,desc])=>{
      const slow=duet?j>=28&&j<52:j>=11&&j<56;
      const dt=giant?1/30:slow?1/60:1/30;
      ctx.fillStyle='#05131f';ctx.fillRect(0,0,1080,864);
      text(title,21,53,34,'#fff3e1');text('雾港尸潮   /   双星协战   V8.0',718,49,23,'#a7c2cf');
      for(const [i,tick] of shots.entries()){
        tick(dt);
        const root=roots[i],canvas=root.querySelector('canvas');
        const x=20+529*i,y=135,w=511,h=646,col=colors[i];
        ctx.fillStyle='#123346';ctx.fillRect(x,77,w,58);
        text(labels[i],x+15,115,28,col);
        const note=giant?root.querySelector('#duoStage').textContent:duet?(i?'羁绊 +45%':'羁绊 +0%'):V.fusions[ids[i]].cd+' 秒';
        ctx.textAlign='right';text(note,x+w-17,115,22,'#d5e7f4');ctx.textAlign='left';
        ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
        if(zone)ctx.drawImage(art,(zone-1)%2*art.width/2,Math.floor((zone-1)/2)*art.height/2,art.width/2,art.height/2,x,y-124,w,909);
        else ctx.drawImage(art,x,y-124,w,909);
        ctx.fillStyle='#0517215e';ctx.fillRect(x,y,w,h);
        ctx.drawImage(canvas,x,y-124,w,909);ctx.restore();
        ctx.fillStyle=col;ctx.fillRect(x,y-3,w,3);
      }
      text(desc,24,831,26,'#eaf8fc');
      ctx.fillStyle='#ff7d45';ctx.fillRect(20,854,1040*(n+(j+1)/96)/count,5);
      return frame.toDataURL('image/jpeg',.965).split(',')[1]
    }
  });
  ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'双星协战-V8.0.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  for(const [i,scene] of plan.entries()){
    await p.evaluate(scene=>window.setup(scene),scene);
    for(let j=0;j<96;j++){
      const b=await p.evaluate(args=>window.capture(...args),[i,plan.length,j,scene]);
      if(!ff.stdin.write(Buffer.from(b,'base64')))await once(ff.stdin,'drain')
    }
    console.log(i+1,scene[3])
  }
  ff.stdin.end();assert.equal((await done)[0],0);assert.deepEqual(errors,[])
 }finally{ff?.stdin.end();await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
