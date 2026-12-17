// 独立试演画布与游戏同源音色。按事件时间渲染，保留立体声和各自的触发间隔。
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证'),url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const D=require('./源码/engine.js').D,L=require('./源码/vault.js');
const R=require('./源码/engine.js').R,plan=[4,1,0,2,3,5].map(i=>{const s=D.kits[i];return [s.name,s.desc,R.branches[s.k][0][0],R.branches[s.k][0][1],i]});
const fps=30,len=150,stem='星渊裂变-V16.0';
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true}),errors=[],frames=[];
 let ff;
 try{
  const p=await b.newPage({viewport:{width:1280,height:940},offline:true});
  p.on('pageerror',e=>errors.push(String(e)));await p.goto(url);
  assert.equal(await p.textContent('.story small'),'V16.0');
  await p.evaluate(async({fps,len,count})=>{
   const root=document.createElement('div');root.style='visibility:hidden;position:fixed;inset:0;pointer-events:none';
   document.body.appendChild(root);
   const cv=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
   const board=cv(720,1000),c=board.getContext('2d'),pic=cv(1100,1800),d=pic.getContext('2d');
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
   function init(i,mode){
     sim=tideScene(world,i,mode);active=M.data[i];if(i===1&&mode===3)sim.g.arcs=1
   }
   function advance(){
     sim.step(1/60,record);sim.step(1/60,record);sim.art.draw(sim.g,1/fps)
   }
   window.scene=([i,a])=>{
     n=i;[title,desc,combo,bonus,recipe]=a;frameIndex=n*len;last={};mute=false;
     init(recipe,3);accent=active.color
   };
   function play(ctx,x,y,w,h,startY){
     ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
     const off=y-startY*w/480;
     ctx.drawImage(art,x,off,w,w*854/480);ctx.fillStyle='#0517272c';ctx.fillRect(x,y,w,h);
     ctx.drawImage(world,x,off,w,w*854/480);ctx.restore()
   }
   window.shot=j=>{
     const mix=j<len/2;frameIndex=n*len+j;if(j===len/2)init(recipe,6);advance();
     c.fillStyle='#071621';c.fillRect(0,0,720,1000);
     txt('雾 港 尸 潮    /    星 渊 裂 变    V16.0',24,42,20,'#adced5');
     txt('0'+(n+1)+'  /  06',600,42,20,accent);
     txt(mix?combo:title,21,109,46,'#fff6e6');
     c.textAlign='right';txt(active.short+(mix?'  /  3 级分支':'  /  6 级终潮'),696,106,26,accent);c.textAlign='left';
     play(c,20,138,680,680,recipe===1?74:recipe===4?153:151);
     c.fillStyle=accent;c.fillRect(20,134,680,4);
     c.fillStyle='#0e2837';c.fillRect(20,818,680,65);
     txt(mix?'技能 3 级激活分支':'技能 6 级自动释放终潮',35,861,24,accent);
     c.textAlign='right';txt('技能伤害  '+(sim.g.dealt[active.k]||0),682,861,24,'#ffedc6');c.textAlign='left';
     c.font='bold 23px "Microsoft YaHei"';c.fillStyle='#e2f2f4';c.fillText(mix?bonus:desc,23,941,674);
     c.fillStyle='#284355';c.fillRect(20,972,680,4);c.fillStyle=accent;c.fillRect(20,972,680*(j+1)/len,4);
     return board.toDataURL('image/jpeg',.942).split(',')[1]
   };
   window.sheet=()=>{
     mute=true;
     d.fillStyle='#071621';d.fillRect(0,0,1100,1800);
     word(d,'雾港尸潮    /    星渊裂变     V16.0',36,54,23,'#8de4da');
     word(d,'六系分支与终潮',33,121,51,'#fff4d8');
     word(d,'3 级激活分支，5 级强化，6 级释放终潮。每系两种分支，局内选卡时可免费切换。',35,173,24,'#c1d6df');
     for(const [k,a] of M.data.entries()){
       const y=207+k*244;
       init(k,6);
       for(let j=0;j<[33,20,26,26,24,21][k];j++)advance();
       d.fillStyle='#112936';d.fillRect(34,y,1032,226);
       play(d,34,y,336,226,[235,211,220,214,239,241][k]);
       d.fillStyle=a.color;d.fillRect(370,y,5,226);
       word(d,Harbor.D.kits[k].name,403,y+53,34,a.color);
       d.textAlign='right';word(d,'0'+(k+1)+'   /   '+a.short,1032,y+51,24,'#bed8e0');d.textAlign='left';
       const item=Harbor.D.kits[k];
       d.font='bold 23px "Microsoft YaHei"';d.fillStyle='#edf5f5';
       d.fillText(item.desc,405,y+101,619);
       word(d,Harbor.R.branches[item.k].map(a=>a[0]).join('   /   '),405,y+156,23,'#ffda93');
       d.font='bold 22px "Microsoft YaHei"';d.fillStyle='#c2dfe8';const l=Harbor.R.legends[k];d.fillText('传说 · '+l.name+'　'+l.desc,405,y+194,618);
     }
     word(d,'从首页「技能图谱」选择流派，点击「试演与分支」，可切换等级、分支与传说词条。',35,1712,24,'#ffdc92');
     word(d,'点战斗上方的王冠切换队长自动或手动。战后展开排行，查看伤害、首领、击退与控制。',35,1757,22,'#c1d6df');
     return pic.toDataURL('image/jpeg',.95).split(',')[1]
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
  },{fps,len,count:plan.length});
  for(const [n,scene] of plan.entries()){
    await p.evaluate(a=>window.scene(a),[n,scene]);
    for(let j=0;j<len;j++)frames.push(Buffer.from(await p.evaluate(j=>window.shot(j),j),'base64'));
    console.log(n+1,scene[0])
  }
  const [encoded,peak,clips]=await p.evaluate(()=>window.bounce());
  assert.ok(peak>.08&&peak<1&&clips>15,[peak,clips].join());console.log({peak,clips});
  fs.writeFileSync(path.join(out,'六系分支与终潮-V16.0.jpg'),Buffer.from(await p.evaluate(()=>window.sheet()),'base64'));
  assert.deepEqual(errors,[]);
  const wav=path.join(out,stem+'.wav');fs.writeFileSync(wav,Buffer.from(encoded,'base64'));
  ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-i',wav,'-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',path.join(out,stem+'.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  for(const data of frames)if(!ff.stdin.write(data))await once(ff.stdin,'drain');
  ff.stdin.end();assert.equal((await done)[0],0)
 }finally{await b.close();ff?.stdin.end()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
