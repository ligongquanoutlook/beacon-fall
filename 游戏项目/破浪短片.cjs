// 独立试演画布与游戏同源音色。按事件时间渲染，保留立体声和各自的触发间隔。
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证'),url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const plan=[
 ['冰潮','初雪','极地冰冠','近地凝霜，随后结出成片冰晶',2,1,6],
 ['冰潮流派','凛冬冰牢','碎晶弹幕','冰牢困住近处敌人，六枚碎晶追击远处目标',2,6,6],
 ['火雨','熔岩地带','暗金 · 焚城烬','陨星落地，熔隙沿路面蔓延，两侧升起余焰',0,3,6],
 ['机群','侦察机','双机齐射','光束逐级增亮，命中处迸出火花',3,1,6],
 ['掠海编队','交叉扫射','天幕扫射','编队掠过敌群，依次扫过多个目标',3,3,6],
 ['雾笛','冲击波','鲸落长歌','扇形声浪向前展开，击退距离随等级提升',5,1,6],
 ['引力漩涡','黑洞视界','暗金 · 双星蚀','两颗伴星分头牵引主黑洞外侧的敌人',4,6,6],
 ['防线小队','江澜 ＋ 秦叔','顾星 ＋ 沈青','两人搭档出战，观察双倍速下的连发弹道',3,2,6]
];
const fps=30,len=132,stem='破浪回声-V19.0';
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true}),errors=[],frames=[];
 let ff;
 try{
  const p=await b.newPage({viewport:{width:1280,height:940},offline:true});
  p.on('pageerror',e=>errors.push(String(e)));await p.goto(url);
  assert.equal(await p.textContent('.story small'),'V19.0');
  await p.evaluate(async({fps,len,count,list})=>{
   const root=document.createElement('div');root.style='visibility:hidden;position:fixed;inset:0;pointer-events:none';
   document.body.appendChild(root);
   const cv=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
   const board=cv(720,1000),c=board.getContext('2d'),pic=cv(1200,948),d=pic.getContext('2d');
   const word=(ctx,s,x,y,n,col)=>{ctx.font='bold '+n+'px "Microsoft YaHei"';ctx.fillStyle=col;ctx.fillText(s,x,y)};
   const txt=(...args)=>word(c,...args);
   const A=HarborSound,ac=new OfflineAudioContext(2,Math.round(A.hz*count*len/fps),A.hz);
   const limit=ac.createDynamicsCompressor();limit.threshold.value=-13;limit.knee.value=10;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.18;limit.connect(ac.destination);
   let title,desc,combo,bonus,recipe,n,accent,frameIndex=0,sim,active,clips=0,last={},mute=false;
   function record(e,g){
     if(mute)return;
     const cue=A.describe(e,g);if(!cue)return;
     const at=frameIndex/fps,{name,slot,n,vol,pan,gap}=cue;
     if(at-(last[slot]??-2)<gap)return;
     last[slot]=at;
     const pcm=A.sample(name,n,clips++%3),buf=ac.createBuffer(1,pcm.length,A.hz);buf.getChannelData(0).set(pcm);
     const src=ac.createBufferSource(),gain=ac.createGain(),panner=ac.createStereoPanner();
     src.buffer=buf;src.connect(gain);gain.gain.value=vol*.89;gain.connect(panner);panner.pan.value=pan;panner.connect(limit);src.start(at)
   }
   const world=cv(720,1281),art=new Image(),M=Vault.M;
   root.className='mutScene';
   art.src=getComputedStyle(root).backgroundImage.split('url("')[1].split('")')[0];await art.decode();
   function init(i,mode,step=0){
     const profile={paths:[0,0,Number(n===1&&step)],currents:[0,0,0]};
     sim=tideScene(world,i,mode,profile,n===2&&!!step);
     const g=sim.g;
     if(n===2&&step)g.outfit.dark.meteor=true;
     if(n===6&&step)g.outfit.dark.rift=true;
     if(n===7){
       const d=Voyage.fresh();d.team=step?[4,2]:[0,1];d.staff=[0,1,2,4];
       g.watch=Voyage.W.formation(d,Vault);g.pact=Voyage.P.build(d);
       g.team=new Set(d.team);g.leader=d.team[0];g.skills.drone=0;
       g.skills.rapid=mode;g.skills.boost=mode;g.shots=-120;g.left=.08;
       for(const z of g.foes){z.hp=z.max=2300;z.y+=60}
     }
     active=M.data[i]
   }
   function advance(){
     for(let j=0;j<(n===7&&sim.g.skills.rapid===6?4:2);j++)sim.step(1/60,record);
     sim.art.draw(sim.g,1/fps)
   }
   window.scene=([i,a])=>{
     n=i;[title,desc,combo,bonus,recipe]=a;frameIndex=n*len;last={};mute=false;
     init(recipe,a[5]);accent=n===7?'#71e0cf':active.color;window.shotSpec=a
   };
   function play(ctx,x,y,w,h,startY){
     ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
     const off=y-startY*w/480;
     ctx.drawImage(art,x,off,w,w*854/480);ctx.fillStyle='#0517272c';ctx.fillRect(x,y,w,h);
     ctx.drawImage(world,x,off,w,w*854/480);ctx.restore()
   }
   window.shot=j=>{
     const first=j<len/2;frameIndex=n*len+j;const data=window.shotSpec;
     if(j===len/2)init(recipe,data[6],1);
     advance();c.fillStyle='#071621';c.fillRect(0,0,720,1000);
     txt('雾 港 尸 潮   /   破 浪 回 声    V19.0',24,42,20,'#adced5');
     txt('0'+(n+1)+'  /  08',600,42,20,accent);
     txt(title,21,109,46,'#fff6e6');
     c.textAlign='right';txt(n===7?(first?'1×':'2×'):'Lv. '+data[first?5:6],696,107,30,accent);c.textAlign='left';
     play(c,20,138,680,680,n===7?272:n===5?171:102);
     c.fillStyle=accent;c.fillRect(20,134,680,4);
     c.fillStyle='#0e2837';c.fillRect(20,818,680,65);
     txt(data[first?1:2],35,861,26,accent);
     c.textAlign='right';txt(first?'01    /    02':'02    /    02',680,860,20,'#cfe2e1');c.textAlign='left';
     c.font='bold 24px "Microsoft YaHei"';c.fillStyle='#e2f2f4';c.fillText(bonus,23,941,674);
     c.fillStyle='#284355';c.fillRect(20,972,680,4);c.fillStyle=accent;c.fillRect(20,972,680*(j%66+1)/66,4);
     return board.toDataURL('image/jpeg',.934).split(',')[1]
   };
   window.sheet=()=>{
     n=0;mute=true;
     d.fillStyle='#071621';d.fillRect(0,0,1200,948);
     word(d,'雾 港 尸 潮    /    破 浪 回 声     V19.0',28,43,20,'#8de4da');
     word(d,'战场六景',26,101,46,'#fff4d8');
     d.textAlign='right';word(d,'技能试演    /    Lv. 6',1170,94,26,'#c4dbe6');d.textAlign='left';
     const set=[[1,0,49,'凛冬冰牢'],[1,1,27,'碎晶弹幕'],[2,1,57,'熔岩地带'],[4,1,46,'天幕扫射'],[5,1,43,'鲸落长歌'],[6,1,54,'双星蚀']];
     for(let i=0;i<set.length;i++){
       const y=128+Math.floor(i/3)*398,x=28+i%3*386;
       const [scene,step,frame,label]=set[i];n=scene;
       init(list[n][4],6,step);
       for(let k=0;k<frame;k++){
          sim.step(1/60,record);if(k%2===0||k===frame-1)sim.art.draw(sim.g,1/30)
       }
       d.fillStyle='#112936';d.fillRect(x,y,372,382);
       play(d,x,y,372,324,n===5?158:111);
       const col=['#70dcff','#91a9ff','#ffad6a','#f7df7d','#e7a5ff','#ffe5a0'][i];
       d.fillStyle=col;d.fillRect(x,y+324,372,3);
       word(d,label,x+17,y+362,23,col);
       d.textAlign='right';word(d,['冰潮','冰潮','火雨','机群','雾笛','漩涡'][i],x+352,y+362,21,'#d1dee4');d.textAlign='left'
     }
     return pic.toDataURL('image/jpeg',.963).split(',')[1]
   };
   window.bounce=async()=>{
     const y=await ac.startRendering(),n=y.length,wav=new Uint8Array(44+n*4),v=new DataView(wav.buffer);
     const s=(a,t)=>wav.set(new TextEncoder().encode(t),a),u=(a,x)=>v.setUint32(a,x,true),h=(a,x)=>v.setUint16(a,x,true);
     s(0,'RIFF');u(4,n*4+36);s(8,'WAVEfmt ');u(16,16);h(20,1);h(22,2);u(24,A.hz);u(28,4*A.hz);h(32,4);h(34,16);s(36,'data');u(40,4*n);
     const l=y.getChannelData(0),r=y.getChannelData(1);let raw='',peak=0;
     for(let j=0;j<n;j++){peak=Math.max(peak,Math.abs(l[j]),Math.abs(r[j]));h(44+4*j,l[j]*32767);h(46+4*j,r[j]*32767)}
     for(let i=0;i<wav.length;i+=16384)raw+=String.fromCharCode(...wav.subarray(i,i+16384));
     return [btoa(raw),peak,clips]
   }
  },{fps,len,count:plan.length,list:plan});
  fs.writeFileSync(path.join(out,'战场六景-V19.0.jpg'),Buffer.from(await p.evaluate(()=>window.sheet()),'base64'));
  console.log('particles',await p.evaluate(()=>Breakwater.backend));
  assert.deepEqual(errors,[]);
  if(process.argv.includes('--sheet')){
    await p.evaluate(a=>window.scene(a),[7,plan[7]]);
    const view=await p.evaluate(len=>{let x;for(let i=len/2;i<len/2+14;i++)x=window.shot(i);return x},len);
    fs.writeFileSync(path.join(out,'防线小队-V19.0.jpg'),Buffer.from(view,'base64'));
    assert.deepEqual(errors,[]);return
  }
  for(const [n,scene] of plan.entries()){
    await p.evaluate(a=>window.scene(a),[n,scene]);
    for(let j=0;j<len;j++)frames.push(Buffer.from(await p.evaluate(j=>window.shot(j),j),'base64'));
    console.log(n+1,scene[0])
  }
  const [encoded,peak,clips]=await p.evaluate(()=>window.bounce());
  assert.ok(peak>.08&&peak<1&&clips>15,[peak,clips].join());console.log({peak,clips});
  assert.deepEqual(errors,[]);
  const wav=path.join(out,stem+'.wav');fs.writeFileSync(wav,Buffer.from(encoded,'base64'));
  ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-i',wav,'-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',path.join(out,stem+'.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  for(const data of frames)if(!ff.stdin.write(data))await once(ff.stdin,'drain');
  ff.stdin.end();assert.equal((await done)[0],0)
 }finally{await b.close();ff?.stdin.end()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
