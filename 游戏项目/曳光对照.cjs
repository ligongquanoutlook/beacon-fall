// 同种子、60 Hz 的独立演示场景。延长靶子寿命、停用鸣笛，避免选卡或击退打断对比。
'use strict';
const {open,chromium,V,errors,assert}=require('./战役测试工具.cjs');
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),{once}=require('node:events');
const out=path.join(__dirname,'验证'),stem='普攻与宝箱-V19.3',quick=process.argv.includes('--check');
async function record(){
 const b=await chromium.launch({channel:'chrome',headless:true});
 let ff;
 try{
  const d=V.fresh();d.audio=false;
  const {p}=await open(b,1000,900,875,d);
  await p.evaluate(async()=>{
   const sheet=document.getElementById('salvage');await sheet.decode();
   if(sheet.naturalWidth!==1254||sheet.naturalHeight!==1254)throw Error('atlas');
   const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
   const reel=canvas(996,848),ctx=reel.getContext('2d'),width=480;
   const bg=new Image();bg.src=getComputedStyle(document.getElementById('stage')).backgroundImage.split('url("')[1].split('")')[0];await bg.decode();
   const pier=canvas(480,754),deck=pier.getContext('2d');deck.drawImage(bg,0,-36,480,897);
   const shade=deck.createLinearGradient(0,-36,0,861);
   for(const [k,a] of [[0,'#00172561'],[.25,'#00172500'],[.75,'#00132200'],[1,'#001322']])shade.addColorStop(k,a);
   deck.fillStyle=shade;deck.fillRect(0,0,480,754);
   const text=(s,x,y,n,color)=>{ctx.fillStyle=color;ctx.font='bold '+n+'px "Microsoft YaHei",sans-serif';ctx.fillText(s,x,y)};
   function scene(part,side){
    const g=new Harbor.Game(875,true,0,Voyage.fresh()),view=canvas(480,854);view.id='field';
    const art=HarborArt.init(view),rate=part===2?1:side+1;
    let muzzle=0,lands=0,caches=0,shown=0,shots=0;
    g.autoHorn=false;
    if(!part){
      for(const z of g.foes)z.hp=z.max=9999;
      for(let i=0;i<900&&!g.shots;i++){g.events.length=0;g.update(1/60)}
    }else{
      g.foes=[];g.events.length=0;g.nextGroup=60;g.wave=part===1?15:(side?15:10);
      g.night=g.wave>10;g.spawnGroup('b');const z=g.boss;
      z.y=part===1?225:383;z.x=z.base=part===1?170:240;z.since=1;
      if(part===1){
        g.skills.boost=6;g.skills.rapid=6;
        z.hp=z.max=100000;
      }else{
        z.hp=z.max=21;
      }
    }
    const origin=g.shots?g.shots-1:0;
    return function draw(j){
      if(j)for(let i=0;i<rate;i++)g.update(1/60);
      for(const e of g.events){
        if(e.type==='beam'&&!e.side)muzzle++;
        if(e.type==='arrival')lands++;
        if(e.type==='cache')caches++;
        art.event(e,g)
      }
      g.events.length=0;
      const flights=g.flights.map(f=>[f.age,f.life,f.number]);
      art.draw(g,j?rate/60:0,j?1/60:0);
      if(JSON.stringify(flights)!==JSON.stringify(g.flights.map(f=>[f.age,f.life,f.number])))throw Error('render changed shots');
      if(flights.some(([a,l])=>a/l>.05&&a/l<1))shown++;
      shots=g.shots-origin;if(shots!==muzzle)throw Error('shot count');
      const x=12+side*492,col=side?'#ffce77':'#7df3ea';
      text(part===2?'第 '+g.wave+' 波':rate+'×',x+12,51,29,col);
      text(['基础普攻','超频 6 级  ·  能量增幅 6 级','首领掉落'][part],x+(part===2?170:79),50,20,'#eef8fc');
      if(part!==2)text(shots+' 发',x+380,50,21,col);
      ctx.fillStyle=col;ctx.fillRect(x,74,width,3);
      ctx.drawImage(pier,x,77);
      ctx.drawImage(view,0,0,width,754,x,77,width,754);
      return {part,rate,shots,lands,caches,shown}
    }
   }
   let views;
   window.takeShot=(part,frame,kind)=>{
     if(!frame)views=[scene(part,0),scene(part,1)];
     ctx.fillStyle='#071925';ctx.fillRect(0,0,reel.width,reel.height);
     const counts=views.map(v=>v(frame));
     return {counts,img:kind?reel.toDataURL(kind,.957).split(',')[1]:null}
   }
  });
  if(!quick){
   ff=spawn('ffmpeg.exe',['-loglevel','error','-y','-f','image2pipe','-framerate','60','-i','pipe:0','-an','-c:v','libx264','-threads','4','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,stem+'.mp4')],{windowsHide:true,stdio:['pipe','inherit','inherit']})
  }
  const frames=[210,174,103];
  for(let k=0;k<3;k++){
    let last;
    for(let n=0;n<frames[k];n++){
      const still=n===[4,33,58][k];
      const {img,counts}=await p.evaluate(args=>window.takeShot(...args),[k,n,still&&quick?'image/png':!quick?'image/jpeg':null]);
      if(still)fs.writeFileSync(path.join(out,['基础普攻','双倍连射','首领掉落'][k]+'-V19.3.'+(quick?'png':'jpg')),Buffer.from(img,'base64'));
      if(ff&&!ff.stdin.write(Buffer.from(img,'base64')))await once(ff.stdin,'drain');
      last=counts
    }
    console.log(last);
    for(const a of last){assert.ok(a.shown>0&&a.lands>0);assert.equal(a.caches,k===2?1:0)}
    if(k!==2)assert.ok(last[1].shots>last[0].shots);
  }
  if(ff){const done=once(ff,'close');ff.stdin.end();assert.equal((await done)[0],0);ff=null}
  assert.deepEqual(errors,[])
 }finally{if(ff)ff.stdin.end();await b.close()}
}
record().catch(e=>{console.error(e);process.exitCode=1});
