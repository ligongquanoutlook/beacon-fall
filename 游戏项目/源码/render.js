/* 原生 Canvas 分层绘制，世界坐标以 480×854 为基准。 */
const HarborArt=(()=>{
  'use strict';
  const {W,H,GATE,ENEMY,makeRandom}=Harbor, PI=Math.PI;
  const ink='#06131b',hot='#ff602e',cyan='#6bfaf4',flame='#ffca6c';
  const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
  let c,ward;
  const sketch=ctx=>watchArt(ctx,{rect,poly,line,oval,ring,glow,shard,crown,sigil});
  const pactBrush=ctx=>pactArt(ctx,{poly,oval,line,ring,glow,shard,crown,sigil});
  function rect(x,y,w,h,col){ c.fillStyle=col;c.fillRect(x,y,w,h) }
  function path(p){
    c.beginPath();c.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  }
  function poly(p,col,stroke=ink,width=1.75){
    path(p);c.closePath();c.fillStyle=col;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function line(p,col,width=1){
    path(p);c.strokeStyle=col;c.lineWidth=width;c.stroke()
  }
  function oval(x,y,rx,ry,col,stroke,width=1.5){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fillStyle=col;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function ring(x,y,r,col,w=1){
    c.beginPath();c.arc(x,y,r,0,PI*2);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)
  }
  function type(s,x,y,size,col,align='center',edge=3){
    c.font='900 '+size+'px "Bahnschrift","Microsoft YaHei",sans-serif';c.textAlign=align;
    if(edge){c.lineWidth=edge;c.strokeStyle='#04131ce8';c.strokeText(s,x,y)}
    c.fillStyle=col;c.fillText(s,x,y)
  }
  // 光学效果按战场坐标绘制，和碰撞范围共用半径。
  function shard(x,y,len,wide,a,col){
    c.save();c.translate(x,y);c.rotate(a);
    poly([0,-len,wide,0,0,len*.31,-wide,0],col+'a0',col,1.2);
    poly([0,-len,0,len*.3,-wide,0],'#ffffffad',null);c.restore()
  }
  function crown(x,y,r,n,theta,col,len=13){
    c.save();c.translate(x,y);c.rotate(theta);
    for(let i=0;i<n;i++){
      c.rotate(PI*2/n);shard(0,-r,len,len*.35,0,col)
    }c.restore()
  }
  function sigil(x,y,r,col,t,n=8){
    c.save();c.translate(x,y);c.rotate(t);
    ring(0,0,r,col+'99',1.4);
    for(let i=0;i<n;i++){
      c.rotate(2*PI/n);
      c.beginPath();c.arc(0,0,r*.91,.04,PI*1.65/n);c.lineWidth=2.6;c.strokeStyle=col;c.stroke();
      line([-4,-r*.95,0,-r*1.05,4,-r*.95],col,1.7)
    }c.restore()
  }
  function tower(x,g,time){
    const rank=Math.min(6,g.up.post),y=636-(rank-1)*5,col=Voyage.towers[g.tower].color;
    rect(x-9,y,18,660-y,ink);rect(x-5,y,10,660-y,'#46636d');
    for(let n=0;n<rank;n++)rect(x-8,652-n*5,16,3,col);
    for(const d of [-1,1]){
      c.save();c.translate(x,y);c.scale(d,1);
      poly([6,17,16,9,15,-6,10,1,7,7],'#3c5b6a',ink,2);
      line([8,12,13,8,13,3],col,1.8);
      if(rank>=3)poly([10,-3,19,-9,15,-19,11,-11],col,'#143643',1.6);
      c.restore()
    }
    oval(x,y,10,10,'#102b37',col,1.8);glow(x,y,28+rank*2,col+'a0');
    if(g.tower===0)shard(x,y+4,14,6,0,col);
    if(g.tower===1)crown(x,y,7,6,time,col,8);
    if(g.tower===2){ring(x,y,13,col,2);crown(x,y,13,8,time,col,6)}
    if(rank>=5)sigil(x,y,23,col,-time*.65,6);
    oval(x,y,4,4,'#fffef1');ward.mount(g,x,y,time)
  }
  const coats=[['#315765','#6b9092','#192d3e'],['#5e5750','#b19574','#322731'],['#4a525d','#8491a6','#202a37']];
  const suits={
    k:['#9d3758','#ff876d','#361729'],m:['#168968','#9bffd0','#06382e'],v:['#c44d19','#ffad3c','#672330'],s:['#835cad','#eba9ff','#3a225f'],
    c:['#197392','#64eaff','#072138'],u:['#a73771','#fe97d1','#4e143b'],n:['#6b8056','#c2e887','#323c39']};
  const insignia=[['#aa352f','#ff9166','#52233c'],['#926129','#ffcf60','#403445'],['#137862','#7df3b0','#142e35'],['#b63911','#ff9e48','#592435'],['#653980','#dc98ff','#251642']];
  function zombie(z,clock){
    const brute=z.kind==='t', boss=z.kind==='b', runner=z.kind==='r';
    const heavy=brute||boss||z.kind==='k',skitter=z.kind==='n',lurker=z.kind==='c',spitter=z.kind==='u',splitter=z.kind==='s',healer=z.kind==='m';
    const mutation=boss?['','m','v','c','u'][Voyage.route[z.area||0].style]:z.kind;
    const role=z.banner;
    const [mid,hi,lo]=insignia[role]||suits[mutation]|| (brute?['#b26c26','#ffb343','#4b3131']:boss?['#244065','#5991a5','#101e34']:runner?['#a33533','#ed6744','#481d29']:coats[z.variant]);
    const skin=z.cold>0?'#88eaff':runner?'#a8b994':boss?'#86adab':'#94b6a9', shade=z.cold>0?'#359dbb':'#466d6c';
    const step=Math.sin(z.walking*(runner?1.18:1)), walk=z.stun>0?0:step;
    const contact=z.y>=GATE, hit=contact&&z.stun<=0?Math.max(0,(z.attack-ENEMY[z.kind].interval+.38)/.38):0;
    // 攻击分成“后坐预备 → 快速命中 → 收招”，只改变姿态，不改变攻击时刻。
    const windup=contact&&z.stun<=0?clamp((z.attack-ENEMY[z.kind].interval+.72)/.72):0;
    const recover=contact?clamp(1-windup*2.1):0;
    const size=z.size*(.88+.12*z.y/GATE);
    c.save();c.translate(z.x,z.y);c.scale(size,size);
    c.globalAlpha*=clamp(z.since*5,.1,1);
    if(z.hidden)c.globalAlpha*=.32;
    if(mutation==='v'&&contact){glow(0,-25,45,'#ff5918bb');ring(0,-22,26+6*Math.sin(clock*17),flame,2)}
    if(suits[mutation]&&mutation!=='n')oval(0,-1,18,6,'#02131b55',hi,1.1);
    if(boss&&z.area)glow(0,-33,42,hi+'50');
    if(contact&&windup>.58){
      c.save();c.translate(0,-1);c.scale(1,.38);c.globalAlpha*=.16+.24*windup;
      c.setLineDash(boss?[7,5]:[3,5]);ring(0,0,boss?34:heavy?26:22,hit>0?'#fff0b0':'#ff8a55',boss?2.2:heavy?1.8:1.4);c.setLineDash([]);c.restore()
    }
    oval(0,-1,19,5.5,'#02091687');oval(0,-1,11,3,'#031019aa');
    // 先画背部与肩部装备建立剪影，再画躯干；小尺寸下也能按轮廓识别敌种。
    if(heavy){
      for(const d of [-1,1]){
        poly([d*8,-38,d*20,-35,d*24,-25,d*18,-18,d*9,-24],lo,ink,2);
        line([d*12,-33,d*20,-29,d*18,-23],hi,1.8)
      }
      poly([-12,-39,0,-44,12,-39,9,-31,0,-34,-9,-31],mid,ink,1.6)
    }
    if(runner){
      for(let i=0;i<3;i++)poly([-5+i*5,-37,-2+i*5,-49-i*2,2+i*5,-38],lo,ink,1.2);
      poly([-9,-24,-18,-13,-12,-8,-4,-18],lo,ink,1.4)
    }
    if(skitter){
      poly([-8,-27,-15,-36,-9,-39,-2,-30],lo,ink,1.3);poly([7,-28,15,-37,9,-40,2,-30],mid,ink,1.3)
    }
    if(lurker){
      poly([-10,-37,-16,-48,-5,-44,0,-51,6,-43,16,-47,11,-35],lo,ink,1.7)
    }
    if(spitter){
      for(const d of [-1,1]){oval(d*11,-29,8,12,mid,ink,1.8);oval(d*12,-31,4,6,hi)}
    }
    if(splitter){
      for(const d of [-1,1]){oval(d*10,-28,7,9,lo,ink,1.6);oval(d*11,-30,3,4,hi)}
    }
    if(healer){
      line([15,-8,19,-53],ink,4);line([15,-8,19,-53],hi,1.6);oval(19,-55,5,7,mid,ink,1.5);glow(19,-55,13,'#8dffca9c')
    }
    if(z.elite&&!boss){
      line([-8,-42,-10,-55],ink,2.4);poly([-10,-55,-16,-61,-8,-60,-3,-65,0,-57],hi,ink,1.2)
    }
    c.lineJoin='round';c.lineCap='round';
    const recoil=Math.max(0,z.flash||0)*10,push=Math.sin(recoil*PI*.78);
    const flank=z.variant===1?-1:1;
    c.translate(0,-push*(boss?1:3.2));c.rotate(push*flank*(boss?.022:.12));
    // 分别摆动两条腿和臂，不让身体随步态拉伸。
    for(const d of [-1,1]){
      c.save(); c.translate(5*d,-21);
      const s=contact?0:walk*d;
      c.rotate(-.12*d+s*(runner?.39:.22));
      poly([-4,0,4,0,4,11,2,18-s*3,-4,18-s*3,-5,9],lo);
      line([-3,3,-3,9,-2,12],mid,1.9);
      poly([-4,15-s*3,3,14-s*3,6,18-s*3,6,21-s*3,-4,21-s*3],ink);
      line([-3,16-s*3,2,16-s*3],brute?hi:'#5d7374',1.5);c.restore();
    }
    if(z.kind==='k'||boss&&z.night){
      glow(0,-22,39,'#ff315e64');
      for(const d of [-1,1]){
        if(z.shell||boss){
          shard(14*d,-34,20,5,d*.54,'#ff587a');shard(18*d,-29,14,3,d*.96,'#ffb879');
        }
      }
      if(z.shell)oval(0,-24,24,34,'#ff406421','#ff6985aa',1);
    }
    c.translate(Math.cos(z.phase+z.walking*.5)*1.3,Math.abs(walk)*1.75+hit*5-windup*1.8+recover*.7+(skitter?3:0));
    c.rotate((contact?0:walk*(runner?.125:.07))+(runner?.075:-.035)+flank*.08*push+windup*.045-recover*.028+(skitter?.08:0));
    if(brute||boss)c.scale(1.14,1);
    if(skitter)c.scale(1.06,.92);
    if(role===0){
      const beat=3*Math.sin(7*clock);
      line([-14,-18,-20,-63],ink,4);line([-14,-18,-20,-63],'#ffc678',1.6);
      poly([-20,-62,-40,-59+beat,-34,-53+beat,-42,-47+beat,-18,-48],mid,ink,1.5);
      line([-25,-58,-29,-54,-24,-52],hi,2);
      poly([-7,-37,-16,-31,-20+beat,-8,-9,-14,6,-37],lo,hi,1)
    }
    if(role===2||role===4){
      for(const d of [-1,1]){
        if(role===2){
          poly([11*d,-20,21*d,-24,20*d,-48,12*d,-50],lo,ink,2);
          line([16*d,-43,16*d,-31],hi,5);glow(15*d,-38,11,hi+'ab')
        }else{
          line([d*10,-29,d*29,-42,d*23,-54],lo,6);line([d*10,-29,d*29,-42,d*23,-54],hi,2);
          oval(d*19,-39,7,10,mid,ink,2);oval(d*18,-41,4,6,hi)
        }
      }
    }
    for(const d of [-1,1]){
      c.save();c.translate(10*d,-35);c.scale(d,1);
      const swing=contact?Math.sin(clock*7+z.phase)*.25:walk*d;
      c.rotate(.15+(runner?.89:.52)*swing-hit*.48-(runner?.3:0)-push*.44+windup*(brute?.48:.36)-recover*.16);
      poly([-3,-3,4,-5,8,0,8,11,4,14,-1,12],mid);
      line([0,-3,4,-2,6,2],hi,1.9);
      if(brute||boss)line([.5,6,7,5],brute?'#ffec9f':'#d8a74d',2.2);
      poly([1,10,7,10,7,15,3,20,4,24,2,24,0,21,-2,23,-3,20,-1,16],skin,ink,1.5);
      if(runner){poly([1,18,5,18,8,27,4,31,1,27,-1,22],skin,ink,1.3);line([4,23,7,28],shade,1.4)}
      line([4,12,3,15,1,17],shade,2);c.restore();
    }
    poly([-14,-36,-9,-41,7,-41,14,-36,10,-25,11,-14,6,-17,4,-13,-2,-16,-8,-14,-7,-19,-12,-18,-10,-28],mid);
    poly([-9,-31,0,-26,10,-33,7,-16,-2,-19,-8,-18],lo,null);
    line([-11,-32,-10,-36,-6,-38],hi,2);
    if(brute) {
      line([-10,-32,-7,-19,7,-19,10,-32],'#ffeea5',2.8);
      line([-10,-27,10,-27],hi,2);rect(-3,-23,6,5,'#322f38')
    }else if(boss) {
      poly([-13,-36,-9,-24,0,-17,9,-24,13,-36,4,-39,-5,-39],lo);
      line([-11,-32,-6,-26,-1,-18,9,-31],'#e0ad59',1.7);
      for(const d of [-1,1]){rect(d*4-1,-24,2,2,flame);rect(d*4-1,-20,2,2,flame)}
    }else{
      line([-8,-32,-4,-27,-1,-24,2,-29,6,-31],hi,1.7);
      line([-5,-24,1,-21,-4,-20],mid,1.5);
    }
    if(mutation==='v'){
      oval(0,-22,13,11,'#87251b',ink,2);oval(0,-22,8,7,'#ff9031');oval(0,-22,4,4,'#ffed9c');
      glow(0,-22,13+6*Math.sin(clock*10),'#ff7a1acc')
    }else if(mutation==='s'){
      for(const d of [-1,1]){
        oval(d*14,-38,7,9,'#ac77ca',ink,2);oval(d*15,-39,3,4,'#fbbaff');
        oval(d*11,-26,5,6,'#7541ad',ink);oval(d*11,-27,2,2,'#c7a1ff')
      }
    }else if(mutation==='m'){rect(-6,-24,12,4,hi);rect(-2,-28,4,12,hi)}
    else if(mutation==='u'){
      for(const d of [-1,1])poly([d*12,-24,d*20,-46,d*11,-41,d*7,-32],hi);
      oval(0,-23,8,7,ink);ring(0,-23,4,'#f587d2',2)
    }
    AuroraArt.accents(c,z,clock);
    if(role===1){
      for(const d of [-1,1]){
        c.save();c.scale(d,1);
        poly([0,-31,21,-36,22,-17,13,-9,0,-15],lo,ink,2);
        poly([2,-29,19,-33,18,-21,12,-14,2,-18],mid,hi,1.5);
        line([5,-26,15,-28,14,-23,6,-21],hi,1.7);c.restore()
      }
    }
    if(role===3){
      for(const d of [-1,1]){
        const breath=Math.sin(clock*7+d);
        shard(16*d,-33,23+breath*4,7,d*.55,'#ff7217');
        glow(15*d,-38,17,'#ff7526dc')
      }
      oval(0,-20,9,8,lo,ink);oval(0,-20,5,5,'#ffe471','#ff521a',2)
    }
    if(role===4){oval(0,-21,7,9,mid,ink);oval(0,-22,3,5,hi)}
    // 头部稍向前探，保留黑眼窝、颧骨和齿缝。
    c.save();c.translate(runner?1:-1,-40+(runner?3:0)+Math.sin(z.phase+clock*3));
    c.rotate((runner?.18:-.09)+Math.sin(z.phase+z.walking*.5)*.13+windup*.07-recover*.04);
    poly([-11,-5,-8,-11,1,-13,9,-9,11,-4,10,5,7,7,6,12,-5,12,-8,8,-10,7],skin,ink,2);
    poly([-10,-5,-7,-7,-6,2,2,5,9,1,10,6,6,7,5,11,-4,11,-8,6],shade,null);
    line([-9,-3,-7,-8,-2,-10],z.cold?'#bcffff':'#d6dfb3',1.6);
    if(role===0){
      poly([-13,-6,-10,-14,6,-18,15,-11,10,-4,0,-6],mid);
      line([-12,-6,9,-5],hi,2);poly([10,-6,20,-8,23,1,15,-3,10,-2],mid)
    }else if(role===1){
      poly([-13,-3,-13,-10,-7,-18,6,-18,13,-11,12,-3,7,-4,-3,-2],lo);
      line([-10,-7,-6,-12,6,-12,9,-7],hi,2.5);rect(-2,-16,4,11,mid)
    }else if(role===2||mutation==='m'){
      poly([-11,-4,-14,-14,0,-17,14,-14,11,-4],'#d8f5e6');rect(-2,-15,4,10,'#0c966a');rect(-5,-12,10,4,'#0c966a')
    }else if(role===3||role===4){
      poly([-15,5,-14,-11,-3,-21,10,-18,16,3,9,7,7,-3,-1,-6,-9,-2,-11,8],lo);
      line([-12,-5,-3,-10,9,-6],hi,2);
      if(role===3)shard(-1,-10,12+Math.sin(8*clock)*3,4,.15,'#ff8b20');
      else for(const d of [-1,1])shard(d*9,-10,15,4,d*.42,hi)
    }else if(mutation==='c'){
      poly([-14,5,-14,-7,-2,-20,10,-16,16,4,10,7,8,-2,1,-6,-8,-3,-11,9],mid);
      line([-12,-2,-3,-14,7,-13],hi,2);
    }else if(mutation==='u'){
      poly([-11,-4,-14,-19,-5,-12,0,-21,5,-12,14,-19,11,-4],lo);line([-10,-7,0,-10,10,-7],hi,2)
    }else if(mutation==='v'){
      for(const i of [-1,0,1])oval(i*7,-10,i?5:6,i?6:8,mid,ink,1.6);
      oval(0,-12,3,4,hi)
    }else if(brute){
      poly([-12,-4,-10,-11,-5,-15,4,-16,10,-11,11,-4],hi);
      line([-3,-14,-2,-8],'#ffe092',3);poly([-13,-5,12,-6,13,-2,-12,-1],mid)
    }else if(boss){
      poly([-11,-6,-15,-11,-12,-16,-5,-16,1,-18,12,-15,14,-11,10,-5],z.angry?'#932d22':mid);
      poly([-12,-7,10,-7,12,-3,6,-1,-8,-2],lo);
      line([-11,-6,9,-6],'#e3b263',1.75);oval(-1,-11,2.7,2.7,flame,ink,1)
    }else if(z.variant!==2||runner){
      poly([-11,-2,-13,-11,-9,-9,-11,-15,-3,-12,2,-16,3,-12,10,-13,9,-9,13,-8,10,-2,6,-7,2,-4,-6,-7],runner?'#452632':'#1c2a34',ink,1.2)
    }
    if(boss&&z.night){
      for(let j=-2;j<=2;j++)shard(j*5,-12,14-Math.abs(j)*3,3,j*.31,'#ff825b');
      oval(0,-9,3,3,'#ff3556','#ffdfac',1)
    }
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      poly([1,.5,8,-2,9,2,6,4,2,3],ink,null);
      const col=z.cold?'#29e7ff':'#ff301c';glow(5,1,6,col+'ce');
      oval(5,1,2.1,1.55,col);oval(5,.9,1.13,.81,z.cold?'#e8fdff':'#ffdf83');c.restore()
    }
    poly([-4,7,0,6,5,7,4,10,-2,9],ink,null);
    rect(-3,7,1.6,1.3,'#dfdfa6');rect(.5,7,2,1.1,'#dfdfa6');
    if(z.flash>.012){
      c.globalAlpha*=z.flash*6.5;
      poly([-9,-6,1,-10,9,-6,8,4,4,11,-5,11,-9,4],'#fff7db',null)
    }
    c.restore();c.restore();
    if(z.cold>0) {
      for(let i=0;i<3;i++){const x=z.x+(i-1)*12;poly([x-6,z.y-1,x-4,z.y-16-i*3,x+5,z.y-8,x+3,z.y+1],'#4fe0ffc0','#befaff',1)}
    }
  }
  function portrait(canvas,kind,area=0,elite=false,breed) {
    c=canvas.getContext('2d');c.setTransform(elite?2:2.45,0,0,elite?2:2.45,74,elite?149:165);
    c.clearRect(-40,-80,80,90);
    const z={kind,area,night:elite,walking:3,attack:0,x:0,y:0,size:1.3,since:1,phase:2,variant:0,breed,crust:breed===0};
    zombie(z,0);
    if(breed!==undefined)surgeArt(c,{line,poly,oval,ring,glow,shard,crown,sigil,zombie}).beast(z,0)
  }
  function barrier(g,time){
    // 三维透视的混凝土防波墙和反光斜纹
    rect(0,673,W,55,'#020c18a8');
    for(let i=0;i<6;i++){
      const x=i*80,y=665;
      poly([x,y+12,x+4,y,x+76,y,x+80,y+12,x+80,y+42,x,y+42],'#243e49','#071823',2);
      poly([x+1,y+12,x+4,y,x+76,y,x+79,y+12],'#66808a','#04121a');
      line([x+5,y+1,x+76,y+1],'#b4cad0',2);
      rect(x+2,y+14,76,12,'#111f29');
      for(let j=0;j<4;j++){
        const a=x+2+18.5*j;
        poly([a,y+26,a+8,y+14,a+17,y+14,a+9,y+26],g.hp>45?'#f69c32':'#f4533d',null)
      }
      rect(x+3,y+28,74,2,'#496772');rect(x+4,y+37,72,3,'#142a38');
      for(const a of [x+8,x+72]){oval(a,y+7,2.2,2.2,'#183242');oval(a,y+33,2,2,'#071923')}
      if(g.hp/g.max<(1-i%3*.23)*.8)line([x+22,y+2,x+31,y+11,x+28,y+22,x+36,y+28,x+33,y+39],'#0b2331',2.5);
    }
    if(g.up.wall){
      for(let i=0;i<6;i++){
        const x=i*80;
        rect(x+3,692,74,11,'#0c1e2d');rect(x+6,694,68,6,'#49616e');
        for(let n=0;n<Math.min(6,g.up.wall);n++)rect(x+9+10*n,695,8,3,g.up.wall>=4?'#ffd476':cyan);
        if(g.up.wall>1)poly([x,678,x+6,671,x+11,676,x+11,700,x+3,704,x,703],'#7794a5');
      }
    }
    if(g.shield>0){
      rect(0,658,W,8,'#4ae6ff55');rect(0,662,W,2,'#92fbff');
      for(let i=0;i<=W;i+=46)glow(i,660,32,'#5effff66')
    }
    if(g.up.post)for(const x of [32,448]){
      rect(x-13,656,26,46,'#0a1924');rect(x-10,658,20,38,'#324c57');rect(x-6,658,12,13,'#641b1d');
      tower(x,g,time);
      const on=.65+.34*Math.sin(time*6);c.save();c.globalAlpha=on;glow(x,661,34,'#ff3725d2');rect(x-5,659,10,7,'#ff5534');rect(x-3,660,6,2,'#ffe297');c.restore()
    }
  }
  function allies(g,t,aim=0){
    let i=0;
    for(const id of g.team){
      const right=i++>0, x=right?317:240;
      const tilt=Math.sin(t*2.7+id)*.06;
      c.save();c.translate(x,687);c.scale(right?-1.06:1.17,right?1.06:1.17);
      const n=g.watch.seats[+right].rank,who=ward.dye(id);
      if(n){glow(0,-12,34,who+'78');c.save();c.translate(0,12);c.scale(1,.32);sigil(0,0,26+n*3,who,-t,6);c.restore()}
      if(n>=2)for(const s of [-1,1]){
        c.save();c.scale(s,1);poly([10,10,24,-2,33,-26,17,-16,6,0],who+'9c',who,1);
        if(n===3)shard(27,-18+3*Math.sin(t*4),21,4,.5,who);c.restore()
      }
      StarArt.regalia(c,id,g.pact?.seats[+right]?.stars||0,t,true);
      const personal=g.pact?.seats[+right],beat=Math.sin(t*3.3+id);
      const swing=(then,d)=>Math.max(0,1-(g.clock-(then??-10))/d);
      const linked=swing(g.pact?.last,.84),call=right?0:swing(g.lastCallTime,.61);
      const punch=right?0:swing(g.lastShotTime,.16)**2,raise=Math.max(linked,call);
      const lift=Math.sin(raise*PI*.76);
      if(personal?.item){
        const tt=t*2.1+id,s=personal.tier,x=Math.sin(tt)*32,y=-21+7*Math.cos(tt);
        glow(x,y,9+s*3,who+'96');shard(x,y,7+s*2,3+s*.8,tt,personal.wearing===2?flame:who);
        if(s>1)ring(x,y,5+s*1.65,flame+'af',1);
        if(s===3)ward.mark(id,x,y,5,who,t)
      }
      Breakwater.scout(c,id,t,aim,punch,lift,right);
      StarArt.regalia(c,id,personal?.stars||0,t,false);
      c.restore()
    }
  }
  function hero(time,beamAngle){c.save();c.translate(240,687);Breakwater.scout(c,0,time,beamAngle,0,0,false);c.restore()}
  function pod(side,t){
    if(side===3)return {x:328+Math.cos(t*2)*26,y:603+9*Math.sin(t*4)};
    if(side===2)return {x:196+Math.sin(t*1.9)*47,y:608+5*Math.sin(t*3)};
    return {x:240+side*(124+Math.sin(t*2)*7),y:652+4*Math.sin(t*4+side)}
  }
  function drone(side,t,g){
    const {x,y}=pod(side,t),rank=g.skills.drone;
    const h=g.awake.drone.n?g.awake.drone.color:Breakwater.beams[rank];
    oval(x,y+14,16,6,'#020f2480');
    Breakwater.craft(c,x,y,-PI*.5+.08*Math.sin(t*3+side),.45+.052*rank,h,t,.54*Math.sin(t*3+side));
  }
  function xy(z){return {x:z.x,y:z.y-z.size*31}}
  function muzzle(p){
    const a=Math.atan2(p.x-240,680-p.y);
    return {x:240+Math.sin(a*.6)*24,y:645+13*(1-Math.cos(a))}
  }
  function init(canvas){
    const ctx=canvas.getContext('2d'),elements=elementalArt(ctx),battle=canvas.id==='field';
    const paint=sketch(ctx),duo=pactBrush(ctx),tides=tideArt(ctx,{line,poly,oval,ring,glow,shard,crown,sigil});
    const front=frontArt(ctx,{poly,line,oval,ring,glow,crown,sigil,type});
    const morph=mutationArt(ctx,{line,poly,oval,ring,glow,shard,crown,sigil});
    const surge=surgeArt(ctx,{line,poly,oval,ring,glow,shard,crown,sigil,zombie});
    const glyph=astralArt(ctx);
    let fx=[],fallen=[],marks=[],flash=0,jolt=0,aim=0,t=0,freeze=0;
    const random=makeRandom(20321);
    const drops=Array.from({length:105},()=>[random()*W,random()*H,.4+random()*.7]);
    const style={bond:'#ffdc75',towerSun:'#ffba6b',hero:'#fff496',...Object.fromEntries(Object.entries(Voyage.fusions).map(([id,f])=>[id,f.color])),meteor:'#ffa35a',fire:'#ffd183',rift:'#da99ff',collapse:'#f3c1ff',solar:'#ffb076',main:'#ffe3a7',drone:'#ffaf58',arc:'#91edff',frost:'#8fefff',horn:'#eac3ff',splash:'#ff8c4b',storm:'#67ddff',shard:cyan,pop:'#ffaf61',post:cyan,fuse:'#ffac39'};
    function add(type,x,y,life,props={}){
      if(type==='part'&&fx.length>AuroraArt.count(260))return;
      fx.push({type,x,y,life,age:0,...props})
    }
    function burst(x,y,n,color,speed=80) {
      for(let i=0;i<AuroraArt.count(n);i++){
        const a=random()*2*PI,v=speed*(.2+random());add('part',x,y,.14+random()*.35,{dx:Math.cos(a)*v,dy:Math.sin(a)*v-25,color})
      }
    }
    function event(e,g){
      const z=e.z,p=z?xy(z):null;
      elements.event(e,g);
      if(p&&['ice','meteor','storm','arc','rift'].includes(e.type)){
        const kind=({ice:'ice',meteor:'fire',storm:'spark',arc:'spark',rift:'void'})[e.type];
        if(e.type!=='arc'||!e.hop){
          marks.push({x:z.x,y:z.y,r:Math.min(132,(e.r||56)*.84),kind,age:0,life:kind==='spark'?.84:3.4,big:true});
          if(marks.length>26)marks.shift()
        }
      }
      if(e.type==='superhit'&&e.hits){
        jolt=Math.max(jolt,e.last?4:1.5);
        burst(z.x,z.y,e.last?14:6,e.a.color,102)
      }
      switch(e.type){
        case 'darkHit':{
          const a=e.z;
          add('darkHit',a.x,a.y,e.k==='frost'?.74:.44,{k:e.k,r:e.r||48,shape:g.lastWave});break
        }
        case 'penetrate':{
          const fire=e.trait==='pyro',col=fire?'#ffae6a':'#c4c0ff';
          add('num',Math.max(64,Math.min(W-64,p.x)),p.y-36,.78,{label:(fire?'火穿 ':'雷穿 ')+e.amount+'%',size:16,color:col});
          burst(p.x,p.y,5,col,94);break
        }
        case 'inscribe':{
          const col=g.sigil.color,hub=p||{x:240,y:632};
          add('sigilRise',hub.x,hub.y,.72,{color:col,k:e.k,rank:e.rank,label:e.action});
          burst(hub.x,hub.y,4+3*e.rank,col,107);break
        }
        case 'vcoreStart':{
          const q=Harbor.F.vpoint(z),col=Harbor.F.types[e.k].color;
          add('halo',q.x,q.y,.42,{r:46,color:col});burst(q.x,q.y,8,col,120);break
        }
        case 'dent':{
          const q=e.vanguard?Harbor.F.vpoint(z):Harbor.F.point(z);
          burst(q.x,q.y,6,Harbor.F.types[e.k].color,105);break
        }
        case 'shatter':case 'disrupt':{
          const q=e.type==='shatter'?(e.vanguard?Harbor.F.vpoint(z):Harbor.F.point(z)):p;
          const nx=Math.max(70,Math.min(W-70,q.x));
          add('breakMark',q.x,q.y,.53,{k:e.k});burst(q.x,q.y,e.vanguard?15:19,'#96ffda',e.vanguard?180:200);
          if(e.type==='shatter'){
            const amp=e.amp||55;
            freeze=Math.max(freeze,e.vanguard?.038:.048);jolt=Math.max(jolt,e.vanguard?4.5:6);
            add('num',nx,q.y-22,.85,{label:(e.vanguard?'破核 +':'破阵 +')+amp+'%',size:e.vanguard?18:20,color:'#8effdc'})
          }else add('num',nx,q.y-18,.68,{label:'断链',size:16,color:'#96ffda'});
          break
        }
        case 'tacticalBreak':{
          if(!e.refilled&&e.refills<2&&e.progress>0){
            burst(240,660,7,'#7cf6ff',115);
            add('num',240,642,.72,{label:'破核充能 '+e.progress+'/3',size:14,color:'#8df8ff'})
          }
          break
        }
        case 'wardRefill':{
          jolt=Math.max(jolt,3.5);
          add('sigil',240,658,.78,{r:98,color:'#7afff0'});
          add('ascend',240,662,.86,{color:'#86fff4',high:true});
          burst(240,658,24,'#86fff4',205);
          add('num',240,618,.98,{label:'潮盾充能 +1',size:20,color:'#94fff7'});
          break
        }
        case 'unseal':{
          if(p){
            freeze=Math.max(freeze,.048);jolt=Math.max(jolt,6);
            add('halo',p.x,p.y,.5,{r:92,color:'#94ffea'});
            add('num',p.x,p.y-26,.88,{label:'破甲 +55%',size:21,color:'#94ffea'});
            burst(p.x,p.y,22,'#94ffea',210)
          }
          break
        }
        case 'interrupt':{
          freeze=Math.max(freeze,.042);jolt=Math.max(jolt,5);
          if(g.boss){
            const bp=xy(g.boss);
            add('halo',bp.x,bp.y,.45,{r:86,color:'#ffe484'});
            add('num',bp.x,bp.y-30,.82,{label:'打断!',size:22,color:'#ffe484'});
            burst(bp.x,bp.y,18,'#ffe484',195)
          }
          break
        }
        case 'tacticalBomb':{
          const r=e.r||115;
          freeze=Math.max(freeze,.045);jolt=Math.max(jolt,7);
          add('halo',e.x,e.y,.52,{r,color:'#7affea'});
          add('burst',e.x,e.y,.38,{r,rank:5});
          burst(e.x,e.y,24,'#8effea',220);
          add('num',e.x,e.y-24,.88,{label:e.detonated?'引爆 ×'+e.detonated:'聚能轰炸',size:19,color:'#9effec'});
          break
        }
        case 'tacticalRepair':{
          burst(240,664,22,'#7effc4',185);
          add('num',240,636,.85,{label:'抢修 +'+e.heal+(e.shield?' / 盾 +'+e.shield:''),size:18,color:'#7effc4'});
          break
        }
        case 'tacticalOverload':{
          jolt=Math.max(jolt,4);add('ascend',240,660,.85,{color:'#ffbc62',high:true});
          add('num',240,628,.85,{label:'火力超载',size:19,color:'#ffd580'});
          break
        }
        case 'earlyWave':{
          add('num',240,148,.9,{label:'提前迎战  能量 +'+e.energy,size:18,color:'#8effe3'});
          burst(240,126,14,'#7effe2',150);break
        }
        case 'shieldArc':{
          if(p){
            add('ray',240,656,.24,{tx:p.x,ty:p.y,rank:4,color:'#7ef7ff'});
            add('num',p.x,p.y-18,.62,{label:'护盾反震',size:14,color:'#8efaff'})
          }
          break
        }
        case 'execute':{
          if(p){burst(p.x,p.y,12,'#ff6b57',175);add('num',p.x,p.y-22,.72,{label:'斩杀',size:17,color:'#ff836b'})}
          break
        }
        case 'collide':{
          if(p){burst(p.x,p.y,6,'#ffdc82',115);add('num',p.x,p.y-14,.52,{label:'撞击',size:13,color:'#ffe499'})}
          break
        }
        case 'edict':add('edictMark',p.x,p.y,.8,{k:e.k});jolt=Math.max(jolt,e.vanguard?2.5:4);break;
        case 'emblem':{
          const a=xy(e.a),b=xy(e.b),color=e.kind==='gold'?Voyage.X.schools[Vault.family[e.id]][2]:paint.dye(e.id);
          add('circuit',a.x,a.y,.32,{tx:b.x,ty:b.y,color,id:e.id});break
        }
        case 'signature':case 'resonate':{
          const a=e.a||{x:240,y:650};
          add('banner',a.x,a.y,.54,{id:e.id,color:paint.dye(e.id)});break
        }
        case 'legend':case 'crestRing':{
          const color=e.type==='legend'?'#ffdc65':e.kind==='gold'?Voyage.X.schools[Vault.family[e.id]][2]:paint.dye(e.id);
          add('insignia',p.x,p.y,.47,{id:e.id,color,r:e.r||44});break
        }
        case 'surge':case 'resound':{
          const a=e.from||z;
          add(e.type,p.x,p.y,e.type==='resound'?.73:.37,{k:e.k,lv:e.lv,ax:a.x,ay:a.y-(a.size||0)*31,r:e.r,step:e.step});
          if(e.k==='meteor')burst(p.x,p.y,10,'#ffbb63',155);break
        }
        case 'duet':
          add('duet',p.x,p.y,1.14,{q:e.q,tier:e.tier,actors:e.actors});
          burst(p.x,p.y,10+e.tier*3,e.q.color,145);break;
        case 'blossom':
          add('duet',240,616,1.3,{q:Voyage.P.join(0,2),tier:2,actors:[2,2]});break;
        case 'kingShift':
          burst(p.x,p.y,26,'#ffe19a',230);jolt=3.2;
          add('corona',p.x,p.y,.81,{color:Voyage.X.charts[g.chapter].color,r:182});break
        case 'seal':
          add('seal',e.x,e.y,e.kind==='relic'?1.12:e.mode==='snare'?.34:e.mode==='burn'?1.35:.63,
            {k:e.k,rank:g.skills[e.k],r:e.r,kind:e.kind,mode:e.mode,color:g.awake[e.k].color,shape:g.lastWave});break;
        case 'trace':
          // 主炮每六发的追加伤害在落点迸出碎光，不与僚机的持续激光混用。
          if(e.k==='main'&&e.mode==='hunt'){
            burst(e.tx,e.ty,10,g.awake.main.color,188);break
          }
          add('ray',e.x,e.y,.24,{tx:e.tx,ty:e.ty,color:e.mode==='wing'?'#ffcf44':g.awake[e.k].color,rank:4,tier:2});break;
        case 'cache':{
          const gold=g.wave===15;
          add('treasure',p.x,p.y,1.28,{gold,fresh:true});
          burst(p.x,p.y,16,gold?'#ffcc5c':'#80edff',170);break
        }
        case 'command':{
          const col=Voyage.crew[e.id].color;
          add('insignia',240,540,.99,{id:e.id,color:col,r:g.enhanced?142:95});
          add('ascend',240,653,.86,{color:col,high:true});
          if(e.id===0||e.id===3)for(let i=0;i<3;i++)add('echo',240,683,.83,{age:-i*.12,rank:2,color:col,high:true});
          if(e.id===1||e.id===2)for(let j=1;j<8;j++)add('sigil',j*60,657,.78,{r:38,color:col});
          if(e.timed){
            freeze=Math.max(freeze,.034);jolt=Math.max(jolt,4.5);
            add('sigil',240,642,.74,{r:118,color:'#ffe27a'});
            add('halo',240,646,.52,{r:132,color:'#ffd466'});
            burst(240,648,22,'#ffe58c',210);
            add('num',240,594,.96,{label:'时机技 +'+(e.ampPct||25)+'% · 冷却−'+(e.cdRefund||4)+'s',size:17,color:'#ffe894'})
          }
          break
        }
        case 'mend':burst(240,667,15,'#69ffbd',156);break;
        case 'fusion':add('ascend',240,660,1.22,{color:Voyage.fusions[e.id].color,high:true});break;
        case 'link':{
          const col=Voyage.fusions[e.id].color;
          const r={net:112,orbit:104,thaw:124,solar:108,hail:108,abyss:105,plasma:128,squall:126,rime:112,glaze:122,graviton:102}[e.id]||108;
          add('combine',p.x,p.y,1.02,{color:col,id:e.id,r});
          burst(p.x,p.y,16,col,185);break
        }
        case 'meteor':jolt=g.skills.meteor>=3?3:1.5;break;
        case 'rift':case 'collapse':case 'crack':{
          if(e.type==='crack'){
            burst(p.x,p.y,e.shatter?18:13,e.shatter?'#ffcf74':'#ff778b',e.shatter?210:190);
            if(e.shatter){
              freeze=Math.max(freeze,.038);jolt=Math.max(jolt,4);
              add('num',p.x,p.y-20,.78,{label:'破甲 +35%',size:18,color:'#ffcf74'})
            }
          }
          if(e.type==='collapse')add('halo',p.x,p.y,.38,{r:e.r||95,color:'#ffce71'});break
        }
        case 'flare':{
          for(const x of [32,448])add('ray',x,636-(Math.min(6,g.up.post)-1)*5,.42,{tx:p.x,ty:p.y,color:'#ff8e42',rank:5});
          add('sigil',p.x,p.y,.42,{r:65,color:'#ffc769'});break
        }
        case 'evolve':{
          const a=Voyage.evolutions[e.id];
          add('ascend',240,663,a.base?1.4:1,{color:a.color,high:!!a.base});
          burst(240,655,a.base?34:18,a.color,218);break
        }
        case 'upgrade':{
          const s=Harbor.SKILLS[e.key];
          if(g.skills[e.key]>=2)add('sigil',240,675,.42,{r:32+g.skills[e.key]*12,color:s.color});break
        }
        case 'beam':{
          if(!e.side)aim=Math.atan2(p.x-240,680-p.y);
          const a=e.side?pod(e.side,t):muzzle(p);
          const rank=e.side?g.skills.drone:g.skills.boost;
          const style=g.awake[e.side?'drone':'main'];
          if(!e.side){
            add('dart',a.x,a.y,.047,{fresh:true,muzzle:true,tx:p.x,ty:p.y,rank,tier:style.n,color:style.n?style.color:paint.dye(g.leader)});
            break
          }
          add('ray',a.x,a.y,.095+rank*.014,{tx:p.x,ty:p.y,rank,tier:style.n,color:style.n?style.color:Breakwater.beams[rank]});break
        }
        case 'arrival':{
          const s=g.awake.main,a=muzzle(p);
          add('dart',a.x,a.y,.104,
            {fresh:true,impact:true,tx:p.x,ty:p.y,rank:g.skills.boost,tier:s.n,color:s.n?s.color:paint.dye(g.leader)});break
        }
        case 'hit':
          if(e.air){
            if(e.air.actual>0){
              add('airHit',z.x,z.y,.37,{air:e.air});
              add('airNumber',Math.min(449,Math.max(31,z.x+(e.air.row%2?12:-11))),p.y-15,.61,{label:'−'+e.air.actual,color:e.air.hue});
              marks.push({x:z.x,y:z.y,r:19,kind:'ion',age:0,life:.83});
              if(marks.length>26)marks.shift()
            }
            break
          }
          if(e.source==='main'||e.source==='drone'||e.dmg>=25)add('num',p.x+(random()-.5)*25,p.y-12,.48,{label:e.dmg,color:e.source==='post'?Voyage.towers[g.tower].color:style[e.source],size:e.source==='main'?18:14});
          burst(p.x,p.y,e.source==='main'?6:3,style[e.source],105);break;
        case 'down':
          if(fallen.length>=22)fallen.shift();
          {const well=e.finish==='void'&&g.fields.filter(f=>f.kind==='rift').sort((a,b)=>Math.hypot(a.x-z.x,a.y-z.y)-Math.hypot(b.x-z.x,b.y-z.y))[0];
          fallen.push({unit:{...z,x:0,y:0,flash:0,hidden:false,since:1,elite:0},x:z.x,y:z.y,age:0,side:z.id%2?1:-1,finish:e.finish,
            dx:well&&Math.hypot(well.x-z.x,well.y-z.y)<well.r+20?well.x-z.x:0,dy:well&&Math.hypot(well.x-z.x,well.y-z.y)<well.r+20?well.y-z.y:-19,
            life:z.kind==='b'?.91:({ice:.72,fire:.86,spark:.75,void:.62,ion:.53,wave:.64})[e.finish]||.48})}
          burst(p.x,p.y,z.kind==='b'?22:7,({ice:'#adfaff',spark:'#66bfff',fire:'#ff9429'})[e.finish]||'#16252a',115);
          if(e.finish!=='void')marks.push({x:z.x,y:z.y,age:0,r:16*z.size,life:2.7,kind:e.finish});
          if(marks.length>26)marks.shift();break;
        case 'heal':add('num',p.x,p.y-34,.62,{label:'+',color:'#75ffc0',size:25});break;
        case 'aura':case 'call':case 'shard':case 'storm':case 'pop':case 'drone':{
          const color={aura:'#57ff94',call:'#f582fe',shard:cyan,storm:'#8ebaff',pop:'#ff8834',drone:flame}[e.type];
          if(e.type==='storm')break;
          if(e.type!=='drone')add('halo',z.x,z.y,.45,{r:e.r||64,color});burst(p.x,p.y,e.type==='drone'?3:8,color,150);break
        }
        case 'quake':jolt=9;flash=.4;break;
        case 'breach':
          if(!e.dmg){add('num',e.x,661,.48,{label:'盾 −'+e.absorbed,color:cyan,size:16});break}
          flash=.32;jolt=5;add('num',e.x,667,.68,{label:'−'+e.dmg,color:'#ff684d',size:23});burst(e.x,664,10,flame,135);break;
        case 'horn':
          add('echo',240,665,.34,{shape:e.shape,rank:g.skills.siren,high:g.evos.has('aurora')});
          jolt=2+.5*g.skills.siren;break;
        case 'burst':add('burst',z.x,z.y,.26,{r:e.r,rank:g.skills.splash});break;
        case 'ice':add('ice',z.x,z.y,1.08,{r:e.r,rank:g.skills.frost,tier:g.awake.frost.n,branch:e.branch});break;
        case 'anger':jolt=5;break;
      }
    }
    function drawEffects(ground=false,dim=1){
      for(const e of fx){
        if(e.age<0||e.type==='airHit'||e.type==='airNumber'||e.type==='dart'||e.type==='treasure')continue;
        const floor=e.type==='ice'||(e.type==='seal'||e.type==='darkHit')&&(e.k==='frost'||e.k==='meteor');
        if(floor!==ground)continue;
        const p=e.age/e.life,{x,y,color}=e;
        const keep=e.type==='num'||e.type==='breakMark'||e.type==='edictMark'||e.type==='sigilRise';
        c.save();c.globalAlpha=(1-p)*(keep?1:dim);
        switch(e.type){
          case 'sigilRise':{
            const r=12+e.rank*3+p*29;
            c.translate(x,y-24*p);glow(0,0,r*1.7,color+'61');
            Matter.wind(c,0,0,r,p,color,27,28);
            type(e.label,Math.max(58-x,Math.min(0,W-58-x)),-r-9,15,color);break
          }
          case 'breakMark':case 'edictMark':front.pulse(e,p);break;
          case 'circuit':case 'insignia':case 'banner':case 'corona':paint.effect(e,p);break;
          case 'surge':case 'resound':tides.effect(e,p);break;
          case 'duet':case 'combine':duo.draw(e,p);break;
          case 'seal':glyph.seal(e,p);break;
          case 'sigil':case 'ascend':{
            const r=(e.r||119)*Math.sqrt(p);
            glow(x,y,r,color+'71');Matter.wind(c,x,y,r,e.age,color,34,96);break
          }
          case 'ray':Breakwater.lance(c,x,y,e.tx,e.ty,e.rank,e.age,Math.min(1,(1-p)*3),color);break;
          case 'echo':{
            if(e.shape)Breakwater.sound(c,e.shape,p,e.age);
            else Matter.surge(c,x,y-p*540,174,e.age,e.rank,true,e.color);
            break
          }
          case 'part':{
            const a=x+e.dx*e.age,b=y+e.dy*e.age+105*e.age*e.age;
            line([a,b,a+e.dx*.042,b+e.dy*.042],color,2.6); break
          }
          case 'halo':Matter.wind(c,x,y,e.r,e.age,color,19);break;
          case 'darkHit':{
            if(e.k==='siren')Breakwater.sound(c,e.shape,p,e.age,true);
            if(e.k==='frost'){Matter.wind(c,x,y,e.r,e.age,'#8dfeff',68,74);Breakwater.dust(c,x,y,e.r,e.r,e.age,1,'#75ebff',134)}
            if(e.k==='arc')NightSky.lightning(c,x+46,0,x,y-20,e.age,78,1.05);
            if(e.k==='drone')Matter.fly(c,x,y-19,63,e.age,'#ffbe59');
            break
          }
          case 'ice':
            c.globalAlpha=Math.min(1,(1-p)*2.4);Breakwater.ice(c,x,y,e.r,e.age,e.rank,e.branch,e.tier);break;
          case 'burst':Matter.fire(c,x,y,e.r*Math.sqrt(p),e.age,12,e.rank>=4);break;
          case 'num':
            type(e.label,x,y-36*Math.sqrt(p),e.size,color);break;
        }
        c.restore()
      }
    }
    function rounds(g){
      for(const e of fx)if(e.type==='dart')paint.effect(e,e.age/e.life);
      for(const f of g.flights){
        if(!Harbor.inRange(f.z))continue;
        const a=xy(f.z),s=g.awake.main,from=muzzle(a);
        paint.effect({type:'dart',flying:true,stars:g.pact.seats[0]?.stars||0,id:g.leader,x:from.x,y:from.y,
          tx:a.x,ty:a.y,tier:s.n,color:s.n?s.color:paint.dye(g.leader),rank:f.rank},f.age/f.life)
      }
    }
    function projectiles(g){
      for(const a of g.spit){
        const p=a.age/a.life,mark=i=>[a.x+(a.tx-a.x)*i,a.y+(Harbor.GATE-a.y)*i-216*i*(1-i)];
        const [x,y]=mark(p);
        if(a.ember){
          oval(a.tx,Harbor.GATE,25-10*p,9,'#fe512953','#ffc576',2);
          for(let j=8;j>0;j--)line([...mark(Math.max(0,p-.019*j)),...mark(Math.max(0,p-.019*(j-1)))],j>4?'#ff4116bc':'#ffac28ed',12-j);
          glow(x,y,30,'#ff411d');oval(x,y,7,7,'#ffe982','#fff8ca',2);continue
        }
        oval(a.tx,Harbor.GATE,21-10*p,8,'#a6fc5140','#dcff68',1.5);
        for(let j=5;j>0;j--)line([...mark(Math.max(0,p-.027*j)),...mark(Math.max(0,p-.027*(j-1)))],'#abef54b7',7-j);
        glow(x,y,19,'#9fff51');oval(x,y,6,6,'#eaff82','#608c30',2)
      }
    }
    function stageOptics(g,t){
      const sector=Voyage.X.charts[g.chapter||0].color;
      c.save();
      // 地面纵深：上方冷、下方暖，中央保留目标对比度。
      const depth=c.createLinearGradient(0,110,0,690);
      depth.addColorStop(0,'#06131b05');depth.addColorStop(.46,'#07131b16');depth.addColorStop(1,'#02091278');
      c.fillStyle=depth;c.fillRect(0,100,W,590);
      // 远景港口轮廓与缓慢视差，让战场不再是贴在前景上的竖屏。
      c.save();c.globalAlpha=.16;c.fillStyle='#0a222d';
      const drift=Math.sin(t*.055)*5;
      c.fillRect(18+drift,224,54,58);c.fillRect(78-drift,205,10,77);c.fillRect(86-drift,210,58,72);
      c.fillRect(334+drift,196,12,86);c.fillRect(346+drift,210,72,72);c.fillRect(428-drift,218,34,64);
      c.strokeStyle='#173844';c.lineWidth=3;c.beginPath();c.moveTo(83-drift,208);c.lineTo(112-drift,182);c.lineTo(139-drift,208);c.moveTo(339+drift,199);c.lineTo(370+drift,171);c.lineTo(400+drift,199);c.stroke();
      c.globalAlpha=.08;c.strokeStyle='#9ac6ca';c.lineWidth=1;c.beginPath();c.moveTo(0,282);c.lineTo(W,278);c.stroke();
      // 港口警示旗随海风摆动，为静态远景提供小幅生命感。
      c.globalAlpha=.32;c.strokeStyle='#7b9698';c.lineWidth=1.2;
      for(const [fx,fy] of [[54,286],[426,274]]){
        c.beginPath();c.moveTo(fx,fy);c.lineTo(fx,fy-34);c.stroke();
        const flap=Math.sin(t*2.1+fx)*3;
        c.fillStyle=fx<100?'#c65b36':'#d1a24e';c.beginPath();c.moveTo(fx,fy-33);c.quadraticCurveTo(fx+13,fy-38+flap,fx+25,fy-30);c.quadraticCurveTo(fx+12,fy-25,fx,fy-27);c.closePath();c.fill()
      }
      c.restore();
      // 技能只照亮附近地面与低矮轮廓，不让整个屏幕一起变亮。
      c.save();c.globalCompositeOperation='screen';let lights=0;
      for(const e of fx){
        if(lights>=7||e.age<0||!(e.life>0))continue;
        if(!['ice','burst','seal','darkHit','echo','halo'].includes(e.type))continue;
        const p=clamp(e.age/e.life),fallback=({ice:'#79eaff',burst:'#ff984d',seal:'#c58aff',darkHit:'#9bbcff',echo:'#ff9edb',halo:'#ffe0a0'})[e.type]||'#9bbcff';
        const raw=typeof e.color==='string'?e.color:'';
        const col=/^#[0-9a-f]{6}$/i.test(raw)?raw:/^#[0-9a-f]{8}$/i.test(raw)?raw.slice(0,7):fallback;
        const r=Math.max(2,(e.r||54)*(.55+.45*Math.sin(Math.PI*p))),a=clamp(1-p)*.055;
        const grad=c.createRadialGradient(e.x,e.y,1,e.x,e.y,r);
        grad.addColorStop(0,col+Math.round(a*255).toString(16).padStart(2,'0'));grad.addColorStop(.55,col+'12');grad.addColorStop(1,col+'00');
        c.fillStyle=grad;c.beginPath();c.ellipse(e.x,e.y,r,r*.38,0,0,PI*2);c.fill();lights++
      }
      c.restore();
      // 透视木板缝与横向钉线，向码头深处收束。
      c.save();c.globalAlpha=.16;c.strokeStyle='#9db9bd';c.lineWidth=.7;
      for(let i=-5;i<=5;i++){
        c.beginPath();c.moveTo(240+i*13,248);c.lineTo(240+i*92,690);c.stroke()
      }
      for(let y=282;y<686;y+=18+(y-282)*.052){
        const a=.35+(y-282)/430;
        c.globalAlpha=.05+a*.11;c.beginPath();c.moveTo(28,y);c.lineTo(452,y);c.stroke();
        for(let x=48;x<452;x+=54){c.fillStyle='#c4d6d2';c.fillRect(x,y+2,1.2,1.2)}
      }
      c.restore();
      // 两层海雾以不同速度穿过街道，形成前、中、远景的呼吸感。
      for(let i=0;i<2;i++){
        const y=250+i*155+Math.sin(t*.16+i)*10,x=Math.sin(t*.045+i*2)*70;
        const fog=c.createLinearGradient(0,y,0,y+92);fog.addColorStop(0,'rgba(133,190,198,0)');fog.addColorStop(.52,'rgba(133,190,198,'+(i?.026:.018)+')');fog.addColorStop(1,'rgba(133,190,198,0)');
        c.fillStyle=fog;c.fillRect(x-70,y,W+140,92)
      }
      // 积水反射：固定位置与缓慢流光，不读取随机数。
      for(let i=0;i<9;i++){
        const x=56+(i*113)%368,y=330+(i*79)%307,rx=20+(i*17)%35,ry=4+(i%3)*2;
        c.save();c.translate(x,y);c.scale(1,ry/rx);
        const p=c.createRadialGradient(0,0,0,0,0,rx);
        p.addColorStop(0,'#a8e7eb20');p.addColorStop(.58,sector+'12');p.addColorStop(1,'#07131b00');
        c.fillStyle=p;c.beginPath();c.arc(0,0,rx,0,PI*2);c.fill();c.restore();
        c.save();c.globalAlpha=.12+.05*Math.sin(t*.9+i);c.strokeStyle=i%3?sector:'#ffd39a';c.lineWidth=.8;
        c.beginPath();c.ellipse(x,y,rx*.72,ry*.62,0,.2,PI*1.45);c.stroke();c.restore()
      }
      // 灯塔扫光只落在路面，保持角色与 UI 的明暗独立。
      const sweep=Math.sin(t*.24)*118;
      const beam=c.createLinearGradient(240+sweep-120,0,240+sweep+120,0);
      beam.addColorStop(0,'#ffd59a00');beam.addColorStop(.48,'#ffd59a0b');beam.addColorStop(.56,'#fff0c71c');beam.addColorStop(1,'#ffd59a00');
      c.save();c.globalCompositeOperation='screen';c.fillStyle=beam;c.beginPath();
      c.moveTo(240+sweep-18,206);c.lineTo(240+sweep+18,206);c.lineTo(240+sweep+150,686);c.lineTo(240+sweep-150,686);c.closePath();c.fill();c.restore();
      // 活动引力井与 elemental 场在地面上的反光，先于角色绘制。
      c.save();c.globalCompositeOperation='screen';
      for(const f of g.fields||[]){
        const col=f.kind==='rift'?'#b987ff':f.kind==='frost'?'#78eaff':f.kind==='arc'?'#79bfff':'#ff9b4a';
        const a=.035+.018*Math.sin(t*4+f.x);
        const grad=c.createRadialGradient(f.x,f.y,2,f.x,f.y,f.r*.9);
        grad.addColorStop(0,col+'38');grad.addColorStop(.55,col+'16');grad.addColorStop(1,col+'00');
        c.globalAlpha=a*5;c.fillStyle=grad;c.beginPath();c.ellipse(f.x,f.y,f.r,f.r*.4,0,0,PI*2);c.fill()
      }
      c.restore();c.restore()
    }
    function draw(g,dt,real=dt){
      c=ctx;ward=paint;c.save();c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';
      const hitFreeze=freeze>0,vdt=hitFreeze?0:dt,vreal=hitFreeze?0:real;
      if(hitFreeze)freeze=Math.max(0,freeze-(real||dt||.016));
      t+=vdt;flash=Math.max(0,flash-dt);jolt=Math.max(0,jolt-dt*29);
      const crowdVfx=(g.nova?.running?.length||0)*2+(g.surge?.fields?.length||0)*1.5+(g.fields?.length||0)*.8+(g.morph?.active?.length||0)+fx.length/32;
      const vfxDim=crowdVfx<=2.5?1:clamp(1-(crowdVfx-2.5)*.075,.58,1);
      const groundDim=Math.max(.74,vfxDim);
      if(jolt&&AuroraArt.opts.shake)c.translate((random()-.5)*jolt,(random()-.5)*jolt);
      paint.region(g,t);
      if(g.weather)seaWeather(c,g,t);else StarArt.weather(c,g,t);
      stageOptics(g,t);
      marks=marks.filter(m=>(m.age+=vdt)<m.life);
      for(const m of marks)Breakwater.mark(c,m);
      if(g.up.strip){
        rect(42,525-g.perks.length,396,140+g.perks.length,'#4df9de13');
        for(let y=527-g.perks.length;y<657;y+=23){
          for(let x=44;x<427;x+=32)line([x,y+6,x+14,y,x+28,y+6],'#82fbe94d',1+Math.min(6,g.up.strip)*.55)
        }
        line([42,525-g.perks.length,438,525-g.perks.length],'#a5fff785',2)
      }
      if(g.mission.scene===0)for(let x of [42,438]){glow(x,58,48,'#ff9a4150');glow(x,342,33+3*Math.sin(t*5),'#ff912e40')}
      if(g.night){
        for(let i=0;i<34;i++){
          const x=(i*179+t*24)%W,y=700-((i*107+t*(34+i%7*6))%670);
          line([x,y,x+1.6,y-4],'#ffa05caa',1.6)
        }
      }
      // 短促的开火、着弹与掉落按显示时间播放，首帧必画。飞行位置仍由战斗时钟决定。
      fx=fx.filter(e=>{
        if(e.fresh){e.fresh=false;return true}
        e.age+=e.type==='dart'||e.type==='treasure'?vreal:vdt;
        return e.age<e.life
      });
      c.save();c.globalAlpha*=groundDim;
      elements.ground(g,vdt);
      // 重合的引力井只合并画面。伤害、持续时间和位移仍按各自的战斗实体计算。
      const wells=[];
      for(const f of g.fields)if(f.kind==='rift'){
        const prev=wells.find(a=>Math.hypot(a.f.x-f.x,a.f.y-f.y)<Math.min(f.r,a.f.r)*.24);
        if(!prev)wells.push({f,relic:f.relic});
        else{prev.relic||=f.relic;if(f.r>prev.f.r||prev.f.life<.14)prev.f=f}
      }
      const wellsArt=top=>{
        for(const {f,relic} of wells)NightSky.vortex(c,f,t,f.polar===1?6:f.polar?3:g.skills.rift,top,relic?4:g.awake.rift.n)
      };
      wellsArt(false);
      tides.ground(g,t);morph.ground(g);drawEffects(true,groundDim);surge.paint(g,true);
      if(battle&&typeof FogportVisual!=='undefined'&&FogportVisual.enabled)FogportVisual.ground(c,g,groundDim,vdt);
      c.restore();
      fallen=fallen.filter(a=>(a.age+=vdt)<a.life);
      for(const a of fallen)surge.fall(a,t);
      const enemies=g.foes.filter(z=>!battle||z.y>=Harbor.ENTRY-8).sort((a,b)=>a.y-b.y);
      front.ground(g,t);
      if(g.guarded){
        for(const z of enemies)if(z.guard&&Harbor.inRange(z)){
          const pts=[z.x,z.y-44,g.boss.x,g.boss.y-57];
          line(pts,'#ffac4870',7);line(pts,'#ffec96',1.5);
          const a=(t*1.75)%1;
          glow(pts[0]*(1-a)+a*pts[2],pts[1]*(1-a)+a*pts[3],17,'#ffd051ef')
        }
      }
      for(let z of enemies){
        const entry=battle&&z.y<Harbor.LINE;
        if(entry){c.save();c.globalAlpha=Math.max(0,Math.min(1,(z.y-Harbor.ENTRY+6)/(Harbor.LINE-Harbor.ENTRY+6)))}
        if(z.kind==='b'&&g.hunt){
          const col=Voyage.route[z.area].tint;
          c.save();c.translate(z.x,z.y);c.scale(1,.4);sigil(0,0,65,col,t,10);c.restore();
          if(g.style===4&&g.bossCD<=4)oval(z.x,z.y-56,60,78,'#42185741','#ff9bfc',2)
        }
        if(z.monarch){paint.sovereign(g,z,t);duo.giant(g,z,t)}
        zombie(z,t);if(z.kind==='b')StarArt.armor(c,g,z,t);surge.beast(z,t);elements.reflected(g,z);tides.state(z,t);front.units(g,z,t);
        if(z.guard){
          const x=z.x,y=z.y-21;
          poly([x-12,y-8,x,y-12,x+12,y-8,x+9,y+6,x,y+13,x-9,y+6],'#833c16','#ffcf69',2);
          line([x-5,y-4,x,y-6,x+5,y-4,x,y+5,x-5,y-4],'#fff3bc',2)
        }
        if(entry)c.restore();
        if(!entry&&g.marked>0){const yy=z.y-71*z.size;line([z.x-5,yy,z.x,yy+5,z.x+5,yy],'#ffbd71',2.5)}

      }
      elements.air(g);
      const target=g.foes.find(z=>z.id===g.locked);
      if(target&&!g.isRehearsal){
        const u=target.x,v=target.y-70*target.size;
        poly([u-5,v-4,u+5,v-4,u,v+2],'#ffd776',ink,1)
      }
      if(g.threat&&g.boss?.hp>0&&g.bossCD<=4){
        const p=xy(g.boss);glow(p.x,p.y,80,'#ff4a3150');

      }
      barrier(g,t);allies(g,t,aim);if(g.leader<0)hero(t,aim);
      for(const x of [32,448])if(g.up.post&&g.awake.post.n){
        const q=g.awake.post,y=636-(Math.min(6,g.up.post)-1)*5;
        sigil(x,y,14+q.n*3,q.color,t*1.6,6);if(q.n===4)crown(x,y,21,6,-t,q.color,12)
      }
      if(g.quality&&g.leader<0){
        const col=Voyage.grades[g.quality].color;
        glow(240,695,18,col+'7b');shard(240,696,8,4,0,col);
        if(g.quality>=3)sigil(240,688,29,col,t*.84,6)
      }
      if(g.skills.drone>0)drone(-1,t,g);if(g.skills.drone>=2)drone(1,t,g);if(g.evos.has('wing'))drone(2,t,g);if(g.evos.has('fleet'))drone(3,t,g);
      c.save();c.globalAlpha=.23;
      if(!g.sky&&!g.weather&&![3,4,6,7].includes(g.chapter)&&g.mission.scene!==3&&g.mission.scene!==1)for(const [x,y,v] of drops){
        const a=(x+W-(t*v*68%W))%W,b=(y+t*v*435)%H;
        line([a,b,a-2*v,b+14*v],'#c4ebff',.85*v)
      }
      c.restore();
      if(g.overload>0){
        c.save();c.globalAlpha=.42+.24*Math.sin(t*14);
        rect(0,660,W,5,'#ffba54');glow(240,664,84,'#ff9b3d66');
        c.restore()
      }
      drawEffects(false,vfxDim);
      c.save();c.globalAlpha*=vfxDim;
      morph.draw(g);surge.paint(g);StarArt.paint(c,g);AuroraArt.paint(c,g,fx,t);
      // 仅保留近核热气与暗核，按密度柔化避免遮挡关键威胁。
      wellsArt(true);
      c.restore();
      tideWard(c,g);
      // 仅在确实命中时绘制着弹和扣血。压到编队前方，避开遮挡。
      for(const e of fx)if(e.type==='airHit')Breakwater.airImpact(c,e,e.age/e.life);
      rounds(g);
      for(const e of fx)if(e.type==='treasure')Salvage.draw(c,e,e.age/e.life);
      // 敌方投射物（余烬火球、酸液）始终压在己方大招特效之上，确保玩家能看清并开潮盾/抢修。
      projectiles(g);
      for(const e of fx)if(e.type==='airNumber'){
        const p=e.age/e.life;
        c.save();c.globalAlpha=Math.min(1,(1-p)*2.1);
        type(e.label,e.x,e.y-47*Math.sqrt(p),p<.25?21:18,e.color,'center',4);c.restore()
      }
      // 关键威胁（潜行者轮廓、胀爆者逼近、破甲易伤、手动锁定）与受伤血条始终置顶显示。
      for(const z of enemies){
        if(z.kind==='c'&&z.hidden&&z.y>=Harbor.LINE){
          c.save();c.globalAlpha=.56+.18*Math.sin(t*9+z.id);
          c.setLineDash([4,4]);ring(z.x,z.y-26*z.size,17*z.size,'#72f2ff',1.5);
          c.setLineDash([]);c.restore()
        }
        if(z.kind==='v'&&z.y>=430){
          const urgent=clamp((z.y-430)/200,0,1);
          c.save();c.globalAlpha=.45+.45*urgent;
          ring(z.x,z.y-6,15+5*Math.sin(t*13+z.id),'#ff7236',1.6+urgent);
          if(z.y>=490)type('!',z.x,z.y-68*z.size,15,'#ff9642');
          c.restore()
        }
        if(z.hp<z.max && z.kind!=='b'){
          const y=z.y-61*z.size;
          rect(z.x-15,y,30,4.5,'#001620de');rect(z.x-14,y+1,28*z.hp/z.max,2.5,z.sunder>0?'#ffd166':z.cold?'#6ffbff':'#ff7251')
        }
        if(z.sunder>0||z.exposed>0){
          const y=z.y-(z.kind==='b'?78:69)*z.size;
          const col=z.exposed>0?'#8effea':'#ffd166';
          type(z.exposed>0?'破甲 +55%':'易伤',z.x,y,z.kind==='b'?14:11,col)
        }
      }
      if(target&&!g.isRehearsal){
        const u=target.x,v=target.y-28*target.size,r=Math.max(18,target.size*18);
        c.save();c.globalAlpha=.82;ring(u,v,r,'#ffd776',1.6);
        line([u-r-5,v,u-r+3,v],'#ffd776',1.8);line([u+r-3,v,u+r+5,v],'#ffd776',1.8);
        c.restore()
      }
      if(g.threat&&g.boss?.hp>0&&g.bossCD<=4){
        const p=xy(g.boss);type(g.bossCD.toFixed(1),p.x,p.y-71,20,'#ffe093')
      }
      front.overlay(g,t);
      if(g.tacticalAim){
        const {x,y,r=115}=g.tacticalAim;
        c.save();c.globalAlpha=.86;
        oval(x,y,r,r*.88,'#49f7dd18','#85fff0',2);
        c.setLineDash([7,6]);ring(x,y,r*.58,'#c2fff7',1.5);c.setLineDash([]);
        line([x-16,y,x+16,y],'#fff6c8',2);line([x,y-16,x,y+16],'#fff6c8',2);
        type('点击投放聚能轰炸',x,Math.max(122,y-r-10),13,'#a9fff4');
        c.restore()
      }
      if(hitFreeze){
        c.save();c.globalAlpha=.14*(freeze/.048);
        rect(0,0,W,H,'#d8fff8');c.restore()
      }
      if(flash>0){
        const grad=c.createLinearGradient(0,510,0,758);grad.addColorStop(0,'#ed312000');grad.addColorStop(1,'#ed3120');
        c.globalAlpha=flash;rect(0,510,W,260,grad);c.globalAlpha=1;
      }
      c.restore();
    }
    return {draw,event,get frozen(){return freeze>0},reset(){fx.length=marks.length=fallen.length=0;jolt=flash=aim=t=freeze=0;elements.reset()}}
  }
  function fort(canvas,g){
    c=canvas.getContext('2d');c.setTransform(canvas.width/480,0,0,canvas.height/188,0,-528*canvas.height/188);
    c.clearRect(0,528,480,188);
    if(g.up.strip){
      rect(32,522-g.perks.length,416,140+g.perks.length,'#4df9de22');
      for(let y=540;y<657;y+=24)for(let x=43;x<427;x+=32)line([x,y+6,x+14,y,x+28,y+6],'#82fbe964',1+Math.min(6,g.up.strip))
    }
    ward=sketch(c);barrier(g,1.3);allies(g,1.3);if(g.leader<0)hero(1.2,0)
  }
  function sovereign(canvas,area){
    c=canvas.getContext('2d');c.setTransform(1.38,0,0,1.38,150,247);
    c.lineCap='round';c.lineJoin='round';
    const z={kind:'b',area,night:true,walking:2,attack:0,x:0,y:0,size:2.55,since:1,phase:1,variant:0};
    const model={chapter:Math.floor(area/5),kingPhase:2,bossCD:3};
    sketch(c).sovereign(model,z,1.8);pactBrush(c).giant(model,z,1.8);zombie(z,1.9)
  }
  return {init,portrait,fort,sovereign}
})();
