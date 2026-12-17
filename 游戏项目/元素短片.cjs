// 将双屏试演中的两块实战画布直接输出为 30 帧对照短片。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证');
const url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const plan=[
 [0,[0,0],[3,6],'火雨   /   熔岩地带','3 级留下火海，6 级扩大范围，灼烧地面持续 3.35 秒。'],
 [0,[0,1],[6,6],'火雨   /   满级流派','左侧的熔岩灼烧途经的目标，右侧的 4 颗碎星分批追击。'],
 [1,[1,1],[3,6],'雷电   /   连锁天罚','蓝白电流沿尸群传递，追击雷从 3 次增加到 6 次。'],
 [1,[0,1],[6,6],'雷电   /   满级流派','左侧的雷域持续放电 2.6 秒，右侧的追击雷可折返同一目标。'],
 [2,[1,1],[3,6],'冰潮   /   碎晶弹幕','3 级射出 3 枚冰锥，6 级射出 6 枚，命中时炸开。'],
 [2,[0,1],[6,6],'冰潮   /   满级流派','左侧的冰牢延长冻结时间，右侧的碎晶追踪被冰封的目标。']
];
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true}),errors=[];
 let ff;
 try{
  const p=await browser.newPage({viewport:{width:1260,height:940},offline:true});
  p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(url);
  assert.equal(await p.textContent('.story small'),'V9.0');
  await p.evaluate(async()=>{
    const V=Voyage;
    const roots=[0,1].map(()=>{
      const el=document.createElement('div');el.style='visibility:hidden;position:fixed;inset:0;pointer-events:none';
      return document.body.appendChild(el)
    });
    const textOnly=()=>'';
    const frame=document.createElement('canvas'),ctx=frame.getContext('2d');
    frame.width=1080;frame.height=690;
    const text=(t,x,y,s,col)=>{ctx.font='bold '+s+'px "Microsoft YaHei"';ctx.fillStyle=col;ctx.fillText(t,x,y)};
    let shots,art,labels,colors;
    window.setup=async ([id,routes,levels])=>{
      const k=V.T.keys[id],color=V.T.color[k];
      colors=['#bbe0ee',color];
      labels=levels.map((lv,i)=>V.T.branches[k][routes[i]][0]+'   Lv.'+lv);
      shots=roots.map((root,i)=>{
        const tick=pathShow(root,textOnly,[0,0,0],()=>{},id);
        root.querySelector('[data-branch="'+routes[i]+'"]').click();
        root.querySelector('[data-testlevel="'+levels[i]+'"]').click();
        return tick
      });
      const style=getComputedStyle(roots[0].querySelector('.pathStage'));
      art=new Image();art.src=style.backgroundImage.split('url("')[1].split('")')[0];await art.decode()
    };
    window.capture=(n,count,j,[id,routes,levels,title,desc])=>{
      const dt=j>=16&&j<48?1/60:1/30;
      ctx.fillStyle='#05131f';ctx.fillRect(0,0,1080,690);
      text(title,21,53,34,'#fff3e1');text('雾港尸潮    /    流派试演    V9.0',725,49,23,'#a7c2cf');
      for(const [i,tick] of shots.entries()){
        tick(dt);
        const root=roots[i],canvas=root.querySelector('canvas');
        const x=20+529*i,y=135,w=511,h=472,col=colors[i];
        ctx.fillStyle='#123346';ctx.fillRect(x,77,w,58);
        text(labels[i],x+15,115,28,col);
        const note=root.querySelector('#pathTicks').textContent;
        ctx.textAlign='right';text(note,x+w-17,115,22,'#d5e7f4');ctx.textAlign='left';
        ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
        ctx.drawImage(art,x,y-172,w,909);
        ctx.fillStyle='#0517215e';ctx.fillRect(x,y,w,h);
        ctx.drawImage(canvas,x,y-172,w,909);ctx.restore();
        ctx.fillStyle=col;ctx.fillRect(x,y-3,w,3);
      }
      text(desc,24,657,26,'#eaf8fc');
      ctx.fillStyle='#ff7d45';ctx.fillRect(20,680,1040*(n+(j+1)/96)/count,5);
      return frame.toDataURL('image/jpeg',.965).split(',')[1]
    }
  });
  ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'元素狂潮-V9.0.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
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
