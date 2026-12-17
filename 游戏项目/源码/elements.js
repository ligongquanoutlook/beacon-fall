/* 480×854 战场上的元素特效。轨迹按战斗时间采样，独立随机序列不影响出怪、出牌和掉落。 */
// 同一帧图集按突破档位调色，只缓存当前用到的两种火焰。保留原透明度和热核的亮暗细节。
const flameAtlas=(()=>{
  const pool=new Map();
  return (sheet,n)=>{
    if(!n||!sheet.naturalWidth||!sheet.complete)return sheet;
    if(pool.has(n))return pool.get(n);
    const canvas=document.createElement('canvas');
    canvas.width=sheet.naturalWidth;canvas.height=sheet.naturalHeight;
    const c=canvas.getContext('2d');
    c.filter=['none','hue-rotate(-24deg) saturate(145%)','hue-rotate(180deg) saturate(145%) brightness(1.27)','hue-rotate(265deg) saturate(147%) brightness(1.2)','hue-rotate(18deg) saturate(120%) brightness(1.28)'][n];
    c.drawImage(sheet,0,0);
    if(pool.size>=2)pool.delete(pool.keys().next().value);
    pool.set(n,canvas);return canvas
  }
})();
function elementalArt(ctx){
  'use strict';
  const c=ctx,sheet=document.getElementById('cinders'),rand=Harbor.makeRandom(707717);
  const TAU=Math.PI*2,sin=Math.sin,cos=Math.cos,cap=x=>Math.max(0,Math.min(x,1));
  const lightMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flames=[],bolts=[];
  let incoming=[],atlas=sheet,heat=0,ember='#ff873f';
  let time=0;
  // 图集中各帧留有透明边，缩小时避免相邻纹理溢出。
  function tile(i,x,y,w,h,a=1){
    if(a<=.009||!sheet.naturalWidth||!sheet.complete)return;
    c.globalAlpha=Math.min(a,1);
    c.drawImage(i===63?sheet:atlas,(i&7)*144+1,(i>>3)*144+1,142,142,x-w/2,y-h/2,w,h)
  }
  function streak(x,y,dx,dy,width,color,a){
    c.globalAlpha=cap(a);c.strokeStyle=color;c.lineWidth=width;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke()
  }
  function spark(x,y,r,color,a){
    c.fillStyle=color;c.globalAlpha=cap(a);c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
  }
  function star(x,y,r,color,a){
    c.fillStyle=color;c.globalAlpha=cap(a);c.beginPath();
    c.moveTo(x-r,y);c.lineTo(x-r*.14,y-1.3);c.lineTo(x,y-r*.55);
    c.lineTo(x+r*.14,y-1.3);c.lineTo(x+r,y);c.lineTo(x+r*.11,y+1.6);
    c.lineTo(x,y+r*.55);c.lineTo(x-r*.11,y+1.6);c.fill()
  }
  const jets=Array.from({length:26},(_,i)=>{
    const a=2.4*i,d=Math.sqrt((i+.32)/26)*.9;
    return {x:d*cos(a),y:d*sin(a),size:.7+rand()*.56,seed:rand()*24,wind:rand()-.5}
  }).sort((a,b)=>a.y-b.y);
  const ash=Array.from({length:36},(_,i)=>({u:rand(),v:rand(),p:rand(),s:.7+rand()*.6,a:i*2.4}));
  function burn(f,g){
    const {x,y,r,life,total}=f,t=total-life;
    const a=cap(life*2.6)*cap(t*5),hot=g.evos.has('nova'),s=hot?1.18:1;
    const base=Math.abs(Math.floor(x*.85+y*.34))%24;
    c.save();c.translate(x,y);
    tile(56+base%3,0,0,r*2.21,r*2.07,.93*a);
    c.globalCompositeOperation='lighter';
    tile(62,0,0,4.4*r,3.9*r,.77*a);
    c.globalCompositeOperation='source-over';
    for(const j of jets){
      const p=base+j.seed,xx=j.x*r,yy=j.y*r*.9,h=(.32+.14*sin(time*4+p))*s*r*j.size;
      const k=Math.floor(p+t*(14+j.size*5))%24;
      if(j.wind>.22)tile(48+k%8,xx+sin(time+p)*10,yy-h*.91,r*.55,r*.74,.47*a);
      c.save();c.translate(xx,yy);c.rotate(.2*j.wind+.08*sin(time*4+p));
      tile(k,0,-.36*h,r*.49*j.size,h,.81*a);c.restore()
    }
    c.globalCompositeOperation='lighter';
    for(const p of ash){
      const u=(t*p.s+p.p)%1;
      const dx=sin(p.a)*p.u*r+sin(time*6+p.a)*6,dy=cos(p.a)*p.u*r-u*(48+48*p.v);
      streak(dx,dy,1.6*cos(u*8+p.a),-3.8*p.s,p.s,p.v>.63?'#fff5ac':heat?ember:'#ff8d30',a*sin(Math.PI*u))
    }
    c.restore()
  }
  // 熔核始终与判定点同轨，撞击后才扩散成火海。
  function falling(x,y,u,sz,angle,k,main){
    if(u<0||u>=1)return;
    const d=Math.min(main?570:340,y+95)*(1-Math.pow(u,1.36));
    const px=x+d*Math.tan(angle),py=y-d;
    if(py< -sz*2||px< -90||px>570)return;
    c.save();c.translate(px,py);c.rotate(angle);
    const t=time*22+k,h=sz*(6+u*2);
    if(main){
      for(let j=3;j>=0;j--){
        const v=(j+(time*6%1))*.25;
        tile(48+(j+k)%8,Math.sin(j+k)*sz*.38,-h*(v+.28),sz*(2.4+v*1.4),h*.76,.4*(1-v))
      }
    }
    c.globalCompositeOperation='lighter';
    tile(62,0,-sz,sz*10,sz*15,.78);
    for(let j=0;j<(main?15:3);j++){
      const p=ash[j],v=(p.u+time*1.8)%1;
      const xx=(p.v-.5)*sz*(2.7+v*1.7);
      streak(xx,-sz-v*h,xx*.08,-sz*p.s,main?1.35:.92,j%3?(heat?ember:'#ff8220'):'#fff4a6',1-v)
    }
    c.globalCompositeOperation='source-over';
    const frame=Math.floor(t)%24;
    tile(frame,0,-h*.43,sz*3.48,h,1);
    if(main){
      tile((frame+9)%24,sz*.23,-h*.33,sz*2.7,h*.7,.88);
      c.save();c.rotate(.24*sin(time*11+k));tile(59+k%3,0,0,sz*2.16,sz*2.16);c.restore();
      NightSky.halo(c,0,sz*.21,sz*1.39,heat?ember:'#ff9c42',.51)
    }else spark(0,0,sz*.78,'#ffefa6',.97);
    if(main&&heat){
      c.globalCompositeOperation='lighter';
      for(let j=0;j<heat*3;j++){
       const u=(time*1.65+j*.381)%1;
       tile((frame+7*j)%24,sin(j*38+u)*sz*(1-u*.48),-u*h*.87,sz*1.65,h*.51,(1-u)*.53)
      }
    }
    tile(62,0,sz*.47,sz*4,sz*4,.72);
    c.restore()
  }
  function deluge(side,r,rank,source=false){
    const seed=Math.floor(rand()*24);
    const rain=Array.from({length:source?4:rank*2+2},(_,i)=>{
      const a=(i+.14*rand())*2.4+seed,v=r*(.24+.58*rand());
      return {x:v*cos(a),y:v*sin(a)*.88,delay:(source? .33 : .04)+i*.058,sz:4.5+rand()*4,angle:side*(.29+rand()*.15)}
    });
    return {side,rain,seed}
  }
  function flight(g){
    const wave=g.rain;
    if(!wave)return;
    const u=cap(1-g.timers.meteor/wave.fall);
    wave.targets.forEach((z,j)=>{
      const {x,y}=z,stream=incoming[j];
      if(!stream)return;
      const a=stream.side*(.32+Math.min(j,1)*.16);
      const s=(13+wave.rank*3.5)*(.67+u*.33)*[1,1.33,1.42,1.49,1.62][heat]*(j>=wave.cores?.61:1);
      falling(x,y,u,s,a,j*7,true);
      for(const [i,p] of stream.rain.entries()){
        falling(x+p.x,y+p.y,1-(g.timers.meteor+p.delay)/.34,p.sz,p.angle,i+stream.seed,false)
      }
    })
  }
  function impact(x,y,r,rank,hot,source){
    if(flames.length>=6)flames.shift();
    const {rain,seed}=(!source&&incoming.shift())||deluge(x>240?-1:1,r,rank,source);
    for(const p of rain){p.x+=x;p.y+=y}
    const shards=[];
    for(let j=0;j<(source?15:26+rank*5);j++){
      const a=rand()*TAU,sp=(.32+rand())*(140+r*.8);
      shards.push({vx:cos(a)*sp,vy:sin(a)*sp*.67-150*rand(),life:.27+rand()*.54,r:rand()*1.95+.55})
    }
    flames.push({x,y,r,t:0,seed,rain,shards,hot})
  }
  function eruption(f){
    const {x,y,t,r,rain,shards,hot,seed}=f;
    const k=t/.68,w=r*(.42+.86*Math.sqrt(cap(t*4))),a=cap(1-k);
    c.save();
    if(t<.85){
      for(let j=0;j<5;j++){
        const v=j*2.4+seed,u=cap(t*(1.4+j*.088));
        tile(48+(j+seed)%8,x+cos(v)*w*.43,y+sin(v)*w*.26-t*91,w*.78,w*.86,.58*sin(Math.PI*u))
      }
      if(a>0){
        const frame=24+Math.min(23,Math.floor(k*24));
        c.save();c.translate(x,y-t*74);c.rotate((seed-12)*.234);
        tile(frame,0,0,w*1.09,w*1.24,.71*a+.11);
        c.restore()
      }
      c.globalCompositeOperation='lighter';
      tile(62,x,y-15,r*2,r*2,a*a*.67);
      if(t<.16)star(x,y-6,r*(1-t/.16),'#ffe9a2',.91*(1-t/.16));
      for(let j=0;j<shards.length;j++){
        const p=shards[j],v=t/p.life;
        if(v>=1)continue;
        const xx=x+p.vx*t,yy=y+p.vy*t+235*t*t,vy=p.vy+470*t;
        streak(xx,yy,-p.vx*.045,-vy*.045,p.r*1.3,heat?ember:'#ff540f',.8*(1-v));
        streak(xx,yy,-p.vx*.029,-vy*.029,p.r*.57,j%4?'#ffdd76':'#fffed7',1-v);
        if(j%6===0)tile(62,xx,yy,29,29,1-v)
      }
    }
    c.globalCompositeOperation='source-over';
    for(const [j,p] of rain.entries()){
      const life=t-p.delay;
      if(life<0){
        falling(p.x,p.y,1+life/.34,p.sz,p.angle,j+seed,false)
      }else if(life<.46){
        const k=life/.46,r=p.sz*(3.7+4*Math.sqrt(k));
        tile(24+Math.floor(k*24),p.x,p.y-r*.12,r,r*1.12,(1-k)*.81);
        c.globalCompositeOperation='lighter';
        tile(62,p.x,p.y,r*2,r*1.6,1-k);
        if(life<.112)star(p.x,p.y,p.sz*2,hot?'#fff9b1':'#ffb545',1-life/.112);
        c.globalCompositeOperation='source-over'
      }
    }
    c.restore()
  }
  // 每次放电只生成两套分形通道，回击时切换局部岔路。帧间不随机重画。
  function channel(x,y,tx,ty,big){
    const trunk=new Path2D(),forks=new Path2D(),filaments=new Path2D();
    function build(path,ax,ay,bx,by,depth,rough,points){
      if(!depth){path.lineTo(bx,by);if(points)points.push([bx,by]);return}
      const k=.39+rand()*.22,off=(rand()-.5)*rough;
      const u=ax+(bx-ax)*k+(by-ay)*off,v=ay+(by-ay)*k-(bx-ax)*off;
      build(path,ax,ay,u,v,depth-1,rough*.91,points);
      build(path,u,v,bx,by,depth-1,rough*.91,points)
    }
    const vx=tx-x,vy=ty-y,d=Math.max(Math.hypot(vx,vy),1);
    const points=[[x,y]],count=big?7:Math.min(4,Math.ceil(d/55));
    trunk.moveTo(x,y);
    build(trunk,x,y,tx,ty,big?6:d>90?5:4,big? .48:.595,points);
    for(let i=0;i<count;i++){
      const v=(i+.3+.42*rand())/(count+.3);
      const [px,py]=points[Math.floor(v*(points.length-1))];
      const dir=(i%2?-1:1)*(.39+rand()*.68);
      const len=Math.min(d*(1-v)*.82,(big?58:21)+rand()*(big?78:33));
      const a=Math.atan2(vy,vx)+dir,dx=Math.cos(a)*len,dy=Math.sin(a)*len;
      const l=[];
      forks.moveTo(px,py);build(forks,px,py,px+dx,py+dy,big?4:3,.69,l);
      for(let j=0;j<(big?3:1);j++){
        const [ux,uy]=l[Math.floor(l.length*(.16+.55*rand()))];
        const m=a+(j%2?-1:1)*(.51+rand()*.79);
        filaments.moveTo(ux,uy);
        build(filaments,ux,uy,ux+cos(m)*len*.28,uy+sin(m)*len*.28,3,.87)
      }
    }
    return {trunk,forks,filaments}
  }
  function strike(x,y,tx,ty,width,color,big=false,delay=0,tier=0){
    if(Math.hypot(tx-x,ty-y)<7){x=tx+(rand()-.5)*50;y=ty-77}
    if(bolts.length>=44)bolts.shift();
    const lines=[channel(x,y,tx,ty,big),channel(x,y,tx,ty,big)];
    const jets=Array.from({length:big?19:5},()=>{
      const a=rand()*TAU,d=(.3+rand())*(big?104:39);
      return {x:cos(a)*d,y:sin(a)*d*.69-9}
    });
    bolts.push({x:tx,y:ty,width,big,color,t:-delay,lines,jets,tier,duration:big?.49:.265+tier*.025})
  }
  function stroke(p,col,width,alpha){
    c.lineWidth=width;c.strokeStyle=col;c.globalAlpha=cap(alpha);c.stroke(p)
  }
  function lightning(b){
    const {x,y,t,duration,big,width:w,color,lines,jets}=b;
    const u=cap(t/duration),fade=1-u,returnStroke=big&&!lightMotion&&t>.105&&t<.205;
    const pulse=returnStroke? .85:Math.exp(-t*(big?12:20));
    const a=fade*(.49+.51*pulse),white=cap(fade*(.46+pulse*.84));
    const {trunk,forks,filaments}=lines[returnStroke?1:0];
    c.save();
    c.globalCompositeOperation='lighter';
    tile(63,x,y,big?265:94,big?217:90,.72*a);
    if(returnStroke)stroke(lines[0].trunk,color,w*.49,fade*.42);
    stroke(trunk,color,w*7.4,a*.09);
    stroke(trunk,color,w*4.2,a*.19);
    stroke(trunk,color,w*2.1,a*.47);
    stroke(forks,color,w*2.05,a*.19);
    stroke(forks,color,w*.72,a);
    stroke(filaments,color,.83,a*.93);
    stroke(forks,'#d9f7ff',w*.29,white*.83);
    stroke(trunk,'#edfcff',w*(.64+pulse*.26),white);
    if(b.tier>=2)NightSky.halo(c,x,y,29+b.tier*7,color,fade*.74);
    if(big){
      const r=12+Math.sqrt(u)*76;
      for(let j=0;j<3;j++){
        const k=j*TAU/3+.6+u;
        tile(63,x+cos(k)*r,y+sin(k)*r*.33,86,50,.47*a)
      }
    }
    for(const p of jets){
      const s=1-Math.pow(1-u,3);
      streak(x+p.x*s,y+p.y*s+11*u*u,p.x*.18*fade,p.y*.18*fade,1.34,color,fade);
    }
    if(big)NightSky.halo(c,x,y,144,'#3463ff',.51*fade);
    star(x,y,(big?59:18)*(pulse+.24),'#e0fbff',a);
    spark(x,y,(big?7:3)*white+.35,'#ffffff',a);
    c.restore()
  }
  function event(e,g){
    const z=e.z;
    if(e.type==='incoming'&&g.rain){
      const {targets,r,rank}=g.rain,dir=targets[0].x>240?-1:1;
      incoming=targets.map((_,i)=>deluge(i%2?-dir:dir,i>=g.rain.cores?r*.65:r,i>=g.rain.cores?1:rank))
    }else if(e.type==='storm'||e.type==='link'&&e.id==='hail'){
      const apex=g.evos.has('tempest')&&!e.hero,ice=e.id==='hail';
      const tier=ice||e.hero?0:g.awake.arc.n;
      const color=e.royal?'#ffc651':ice?'#7dfdfd':tier?g.awake.arc.color:apex?'#ecaaff':'#458cff';
      const x=z.x,y=z.y-z.size*26,s=e.hero?3:1;
      const side=x>240?-1:1;
      strike(x+side*(42+rand()*112),-9,x,y,(apex?4.7:4.1)+tier*.54,color,true,0,tier);
      if(s>1||ice){
        for(const [i,a] of g.active().filter(a=>a!==z&&Math.hypot(a.x-x,a.y-z.y)<(ice?185:420)).slice(0,ice?4:5).entries()){
          strike(x,y,a.x,a.y-a.size*27,1.8,color,false,.018*i)
        }
      }
    }else if(e.type==='arc'){
      const {from}=e,rank=e.post?g.up.post:g.skills.arc;
      const m=g.awake[e.post?'post':'arc'],n=e.net?0:m.n;
      const tint=e.back?'#ffd75a':e.fork?'#f785ff':e.net?'#55ffe5':n?m.color:e.post?Voyage.towers[g.tower].color:['#2cc6ff','#34beff','#49eeed','#4f8bff','#9260ff','#da75ff','#ffc366'][rank];
      const delay=e.back?.13:e.fork?.057:(e.hop||0)*.013;
      strike(from.x,from.y-from.size*31,z.x,z.y-z.size*31,1.36+rank*.28+n*.57,tint,false,delay,n);
      if((n===4||!e.post&&rank>=3&&g.arcs%3===1)&&e.hop===0)strike(z.x+65,-7,z.x,z.y-z.size*27,4.2,tint,true,0,3)
    }else if(e.type==='meteor'){
      impact(z.x,z.y,e.r,g.skills.meteor,g.evos.has('nova'),false)
    }else if(e.type==='link'&&e.id==='solar'){
      impact(z.x,z.y,149,2,false,true)
    }else if(e.type==='link'&&e.id==='thaw'){
      impact(160,367,116,1,false,true)
    }
  }
  function ground(g,dt){
    time+=dt;
    heat=g.awake.meteor.n||[0,0,0,1,1,3,4][g.skills.meteor];ember=g.awake.meteor.n?g.awake.meteor.color:['#ff7834','#ff733a','#ff9d51','#ff4618','#ff4422','#be61fe','#ffcc50'][g.skills.meteor];
    atlas=(heat&&(g.rain||flames.length||g.fields.some(f=>f.kind==='fire')))?flameAtlas(sheet,heat):sheet;
    for(let i=flames.length-1;i>=0;i--)if((flames[i].t+=dt)>=1.6)flames.splice(i,1);
    for(let i=bolts.length-1;i>=0;i--)if((bolts[i].t+=dt)>=bolts[i].duration)bolts.splice(i,1);
    c.save();
    for(const {x,y,r,t,seed} of flames){
      tile(56+seed%3,x,y,2.12*r,1.99*r,.86*cap((1.6-t)*.94));
      if(t<.45){
        const u=t/.45,z=r*(1-(1-u)**3);
        c.globalCompositeOperation='lighter';
        tile(62,x,y,r*4,r*3,1-u);
        c.globalCompositeOperation='source-over'
      }
    }
    for(const f of g.fields)if(f.kind==='fire')burn(f,g);
    for(const f of flames)eruption(f);
    c.globalCompositeOperation='lighter';
    for(const b of bolts){
      if(b.t>=0&&b.big)tile(63,b.x,b.y+19,342,183,cap(1-b.t/b.duration)*.92)
    }
    if(g.rain){
      const u=cap(1-g.timers.meteor/g.rain.fall);
      for(const [i,z] of g.rain.targets.entries()){
        const r=g.rain.r*(i>=g.rain.cores?.65:1);
        tile(62,z.x,z.y,r*2.9,r*2.5,u);
        Matter.puff(c,z.x,z.y,r*1.05,r*.95,heat?ember:'#ff8c41',u*.48)
      }
    }
    c.restore()
  }
  function reflected(g,z){
    if(z.hidden)return;
    let red=0,blue=0;
    for(const f of g.fields)if(f.kind==='fire'){
      const d=Math.hypot(f.x-z.x,f.y-z.y)/f.r;
      red=Math.max(red,cap((1.21-d)*1.8)*cap(f.life*2.5))
    }
    for(const b of bolts)if(b.big&&b.t>0){
      const d=Math.hypot(b.x-z.x,b.y-z.y+25);
      blue=Math.max(blue,cap(1-d/170)*cap(1-b.t/b.duration))
    }
    if(red+blue<.05)return;
    c.save();c.globalCompositeOperation='lighter';
    if(red)tile(62,z.x,z.y-6,85*z.size,94*z.size,red*(.54+.15*sin(14*time+z.x)));
    if(blue)tile(63,z.x,z.y-45*z.size,89*z.size,125*z.size,blue*.82);
    c.restore()
  }
  function air(g){
    flight(g);
    for(const b of bolts)if(b.t>=0)lightning(b)
  }
  return {ground,air,reflected,event,reset(){incoming=[];flames.length=bolts.length=0;time=0}}
}
