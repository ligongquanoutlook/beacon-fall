// 独立试演画布与游戏同源音色。按事件时间渲染，保留立体声和各自的触发间隔。
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证'),url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const plan=[
 [0,false,'ice','逐浪旗手','冰潮命中旗手，身边的疾行者失去加速。'],
 [1,false,'arc','铆甲卫长','雷电切断金色连线，随从的护盾随之消失。'],
 [3,true,'wait','焚港火雨','蓄力完成，三团火焰依次砸向防线。'],
 [3,true,'lock','破阵反击','点潮核集火，号令中断，首领进入虚弱期。']
];
const fps=30,len=180,stem='破阵之夜-V11.0';
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true}),errors=[],frames=[];
 let ff;
 try{
  const p=await b.newPage({viewport:{width:1280,height:940},offline:true});
  p.on('pageerror',e=>errors.push(String(e)));await p.goto(url);
  assert.equal(await p.textContent('.story small'),'V11.0');
  await p.evaluate(async({fps,len,count})=>{
   const root=document.createElement('div');root.style='visibility:hidden;position:fixed;inset:0;pointer-events:none';
   document.body.appendChild(root);
   const cv=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
   const board=cv(720,1000),c=board.getContext('2d'),pic=cv(1100,1520),d=pic.getContext('2d');
   const word=(ctx,s,x,y,n,col)=>{ctx.font='bold '+n+'px "Microsoft YaHei"';ctx.fillStyle=col;ctx.fillText(s,x,y)};
   const txt=(...args)=>word(c,...args);
   const A=HarborSound,ac=new OfflineAudioContext(2,Math.round(A.hz*count*len/fps),A.hz);
   const limit=ac.createDynamicsCompressor();limit.threshold.value=-13;limit.knee.value=10;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.18;limit.connect(ac.destination);
   let id,lv,title,desc,n,accent,frameIndex=0,run,art,clips=0,last={},mute=false;
   const noop=()=>'';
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
   async function set(k,boss){
     run=frontShow(root,noop,null,0,false,record);
     root.querySelector('[data-front="'+k+'"]').click();
     root.querySelector('[data-scene="'+Number(boss)+'"]').click();
     if(!art){
       art=new Image();art.src=getComputedStyle(root.querySelector('.frontCanvas')).backgroundImage.split('url("')[1].split('")')[0];await art.decode()
     }
   }
   window.scene=async args=>{
     [n,[id,lv,window.act,title,desc]]=args;
     frameIndex=n*len;last={};mute=true;
     await set(id,lv);mute=false;
     if(lv)root.querySelector('#frontReset').click();
     accent=Harbor.F.types[id].color
   };
   function play(ctx,x,y,w,h,startY){
     ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
     const off=y-startY*w/480;
     ctx.drawImage(art,x,off,w,w*854/480);ctx.fillStyle='#05172744';ctx.fillRect(x,y,w,h);
     ctx.drawImage(root.querySelector('canvas'),x,off,w,w*854/480);ctx.restore()
   }
   window.shot=j=>{
     frameIndex=n*len+j;
     if(j===48&&act!=='wait')root.querySelector(act==='lock'?'#frontFocus':'#frontCast').click();
     run(1/fps);
     c.fillStyle='#071621';c.fillRect(0,0,720,1000);
     txt('雾 港 尸 潮    /    破 阵 之 夜    V11.0',24,42,20,'#adced5');
     txt('0'+(n+1)+'  /  04',600,42,20,accent);
     txt(title,21,109,46,'#fff6e6');
     c.textAlign='right';txt(!lv?'先锋  /  弱'+Harbor.F.glyph(id):act==='lock'?'首领  /  集火':'首领  /  蓄力',696,106,27,accent);c.textAlign='left';
     play(c,20,138,680,688,195);
     c.fillStyle=accent;c.fillRect(20,134,680,4);
     c.fillStyle='#00131cdb';c.fillRect(20,826,680,60);
     c.textAlign='center';txt(root.querySelector('#frontState').textContent,360,866,26,'#ffdb99');c.textAlign='left';
     txt(desc,23,947,25,'#e2f2f4');
     c.fillStyle='#284355';c.fillRect(20,977,680,4);c.fillStyle=accent;c.fillRect(20,977,680*(j+1)/len,4);
     return board.toDataURL('image/jpeg',.938).split(',')[1]
   };
   window.sheet=async()=>{
     mute=true;
     d.fillStyle='#071621';d.fillRect(0,0,1100,1520);
     word(d,'雾港尸潮    /    破阵之夜     V11.0',36,53,23,'#8de4da');
     word(d,'先锋与首领号令',33,121,51,'#fff4d8');
     word(d,'先锋靠连线强化同伴。首领蓄力时，点潮核集火，或用克制属性击碎三格。',35,170,24,'#c1d6df');
     for(const [k,a] of Harbor.F.types.entries()){
       const y=209+k*258;
       await set(k,false);
       for(let j=0;j<27;j++)run(1/30);
       d.fillStyle='#112936';d.fillRect(34,y,1032,238);
       play(d,34,y,418,238,170);
       d.fillStyle=a.color;d.fillRect(452,y,5,238);
       word(d,a.name,483,y+50,33,a.color);
       word(d,'弱'+Harbor.F.glyph(k)+'    /    '+Harbor.F.weapons[a.weak],868,y+48,24,'#ffdda8');
       word(d,a.unit+'。',483,y+99,24,'#e1edf0');
       word(d,'首领  ·  '+a.move,483,y+160,25,a.color);
       word(d,a.spell+'。',483,y+201,23,'#d6e2e5')
     }
     return pic.toDataURL('image/jpeg',.94).split(',')[1]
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
    console.log(n+1,scene[3])
  }
  const [encoded,peak,clips]=await p.evaluate(()=>window.bounce());
  assert.ok(peak>.08&&peak<1&&clips>15,[peak,clips].join());console.log({peak,clips});
  fs.writeFileSync(path.join(out,'先锋与首领号令-V11.0.jpg'),Buffer.from(await p.evaluate(()=>window.sheet()),'base64'));
  assert.deepEqual(errors,[]);
  const wav=path.join(out,stem+'.wav');fs.writeFileSync(wav,Buffer.from(encoded,'base64'));
  ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-i',wav,'-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',path.join(out,stem+'.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  for(const data of frames)if(!ff.stdin.write(data))await once(ff.stdin,'drain');
  ff.stdin.end();assert.equal((await done)[0],0)
 }finally{await b.close();ff?.stdin.end()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
