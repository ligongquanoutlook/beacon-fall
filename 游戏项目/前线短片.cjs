// 独立试演画布与游戏同源音色。按事件时间渲染，保留立体声和各自的触发间隔。
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证'),url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const plan=[
 [0,1,0,'星火陨落','一颗陨石落地，火星在余烬里噼啪作响。'],
 [0,6,1,'陨石风暴','低频冲击更深，四颗碎星接连追击。'],
 [1,1,0,'连锁电弧','一道短促的电流沿尸群跳跃。'],
 [1,6,1,'连锁天罚','连续落雷，能听见延后的滚雷。'],
 [2,1,0,'极寒潮汐','一阵寒风，冰晶凝结。'],
 [2,6,1,'碎晶弹幕','六枚冰锥追击，命中时冰层迸裂。'],
 ['12',0,0,'不落方舟','秦叔 × 沈青    /    修复防线，补充护盾。'],
 ['34',0,0,'电磁猎场','阿烁 × 顾星    /    破除晶甲，压制变异体。'],
 ['45',0,0,'超新星','顾星 × 唐梨    /    引力聚怪，火海灼烧。']
];
const fps=30,len=84,stem='潮汐前线-V10.0';
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true}),errors=[],frames=[];
 let ff;
 try{
  const p=await b.newPage({viewport:{width:1280,height:940},offline:true});
  p.on('pageerror',e=>errors.push(String(e)));await p.goto(url);
  assert.equal(await p.textContent('.story small'),'V10.0');
  await p.evaluate(async({fps,len,count})=>{
   const root=document.createElement('div');root.style='visibility:hidden;position:fixed;inset:0;pointer-events:none';
   document.body.appendChild(root);
   const cv=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
   const board=cv(720,844),c=board.getContext('2d'),pic=cv(1350,5*382),d=pic.getContext('2d');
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
   function setupPair(k){
     run=duetShow(root,noop,noop,Voyage.fresh(),+k[0],+k[1],0,false,record);
     root.querySelector('[data-scale=max]').click()
   }
   window.scene=async args=>{
     [n,[id,lv,,title,desc]]=args;last={};
     accent=typeof id==='string'?'#ffcd71':['#ff9960','#83d5ff','#7bffed'][id];
     if(typeof id==='string')setupPair(id);
     else{
       run=pathShow(root,noop,[0,0,0],()=>{},id,false,record);
       root.querySelector('[data-branch="'+args[1][2]+'"]').click();root.querySelector('[data-testlevel="'+lv+'"]').click()
     }
     if(!art){
       art=new Image();art.src=getComputedStyle(root.querySelector('.pathStage')).backgroundImage.split('url("')[1].split('")')[0];await art.decode()
     }
   };
   const play=(ctx,x,y,w,h)=>{
     const shift=ctx===d?.56:typeof id==='string'?.465:.35;
     ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(art,x,y-w*shift,w,w*854/480);
     ctx.fillStyle='#041c2d61';ctx.fillRect(x,y,w,h);ctx.drawImage(root.querySelector('canvas'),x,y-w*shift,w,w*854/480);ctx.restore()
   };
   window.shot=j=>{
     frameIndex=n*len+j;run(1/fps);
     c.fillStyle='#071621';c.fillRect(0,0,720,844);
     txt('雾 港 尸 潮     /     潮 汐 前 线     V10.0',24,41,19,'#adced5');
     txt('0'+(n+1)+'  /  09',601,41,19,accent);
     txt(title,21,108,44,'#fff6e6');
     c.textAlign='right';txt(lv?'技能   Lv.'+lv:'双人羁绊   /   双五星',695,106,27,accent);c.textAlign='left';
     play(c,20,138,680,599);
     c.fillStyle=accent;c.fillRect(20,134,680,4);
     txt(desc,23,795,26,'#e2f2f4');
     c.fillStyle='#284355';c.fillRect(20,824,680,4);c.fillStyle=accent;c.fillRect(20,824,680*(j+1)/len,4);
     return board.toDataURL('image/jpeg',.955).split(',')[1]
   };
   window.sheet=()=>{
     mute=true;d.fillStyle='#071621';d.fillRect(0,0,pic.width,pic.height);
     for(const [i,q]of Voyage.P.pairs.entries()){
       const x=450*(i%3),y=Math.floor(i/3)*382;
       setupPair(q.key);for(let j=0;j<47;j++)run(1/30);
       play(d,x+9,y+8,432,321);
       word(d,q.name,x+15,y+362,23,'#fff2da');
       const actors=q.key.split('').map(i=>Voyage.crew[+i].name).join(' × ');
       d.textAlign='right';word(d,actors,x+431,y+360,19,'#7df6dd');d.textAlign='left'
     }
     return pic.toDataURL('image/jpeg',.956).split(',')[1]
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
  assert.ok(peak>.08&&peak<1&&clips>25,[peak,clips].join());console.log({peak,clips});
  fs.writeFileSync(path.join(out,'十五组羁绊-V10.0.jpg'),Buffer.from(await p.evaluate(()=>window.sheet()),'base64'));
  assert.deepEqual(errors,[]);
  const wav=path.join(out,stem+'.wav');fs.writeFileSync(wav,Buffer.from(encoded,'base64'));
  ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-i',wav,'-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',path.join(out,stem+'.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  for(const data of frames)if(!ff.stdin.write(data))await once(ff.stdin,'drain');
  ff.stdin.end();assert.equal((await done)[0],0)
 }finally{await b.close();ff?.stdin.end()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
