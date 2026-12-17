// 独立试演画布与游戏同源音色。按事件时间渲染，保留立体声和各自的触发间隔。
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证'),url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const plan=[
 ['天幕扫射','四机前锋  /  三机补射',6,'#ffca67'],
 ['天幕扫射','前锋 42   /   补射 64    基础伤害',6,'#ffca67'],
 ['掠海编队','五机分头追击前排',5,'#84e5ff'],
 ['磁轨双翼','两条航线在目标处交叉',7,'#a6b6ff'],
 ['幻翼编队','镜像僚机连续突击',5,'#ffc06c'],
 ['冰翼突袭','先减速，再从空中集火',4,'#80e9ff']
];
const fps=30,len=102,stem='穿云机群-V19.3';
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true}),errors=[],frames=[];
 let ff;
 try{
  const p=await b.newPage({viewport:{width:1280,height:940},offline:true});
  p.on('pageerror',e=>errors.push(String(e)));await p.goto(url);
  assert.equal(await p.textContent('.story small'),'V19.3');
  await p.evaluate(async({fps,len,count,list})=>{
   const root=document.createElement('div');root.style='visibility:hidden;position:fixed;inset:0;pointer-events:none';
   document.body.appendChild(root);
   const cv=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
   const board=cv(720,1080),c=board.getContext('2d'),pic=cv(1230,674),d=pic.getContext('2d');
   const word=(ctx,s,x,y,n,col)=>{ctx.font='bold '+n+'px "Microsoft YaHei"';ctx.fillStyle=col;ctx.fillText(s,x,y)};
   const txt=(...args)=>word(c,...args);
   const A=HarborSound,ac=new OfflineAudioContext(2,Math.round(A.hz*count*len/fps),A.hz);
   const limit=ac.createDynamicsCompressor();limit.threshold.value=-13;limit.knee.value=10;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.18;limit.connect(ac.destination);
   let title,desc,n,accent,frameIndex=0,sim,clips=0,last={},mute=false;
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
   window.scene=([i,a])=>{
     n=i;[title,desc,,accent]=a;frameIndex=n*len;last={};mute=false;
     sim=n===4?mutationScene(world,3,5):n===5?polarScene(world,4,true):tideScene(world,3,a[2]);
   };
   window.tally=()=>sim.g.airLog;
   function advance(){
     const steps=n===1?1:2;
     for(let i=0;i<steps;i++)sim.step(1/60,record);
     sim.art.draw(sim.g,steps/60)
   }
   function play(ctx,x,y,w,h,startY){
     ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
     const off=y-startY*w/480;
     ctx.drawImage(art,x,off,w,w*854/480);ctx.fillStyle='#0517272c';ctx.fillRect(x,y,w,h);
     ctx.drawImage(world,x,off,w,w*854/480);ctx.restore()
   }
   window.shot=j=>{
     frameIndex=n*len+j;advance();
     c.fillStyle='#071722';c.fillRect(0,0,720,1080);
     txt('雾 港 尸 潮    /    V19.3      机 群 试 演',20,36,19,'#98c7d2');
     txt('0'+(n+1)+'  /  06',600,37,19,accent);
     txt(title,18,95,42,'#fff4de');
     c.textAlign='right';txt(desc,698,90,22,accent);c.textAlign='left';
     c.fillStyle=accent;c.fillRect(20,114,680,4);
     play(c,20,118,680,855,120);
     const log=sim.g.airLog||{hits:0,damage:0};
     txt('空袭命中',24,1030,22,'#bccfd7');txt(log.hits+' 次',139,1031,28,accent);
     txt('实际扣血',269,1030,22,'#bccfd7');txt(log.damage.toLocaleString('zh-CN'),380,1031,28,accent);
     c.textAlign='right';txt(n===1?'0.5× 慢放':'1× 原速',698,1030,23,'#d9e3e8');c.textAlign='left';
     c.fillStyle='#25414e';c.fillRect(20,1058,680,4);c.fillStyle=accent;c.fillRect(20,1058,680*(j+1)/len,4);
     return board.toDataURL('image/jpeg',.94).split(',')[1]
   };
   window.sheet=()=>{
     window.scene([0,list[0]]);mute=true;
     d.fillStyle='#061723';d.fillRect(0,0,1230,674);
     word(d,'穿云机群',18,51,34,'#fff4da');
     word(d,'天幕扫射   /   Lv. 6',206,49,22,'#ffd085');
     d.textAlign='right';word(d,'雾港尸潮    V19.3',1204,49,21,'#a5ccdd');d.textAlign='left';
     let lastTick=0;
     for(const [i,tick] of [25,54,78].entries()){
       for(let j=lastTick;j<tick;j++){sim.step(1/60,record);if(j%2===0||j===tick-1)sim.art.draw(sim.g,1/30)}
       lastTick=tick;
       const x=18+402*i,y=78,w=390,h=496;
       const col=['#ffc466','#fcecc0','#80ebff'][i];
       play(d,x,y,w,h,116);d.fillStyle=col;d.fillRect(x,y+h,w,3);
       word(d,['起飞','分排扫射','补射后排'][i],x+2,617,24,col);
       const log=sim.g.airLog||{hits:0,damage:0};
       d.textAlign='right';word(d,(tick/60).toFixed(2)+' s',x+w-3,615,18,'#afc2ce');d.textAlign='left';
       word(d,'累计命中 '+log.hits+' 次    /    实际扣血 '+log.damage,x+2,651,18,'#d0dfe4')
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
  fs.writeFileSync(path.join(out,'天幕扫射-V19.3.jpg'),Buffer.from(await p.evaluate(()=>window.sheet()),'base64'));
  assert.deepEqual(errors,[]);if(process.argv.includes('--sheet'))return;
  for(const [n,scene] of plan.entries()){
    await p.evaluate(a=>window.scene(a),[n,scene]);
    for(let j=0;j<len;j++)frames.push(Buffer.from(await p.evaluate(j=>window.shot(j),j),'base64'));
    console.log(n+1,scene[0],await p.evaluate(()=>window.tally()))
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
