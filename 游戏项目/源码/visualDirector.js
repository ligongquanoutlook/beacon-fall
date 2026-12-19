/* 视觉总监层：只读取战斗事件与状态，不参与伤害、随机数、命中或存档计算。 */
const FogportVisual=(()=>{
  'use strict';
  const W=480,H=854,TAU=Math.PI*2;
  const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const hash=i=>{const x=Math.sin(i*91.731+17.17)*43758.5453;return x-Math.floor(x)};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let canvas,ctx,stage,backdrop,enabled=true,time=0,last=0,flash=0,impact=0,wave=0,ward=0,budget=1;
  let pulses=[],residue=[],ripples=[],flows=[],lastEvent='',combo=0,lastCombo=0;
  const palette={meteor:'#ff8a3d',fire:'#ffb04a',ice:'#76eaff',frost:'#76eaff',arc:'#9bbcff',storm:'#9bbcff',rift:'#c58aff',siren:'#ff9edb',horn:'#ff9edb',drone:'#ffd071',shard:'#76eaff'};
  function makeBackdrop(){
    const b=document.createElement('canvas');b.width=W;b.height=H;
    const c=b.getContext('2d');
    const vignette=c.createRadialGradient(W*.5,H*.46,H*.2,W*.5,H*.48,H*.68);
    vignette.addColorStop(0,'rgba(1,8,14,0)');vignette.addColorStop(.6,'rgba(1,8,14,.03)');vignette.addColorStop(.84,'rgba(1,8,14,.22)');vignette.addColorStop(1,'rgba(1,7,12,.54)');
    c.fillStyle=vignette;c.fillRect(0,0,W,H);
    const top=c.createLinearGradient(0,0,0,140);top.addColorStop(0,'rgba(2,12,19,.28)');top.addColorStop(1,'rgba(2,12,19,0)');c.fillStyle=top;c.fillRect(0,0,W,140);
    const floor=c.createLinearGradient(0,H*.74,0,H);floor.addColorStop(0,'rgba(2,10,18,0)');floor.addColorStop(1,'rgba(2,10,18,.24)');c.fillStyle=floor;c.fillRect(0,H*.74,W,H*.26);
    c.globalAlpha=.035;c.strokeStyle='#a7d8dc';c.lineWidth=.5;
    for(let y=0;y<H;y+=5){c.beginPath();c.moveTo(0,y+.5);c.lineTo(W,y+.5);c.stroke()}
    return b
  }
  function install(){
    stage=document.getElementById('stage');if(!stage||document.getElementById('visualLayer'))return;
    canvas=document.createElement('canvas');canvas.id='visualLayer';canvas.width=W;canvas.height=H;canvas.setAttribute('aria-hidden','true');
    const frame=document.createElement('div');frame.className='stage-frame';frame.setAttribute('aria-hidden','true');
    frame.innerHTML='<span class="frame-corner tl"></span><span class="frame-corner tr"></span><span class="frame-corner bl"></span><span class="frame-corner br"></span><span class="frame-rule left"></span><span class="frame-rule right"></span><span class="frame-code">WEST PIER / VISUAL LINK</span>';
    stage.append(frame,canvas);ctx=canvas.getContext('2d');backdrop=makeBackdrop();
    document.body.classList.add('visual-v2','visual-v3','visual-v4');
    new ResizeObserver(()=>{if(canvas)ctx.setTransform(1,0,0,1,0,0)}).observe(stage)
  }
  function addPulse(x,y,color,r=54,life=.46,kind='ring'){
    if(pulses.length>36)pulses.shift();
    pulses.push({x,y,color,r,life,age:0,kind})
  }
  function addRipple(color,r=170,life=.8,wide=true){
    if(ripples.length>12)ripples.shift();ripples.push({color,r,life,age:0,wide})
  }
  function residueAt(x,y,color,kind){
    if(residue.length>24)residue.shift();residue.push({x,y,color,kind,life:kind==='frost'?4.2:kind==='scorch'?5.4:3.2,age:0,seed:Math.floor(hash(x*3+y*7)*1000)})
  }
  function addFlow(kind,x,y,color,r,life){
    if(flows.length>22)flows.shift();
    flows.push({kind,x,y,color,r,life,age:0,seed:Math.floor(hash(x*5.1+y*8.7)*997)})
  }
  // 地面语义层直接绘制在战场角色之前；复用主画布含震屏的世界变换，覆盖层只保留前景氛围与战术标记。
  function ground(target,g,dim=1,dt=0){
    if(!target||!enabled||!g)return;
    const previous=ctx;ctx=target;
    ctx.save();
    drawRipples(dt,dim);drawResidue(dt,dim);drawFlows(dt,dim);
    ctx.restore();ctx=previous
  }
  function protectSilhouettes(g){
    // 用软边 alpha 切口把人物从覆盖层中“挖”出来，强光技能不能吞掉剪影。
    ctx.save();ctx.globalCompositeOperation='destination-out';
    for(const z of g?.foes||[]){
      if(!Harbor.inRange(z))continue;
      const s=z.size,boss=z.kind==='b',elite=z.kind==='t'||z.kind==='k';
      ctx.save();ctx.translate(z.x,z.y-(boss?39:25)*s);ctx.scale((boss?30:elite?22:17)*s,(boss?58:elite?43:35)*s);
      const cut=ctx.createRadialGradient(0,0,.18,0,0,1);cut.addColorStop(0,'rgba(0,0,0,.98)');cut.addColorStop(.72,'rgba(0,0,0,.92)');cut.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=cut;ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.fill();ctx.restore()
    }
    const seats=g?.team?.length>1?[240,317]:[240];
    for(const x of seats){
      ctx.save();ctx.translate(x,666);ctx.scale(24,38);
      const cut=ctx.createRadialGradient(0,0,.15,0,0,1);cut.addColorStop(0,'rgba(0,0,0,.98)');cut.addColorStop(.74,'rgba(0,0,0,.9)');cut.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=cut;ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.fill();ctx.restore()
    }
    ctx.restore()
  }
  function drawThreatRims(g){
    // 切口之外仅留一圈冷/暖轮廓光，帮助小尺寸角色从烟尘中分离。
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(const z of g?.foes||[]){
      if(!Harbor.inRange(z))continue;
      const elite=z.kind==='t'||z.kind==='k'||z.kind==='b'||z.elite;
      if(!elite&&budget>.72)continue;
      const s=z.size,y=z.y-(z.kind==='b'?39:25)*s,rx=(z.kind==='b'?30:elite?22:17)*s,ry=(z.kind==='b'?58:elite?43:35)*s;
      ctx.globalAlpha=(elite?.24:.12)*(1.15-budget*.3);
      ctx.strokeStyle=z.cold>0?'#8ff6ff':z.sunder>0?'#ffd071':z.kind==='b'?'#ff9a66':'#9be8e2';ctx.lineWidth=elite?1.4:.8;
      ctx.beginPath();ctx.ellipse(z.x,y,rx,ry,0,Math.PI*.92,Math.PI*2.08);ctx.stroke()
    }
    ctx.restore()
  }
  function drawForegroundWeather(g,dt){
    if(reduced)return;
    ctx.save();
    const wet=g?.weather||g?.night;
    // 前景雨丝与浪沫单独成层，经过角色时被软边切口削弱。
    ctx.globalAlpha=wet?.2:.11;ctx.strokeStyle='#b9e7ee';ctx.lineWidth=.65;
    for(let i=0;i<26;i++){
      const speed=90+hash(i+91)*150,x=(hash(i+17)*W+time*speed*.18)%W,y=(hash(i+53)*H+time*speed)%H;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2.5,y+8+hash(i+7)*10);ctx.stroke()
    }
    if(g?.weather){
      ctx.globalAlpha=.16;ctx.fillStyle='#d7fbff';
      for(let i=0;i<12;i++){
        const x=(hash(i+301)*W+Math.sin(time*.7+i)*18)%W,y=620+hash(i+77)*120-time*(8+hash(i)*10)%40;
        ctx.beginPath();ctx.ellipse(x,y,1.2+hash(i)*2.2,.55,0,0,TAU);ctx.fill()
      }
    }
    // 缓慢横穿的前景雾带，制造纵深而不是均匀糊屏。
    ctx.globalAlpha=1;
    for(let i=0;i<3;i++){
      const y=390+i*118+Math.sin(time*.18+i)*16,x=((time*(4+i*2)+i*211)%760)-140;
      const fog=ctx.createLinearGradient(0,y,0,y+54);fog.addColorStop(0,'rgba(151,205,211,0)');fog.addColorStop(.55,'rgba(151,205,211,.026)');fog.addColorStop(1,'rgba(151,205,211,0)');
      ctx.fillStyle=fog;ctx.fillRect(x,y,W,54)
    }
    ctx.restore()
  }
  function event(e,g){
    if(!enabled||!g)return;
    lastEvent=e.type;
    const p=e.z?{x:e.z.x,y:e.z.y}:e.x!==undefined?{x:e.x,y:e.y}:null;
    const color=palette[e.k]||palette[e.type];
    // 六系分别使用扩散、结晶、折线、内旋、推进与速度矢量，不再共用一种圆环语言。
    if(p&&e.type==='seal'){
      if(e.k==='meteor')addFlow('fire',p.x,p.y,palette.meteor,e.r||76,.72);
      else if(e.k==='frost')addFlow('frost',p.x,p.y,palette.frost,e.r||82,.82);
      else if(e.k==='arc')addFlow('arc',p.x,p.y,palette.arc,e.r||58,.42);
      else if(e.k==='rift')addFlow('rift',p.x,p.y,palette.rift,e.r||86,.95);
      else if(e.k==='siren')addFlow('horn',W/2,674,palette.siren,190,.8);
      else if(e.k==='drone')addFlow('drone',p.x,p.y,palette.drone,54,.5)
    }
    if(p&&e.type==='ice')addFlow('frost',p.x,p.y,color,e.r||64,.72);
    else if(p&&(e.type==='meteor'||e.type==='darkHit'&&e.k==='meteor'))addFlow('fire',p.x,p.y,color,e.r||72,.62);
    else if(p&&(e.type==='arc'||e.type==='storm'||e.type==='darkHit'&&e.k==='arc'))addFlow('arc',p.x,p.y,color||palette.arc,e.r||48,.34);
    else if(p&&(e.type==='rift'||e.type==='collapse'))addFlow('rift',p.x,p.y,color||palette.rift,e.r||70,.88);
    else if(e.type==='horn')addFlow('horn',W/2,674,palette.siren,210,.78);
    else if(p&&e.type==='hit'&&e.air)addFlow('drone',p.x,p.y,palette.drone,30,.32);
    if(e.type==='ice'&&p){residueAt(p.x,p.y,color,'frost');addPulse(p.x,p.y,color,e.r||64,.56,'frost');impact=Math.max(impact,.34)}
    else if((e.type==='meteor'||e.type==='darkHit'&&e.k==='meteor')&&p){residueAt(p.x,p.y,color,'scorch');addPulse(p.x,p.y,color,e.r||72,.6,'fire');impact=Math.max(impact,.5);flash=Math.max(flash,.1)}
    else if((e.type==='arc'||e.type==='darkHit'&&e.k==='arc')&&p){addPulse(p.x,p.y,color,e.r||48,.3,'arc');impact=Math.max(impact,.18)}
    else if((e.type==='rift'||e.type==='collapse')&&p){addPulse(p.x,p.y,color,e.r||70,.9,'rift');impact=Math.max(impact,.25)}
    else if(e.type==='horn'){addRipple(color,210,.85);impact=Math.max(impact,.22)}
    else if(e.type==='shelter'){ward=1;addRipple('#79f6ff',260,1,false);impact=Math.max(impact,.35)}
    else if(e.type==='hit'&&p&&(e.source==='main'||e.air)){addPulse(p.x,p.y-14,e.air?'#ffd071':palette[e.source]||'#ffe2a0',e.air?24:13,.2,'hit');if(e.air)impact=Math.max(impact,.12)}
    else if(e.type==='superhit'&&p){addPulse(p.x,p.y,color||'#ffe1a0',e.last?105:58,e.last?.62:.34,'burst');impact=Math.max(impact,e.last?.9:.35);if(e.last)flash=Math.max(flash,.16)}
    else if(e.type==='down'&&p){addPulse(p.x,p.y-12,({ice:'#a9f7ff',fire:'#ffb257',spark:'#a4cbff',void:'#c391ff'})[e.finish]||'#ffd083',22,.3,'hit')}
    else if(e.type==='shatter'||e.type==='unseal'||e.type==='interrupt'){addRipple(e.type==='unseal'?'#8effea':'#ffe18b',120,.55,false);impact=Math.max(impact,.45)}
    else if(e.type==='tacticalBomb'&&p){addPulse(p.x,p.y,'#7affea',e.r||115,.62,'burst');impact=Math.max(impact,.68);flash=Math.max(flash,.14)}
    else if(e.type==='tacticalRepair'){addRipple('#7effc4',240,.8,false);impact=Math.max(impact,.28)}
    else if(e.type==='tacticalOverload'){addRipple('#ffbc62',270,.95,false);impact=Math.max(impact,.4)}
    else if(e.type==='earlyWave'){addRipple('#8effe3',220,.75,false);impact=Math.max(impact,.2)}
    else if(e.type==='quake'){impact=1;flash=.28}
    else if(e.type==='breach'){impact=Math.max(impact,.55);flash=.18}
    else if(e.type==='wave'){wave=1;addRipple('#ffb15c',300,1.2,false)}
  }
  function drawFlows(dt,dim=1){
    flows=flows.filter(f=>(f.age+=dt)<f.life);
    for(const f of flows){
      const u=f.age/f.life,ease=1-(1-u)**3,seed=f.seed;
      ctx.save();ctx.translate(f.x,f.y);ctx.globalAlpha=(1-u)**1.45*.58*dim;
      if(f.kind==='fire'){
        ctx.globalCompositeOperation='source-over';
        const r=f.r*(.38+ease*.72),grad=ctx.createRadialGradient(0,0,2,0,0,r);
        grad.addColorStop(0,'#fff0b5b8');grad.addColorStop(.2,f.color+'8c');grad.addColorStop(.58,'#7d261b66');grad.addColorStop(1,'#160d1300');
        ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();
        ctx.globalCompositeOperation='lighter';
        for(let i=0;i<11;i++){
          const a=i*2.399+seed,d=r*(.38+.62*hash(seed+i)),len=5+16*hash(seed+i+30)*(1-u);
          ctx.strokeStyle=i%3?'#ffb04a':'#fff0b0';ctx.lineWidth=1.2;ctx.beginPath();
          ctx.moveTo(Math.cos(a)*d*.42,Math.sin(a)*d*.28);ctx.quadraticCurveTo(Math.cos(a+.18)*d*.72,Math.sin(a+.18)*d*.45-5,Math.cos(a)*d,Math.sin(a)*d*.55-len);ctx.stroke()
        }
      }else if(f.kind==='frost'){
        ctx.globalCompositeOperation='screen';ctx.scale(1,.58);
        for(let i=0;i<9;i++){
          const a=i*2.399+seed*.01,d=f.r*(.35+ease*.7),bend=(hash(seed+i)-.5)*.34;
          ctx.strokeStyle=i%2?'#d9fbff':'#76eaff';ctx.lineWidth=i%3?1:.65;ctx.beginPath();ctx.moveTo(0,0);
          ctx.lineTo(Math.cos(a+bend)*d*.46,Math.sin(a+bend)*d*.46);ctx.lineTo(Math.cos(a-bend*.4)*d*.72,Math.sin(a-bend*.4)*d*.72);ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d);ctx.stroke();
          if(i%2===0){ctx.globalAlpha*=.55;ctx.beginPath();ctx.moveTo(Math.cos(a)*d*.58,Math.sin(a)*d*.58);ctx.lineTo(Math.cos(a+.36)*d*.82,Math.sin(a+.36)*d*.82);ctx.stroke();ctx.globalAlpha/=.55}
        }
      }else if(f.kind==='arc'){
        ctx.globalCompositeOperation='lighter';
        for(let j=0;j<3;j++){
          const a=j*2.093+seed*.02,r=f.r*(.35+ease*.8);ctx.strokeStyle=j?'#9bbcff':'#e8fbff';ctx.lineWidth=j?1.1:2;ctx.beginPath();
          for(let i=0;i<=7;i++){const q=i/7,rr=r*(.34+.66*q),ang=a+(hash(seed+i+j*17)-.5)*.36;const x=Math.cos(ang)*rr,y=Math.sin(ang)*rr*.72;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()
        }
      }else if(f.kind==='rift'){
        ctx.globalCompositeOperation='lighter';ctx.scale(1,.62);
        for(let j=0;j<3;j++){
          ctx.strokeStyle=j===1?'#f2ddff':f.color;ctx.lineWidth=1.5-j*.28;ctx.beginPath();
          for(let i=0;i<=22;i++){const q=i/22,r=f.r*(.9-.68*q),a=j*TAU/3+q*4.4+u*2.2+seed*.01;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()
        }
        for(let i=0;i<9;i++){const q=(hash(seed+i)+u*.9)%1,r=f.r*(.92-.72*q),a=i*2.4+u*3;ctx.fillStyle=i%2?'#fff':'#c58aff';ctx.fillRect(Math.cos(a)*r,Math.sin(a)*r,1.6,1.6)}
      }else if(f.kind==='horn'){
        ctx.globalCompositeOperation='screen';
        for(let j=0;j<3;j++){
          const q=clamp(u*1.35-j*.13),y=28-q*112,w=f.r*(.42+q*.58);
          ctx.strokeStyle=j?'#ff9edb88':'#ffe7f5cc';ctx.lineWidth=2.4-j*.55;ctx.beginPath();ctx.moveTo(-w,y);
          ctx.bezierCurveTo(-w*.42,y-13,w*.38,y+13,w,y);ctx.stroke()
        }
        const grad=ctx.createLinearGradient(0,20,0,-100);grad.addColorStop(0,'#ff9edb38');grad.addColorStop(1,'#ff9edb00');ctx.fillStyle=grad;ctx.fillRect(-f.r, -100, f.r*2, 120)
      }else if(f.kind==='drone'){
        ctx.globalCompositeOperation='lighter';ctx.rotate(-.34);
        for(let i=0;i<7;i++){
          const x=(hash(seed+i)-.5)*f.r*1.7,y=34-i*9-u*30,len=12+hash(seed+i+9)*24;
          ctx.strokeStyle=i%2?'#ffd07199':'#fff4c9cc';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(x,y+len);ctx.lineTo(x,y);ctx.stroke()
        }
      }
      ctx.restore()
    }
  }
  function drawResidue(dt,dim=1){
    residue=residue.filter(r=>(r.age+=dt)<r.life);
    ctx.save();ctx.globalCompositeOperation='source-over';
    for(const r of residue){
      const u=r.age/r.life,alpha=Math.min(1,r.age*7)*(1-u)*dim;
      ctx.save();ctx.translate(r.x,r.y);ctx.scale(1,.48);ctx.globalAlpha=alpha*(r.kind==='frost'?.26:.22);
      const grad=ctx.createRadialGradient(0,0,1,0,0,38);grad.addColorStop(0,r.color);grad.addColorStop(.55,r.color+'66');grad.addColorStop(1,r.color+'00');
      ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,38,0,TAU);ctx.fill();
      ctx.globalAlpha=alpha*.32;ctx.strokeStyle=r.color;ctx.lineWidth=1;
      for(let i=0;i<7;i++){const a=i*2.39+r.seed,d=6+hash(r.seed+i)*26;ctx.beginPath();ctx.moveTo(Math.cos(a)*3,Math.sin(a)*3);ctx.lineTo(Math.cos(a+.24)*d,Math.sin(a+.24)*d);ctx.stroke()}
      ctx.restore()
    }
    ctx.restore()
  }
  function drawPulse(p,dt,dim=1){
    p.age+=dt;const u=p.age/p.life;if(u>=1)return false;
    const ease=1-(1-u)**3;
    ctx.save();ctx.translate(p.x,p.y);ctx.globalCompositeOperation=p.kind==='fire'||p.kind==='scorch'?'source-over':'lighter';ctx.globalAlpha=((1-u)**1.5)*dim;
    if(p.kind==='rift'||p.kind==='fire'){
      const core=ctx.createRadialGradient(0,0,1,0,0,p.r*.42);
      core.addColorStop(0,p.kind==='rift'?'rgba(2,4,12,.82)':'rgba(38,10,8,.58)');core.addColorStop(.55,'rgba(4,8,14,.34)');core.addColorStop(1,'rgba(4,8,14,0)');
      ctx.globalCompositeOperation='source-over';ctx.fillStyle=core;ctx.beginPath();ctx.arc(0,0,p.r*.42,0,TAU);ctx.fill();ctx.globalCompositeOperation='lighter'
    }
    if(p.kind==='arc'){
      ctx.scale(1,.72);ctx.strokeStyle=p.color;ctx.lineWidth=1.6*(1-u)+.3;ctx.beginPath();
      for(let i=0;i<=12;i++){const a=i/12*TAU,r=p.r*(.2+ease)*(i%2?.74:1.14);const x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();
      ctx.globalAlpha*=.5;ctx.beginPath();ctx.moveTo(-p.r*ease,5);ctx.lineTo(-p.r*.3,-9);ctx.lineTo(4,4);ctx.lineTo(p.r*.62,-13);ctx.stroke()
    }else if(p.kind==='rift'){
      ctx.scale(1,.55);ctx.rotate(u*3.6);
      for(let j=0;j<4;j++){ctx.beginPath();ctx.arc(0,0,p.r*(.25+ease*.8),j*1.57,j*1.57+2.2);ctx.strokeStyle=j%2?p.color:'#efe1ff';ctx.lineWidth=2.4*(1-u)+.4;ctx.stroke()}
    }else if(p.kind==='frost'){
      ctx.scale(1,.62);ctx.strokeStyle=p.color;ctx.lineWidth=1.3;
      for(let i=0;i<9;i++){const a=i*2.4,d=p.r*ease*(.45+hash(i+p.x)*.5);ctx.beginPath();ctx.moveTo(Math.cos(a)*d*.62,Math.sin(a)*d*.62);ctx.lineTo(Math.cos(a)*d,Math.sin(a)*d);ctx.stroke()}
    }else if(p.kind==='fire'){
      const grad=ctx.createRadialGradient(0,0,1,0,0,p.r*(.4+ease));grad.addColorStop(0,'#fff1b0aa');grad.addColorStop(.25,p.color+'88');grad.addColorStop(1,p.color+'00');ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,p.r*(.4+ease),0,TAU);ctx.fill()
    }else{
      ctx.scale(1,p.kind==='hit'?.72:.58);ctx.strokeStyle=p.color;ctx.lineWidth=(p.kind==='burst'?3.4:1.8)*(1-u)+.35;ctx.beginPath();ctx.arc(0,0,p.r*(.18+ease*.82),0,TAU);ctx.stroke();
      if(p.kind==='burst'){ctx.globalAlpha*=.35;ctx.beginPath();ctx.arc(0,0,p.r*(.12+ease*1.12),0,TAU);ctx.stroke()}
    }
    ctx.restore();return true
  }
  function drawRipples(dt,dim=1){
    ripples=ripples.filter(r=>(r.age+=dt)<r.life);
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(const r of ripples){
      const u=r.age/r.life;ctx.save();ctx.globalAlpha=(1-u)**1.7*.72*dim;ctx.strokeStyle=r.color;ctx.lineWidth=2.8*(1-u)+.5;
      ctx.beginPath();ctx.ellipse(W/2,674,r.r*(.12+u*.94),r.wide?r.r*(.035+u*.14):r.r*(.12+u*.46),0,Math.PI,TAU);ctx.stroke();
      ctx.globalAlpha*=.35;ctx.beginPath();ctx.ellipse(W/2,674,r.r*(.08+u*.76),r.wide?r.r*(.025+u*.1):r.r*(.09+u*.35),0,Math.PI,TAU);ctx.stroke();ctx.restore()
    }
    ctx.restore()
  }
  function drawAtmosphere(g,dt){
    ctx.save();
    const danger=g?.boss?.hp>0&&g.bossCD<=4;
    if(danger){const a=.035+.025*Math.sin(time*8);const d=ctx.createLinearGradient(0,H*.55,0,H);d.addColorStop(0,'rgba(255,60,30,0)');d.addColorStop(1,'rgba(255,60,30,'+a+')');ctx.fillStyle=d;ctx.fillRect(0,H*.5,W,H*.5)}
    if(g?.ward>0){ctx.globalCompositeOperation='lighter';const a=.04+.025*Math.sin(time*9);ctx.fillStyle='rgba(83,235,255,'+a+')';ctx.fillRect(0,H*.66,W,H*.34)}
    if(!reduced&&AuroraArt.opts.level>0){
      ctx.globalCompositeOperation='screen';
      for(let i=0;i<4;i++){
        const y=((time*(5+i*1.7)+i*223)%1200)-170,x=Math.sin(time*.22+i)*40;
        const mist=ctx.createLinearGradient(0,y,0,y+100);mist.addColorStop(0,'rgba(112,182,194,0)');mist.addColorStop(.5,'rgba(112,182,194,.018)');mist.addColorStop(1,'rgba(112,182,194,0)');ctx.fillStyle=mist;ctx.fillRect(x,y,W,100)
      }
      const scanY=(time*21)%H,scan=ctx.createLinearGradient(0,scanY-40,0,scanY+3);scan.addColorStop(0,'rgba(119,236,225,0)');scan.addColorStop(1,'rgba(119,236,225,.028)');ctx.fillStyle=scan;ctx.fillRect(0,scanY-40,W,43)
    }
    ctx.restore()
  }
  function drawUnitReadability(g){
    // 血条与破甲文字已由 render.js 顶层统一绘制，这里仅补足不重叠的脚底战术标定环与眩晕星标。
    ctx.save();
    for(const z of g.foes||[]){
      if(!Harbor.inRange(z))continue;
      const elite=z.kind==='t'||z.kind==='b'||z.elite;
      if((elite||z.shell||z.sunder>0||z.exposed>0)&&z.kind!=='v'&&!(z.kind==='c'&&z.hidden)){
        ctx.save();ctx.translate(z.x,z.y-1);ctx.scale(1,.42);ctx.globalAlpha=z.kind==='b'?.34:.22;
        ctx.strokeStyle=z.shell?'#ffd071':z.exposed>0?'#8effea':z.sunder>0?'#ffd166':z.cold>0?'#8cecff':'#ffb27d';
        ctx.lineWidth=1.2;ctx.setLineDash(elite?[5,4]:[2,5]);ctx.beginPath();ctx.arc(0,0,18*z.size,0,TAU);ctx.stroke();ctx.setLineDash([]);ctx.restore()
      }
      if(z.stun>0){
        const y=z.y-(z.kind==='b'?72:68)*z.size,x=z.x-10;
        ctx.save();ctx.globalAlpha=.86;ctx.translate(x,y);ctx.rotate(time*4);
        ctx.fillStyle='#ffe393';ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?1.5:4.2;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();
        ctx.restore()
      }
    }
    ctx.restore()
  }
  function frame(g,dt=0,real=dt,frozen=false){
    if(!canvas||!enabled||!g)return;
    const step=frozen?0:clamp(Number(dt)||0,0,.05);
    time+=step;
    const crowd=(g.nova?.running?.length||0)*2+(g.surge?.fields?.length||0)*1.5+(g.fields?.length||0)*.6+pulses.length/12+flows.length*.7+residue.length*.16+(g.foes?.length||0)/55;
    budget=crowd<=2.5?1:clamp(1-(crowd-2.5)*.085,.48,1);
    const dim=budget;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);ctx.drawImage(backdrop,0,0);
    drawAtmosphere(g,step);drawForegroundWeather(g,step);
    pulses=pulses.filter(p=>drawPulse(p,step,dim));
    if(impact>0||flash>0){
      ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=Math.min(.16,impact*.075+flash*.22);
      const grad=ctx.createRadialGradient(W/2,H*.48,40,W/2,H*.48,H*.58);grad.addColorStop(0,'rgba(224,255,250,0)');grad.addColorStop(.7,'rgba(224,255,250,.12)');grad.addColorStop(1,'rgba(224,255,250,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);ctx.restore()
    }
    protectSilhouettes(g);drawThreatRims(g);drawUnitReadability(g);
    impact=Math.max(0,impact-step*3.8);flash=Math.max(0,flash-step*1.8);wave=Math.max(0,wave-step*.7);ward=Math.max(0,ward-step*.32);
    const comboNow=g.combo||0;
    if(comboNow>lastCombo+1&&comboNow>=8){combo=1;lastCombo=comboNow}
    if(comboNow<lastCombo)lastCombo=comboNow;
    combo=Math.max(0,combo-step*.75);
    if(combo>0){ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=combo*.08;const grad=ctx.createLinearGradient(0,0,W,0);grad.addColorStop(0,'#ff6b2b');grad.addColorStop(.15,'#ff6b2b00');grad.addColorStop(.85,'#ff6b2b00');grad.addColorStop(1,'#ff6b2b');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);ctx.restore()}
    if(g.clock<.2&&lastEvent!=='wave')wave=Math.max(wave,.2);
    const danger=g?.boss?.hp>0&&g.bossCD<=4;
    stage.style.setProperty('--visual-danger',danger?1:0);
    stage.style.setProperty('--visual-ward',g.ward>0?1:0);
    stage.style.setProperty('--visual-combo',combo.toFixed(3));
    last=performance.now()
  }
  function reset(){pulses=[];residue=[];ripples=[];flows=[];flash=impact=wave=ward=combo=0;lastEvent='';lastCombo=0;if(ctx)ctx.clearRect(0,0,W,H)}
  function init(){install();return {event,frame,ground,reset,get enabled(){return enabled},set enabled(v){enabled=!!v;if(!enabled)reset()},get backend(){return 'canvas-composite'},get flowCount(){return flows.length},get brightnessBudget(){return budget},get layerModel(){return 'ground-units-foreground'}}}
  return init()
})();
