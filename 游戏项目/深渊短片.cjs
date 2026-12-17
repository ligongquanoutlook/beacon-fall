// 独立试演画布与游戏同源音色。按事件时间渲染，保留立体声和各自的触发间隔。
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证'),url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
const plan=[
 ['三峰火山','主峰喷发，两座小火山一起点燃周围的敌人。'],
 ['逐影雷暴','雷云移动追击，第二道闪电劈向附近的目标。'],
 ['冰晶连爆','受冻敌人倒下后，冰棱飞出，命中时再次炸开。'],
 ['幻翼编队','两架僚机同时扫掠，交点上的敌人受到两次伤害。'],
 ['双星潮汐','两个引力核绕中心旋转，牵引沿途敌人。'],
 ['冰海回澜','雾笛自动响起，潮墙来回冻结敌群。']
];
const fps=30,len=120,stem='深渊远征-V14.0';
async function run(){
 const b=await chromium.launch({channel:'chrome',headless:true}),errors=[],frames=[];
 let ff;
 try{
  const p=await b.newPage({viewport:{width:1280,height:940},offline:true});
  p.on('pageerror',e=>errors.push(String(e)));await p.goto(url);
  assert.equal(await p.textContent('.story small'),'V14.0');
  await p.evaluate(async({fps,len,count})=>{
   const root=document.createElement('div');root.style='visibility:hidden;position:fixed;inset:0;pointer-events:none';
   document.body.appendChild(root);
   const cv=(w,h)=>{const o=document.createElement('canvas');o.width=w;o.height=h;return o};
   const board=cv(720,1000),c=board.getContext('2d'),pic=cv(1100,1800),d=pic.getContext('2d');
   const word=(ctx,s,x,y,n,col)=>{ctx.font='bold '+n+'px "Microsoft YaHei"';ctx.fillStyle=col;ctx.fillText(s,x,y)};
   const txt=(...args)=>word(c,...args);
   const A=HarborSound,ac=new OfflineAudioContext(2,Math.round(A.hz*count*len/fps),A.hz);
   const limit=ac.createDynamicsCompressor();limit.threshold.value=-13;limit.knee.value=10;limit.ratio.value=5;limit.attack.value=.004;limit.release.value=.18;limit.connect(ac.destination);
   let title,desc,n,accent,frameIndex=0,sim,active,clips=0,last={},mute=false;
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
     sim=mutationScene(world,i,mode);active=sim.g.morph.states[M.data[i].k]
   }
   function advance(){
     sim.step(1/60,record);sim.step(1/60,record);sim.art.draw(sim.g,1/fps)
   }
   window.scene=([i,a])=>{
     n=i;[title,desc]=a;frameIndex=n*len;last={};mute=false;
     init(n,5);accent=active.color
   };
   function play(ctx,x,y,w,h,startY){
     ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
     const off=y-startY*w/480;
     ctx.drawImage(art,x,off,w,w*854/480);ctx.fillStyle='#0517272c';ctx.fillRect(x,y,w,h);
     ctx.drawImage(world,x,off,w,w*854/480);ctx.restore()
   }
   window.shot=j=>{
     frameIndex=n*len+j;advance();
     c.fillStyle='#071621';c.fillRect(0,0,720,1000);
     txt('雾 港 尸 潮    /    深 渊 远 征    V14.0',24,42,20,'#adced5');
     txt('0'+(n+1)+'  /  06',600,42,20,accent);
     txt(title,21,109,46,'#fff6e6');
     c.textAlign='right';txt(active.short+'  /  二次异变',696,106,26,accent);c.textAlign='left';
     play(c,20,138,680,680,138);
     c.fillStyle=accent;c.fillRect(20,134,680,4);
     c.fillStyle='#0e2837';c.fillRect(20,818,680,65);
     txt(n===5?'自动鸣笛  '+sim.g.horns+' 次':active.name+'   ×   首领遗珍',35,861,24,accent);
     c.textAlign='right';txt('追加命中  '+active.hits+' 次',682,861,24,'#ffedc6');c.textAlign='left';
     txt(desc,23,941,24,'#e2f2f4');
     c.fillStyle='#284355';c.fillRect(20,972,680,4);c.fillStyle=accent;c.fillRect(20,972,680*(j+1)/len,4);
     return board.toDataURL('image/jpeg',.942).split(',')[1]
   };
   window.sheet=()=>{
     mute=true;
     d.fillStyle='#071621';d.fillRect(0,0,1100,1800);
     word(d,'雾港尸潮    /    深渊远征     V14.0',36,54,23,'#8de4da');
     word(d,'六系二次异变',33,121,51,'#fff4d8');
     word(d,'佩戴一件首领遗珍，搭配同系两件史诗或传说装备。原有技能和传说觉醒继续生效。',35,173,24,'#c1d6df');
     for(const [k,a] of M.data.entries()){
       const y=207+k*244;
       init(k,5);
       for(let j=0;j<[48,34,16,28,41,42][k];j++)advance();
       d.fillStyle='#112936';d.fillRect(34,y,1032,226);
       play(d,34,y,336,226,[241,224,247,234,246,256][k]);
       d.fillStyle=a.color;d.fillRect(370,y,5,226);
       word(d,M.forms[k].name,403,y+53,34,a.color);
       d.textAlign='right';word(d,'0'+(k+1)+'   /   '+a.short,1032,y+51,24,'#bed8e0');d.textAlign='left';
       const info=[
         ['陨石落地后，主峰带动两座小火山喷发。','侧峰会点燃覆盖范围内的敌人。'],
         ['雷云一边移动，一边追击靠近防线的敌人。','落雷还会劈中附近的第二个目标。'],
         ['受冻敌人倒下后，冰棱沿直线飞出。','每枚冰棱命中时，会再引发一次范围冰爆。'],
         ['镜像僚机与本体从两个方向同时掠过。','交叉航线上的敌人会受到两次伤害。'],
         ['两个引力核绕中心旋转。','普通敌人被拖进漩涡，末段坍缩伤害翻倍。'],
         ['雾笛自动释放，优先打断首领。','潮墙往返时，额外造成冰伤和短暂冻结。']
       ][k];
       word(d,info[0],405,y+103,24,'#edf5f5');
       word(d,info[1],405,y+137,24,'#edf5f5');
       word(d,a.name+'    →    '+M.forms[k].name,405,y+194,23,a.color)
     }
     word(d,'首页点「异变」，切换到「二次」即可试演。击败世界首领或深渊首层可以获得遗珍。',35,1712,24,'#ffdc92');
     word(d,'每章末关通关极夜后开放深渊。潮盾每局可用一次，开启后防线免伤 5 秒。',35,1757,23,'#c1d6df');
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
  fs.writeFileSync(path.join(out,'六系二次异变-V14.0.jpg'),Buffer.from(await p.evaluate(()=>window.sheet()),'base64'));
  assert.deepEqual(errors,[]);
  const wav=path.join(out,stem+'.wav');fs.writeFileSync(wav,Buffer.from(encoded,'base64'));
  ff=spawn('ffmpeg.exe',['-y','-v','error','-f','image2pipe','-framerate','30','-i','pipe:0','-i',wav,'-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',path.join(out,stem+'.mp4')],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const done=once(ff,'close');
  for(const data of frames)if(!ff.stdin.write(data))await once(ff.stdin,'drain');
  ff.stdin.end();assert.equal((await done)[0],0)
 }finally{await b.close();ff?.stdin.end()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
