// 联手与融合共用战场坐标。所有随机纹理由角度和相位生成，不消耗战斗随机数。
function pactArt(c,{poly,oval,line,ring,glow,shard,crown,sigil}){
  const pi=Math.PI,tau=pi*2,ice='#8aefff',sun='#ffba49',white='#fffad9',ink='#081820';
  const unit=x=>Math.max(0,Math.min(1,x));
  function stroke(make,color,w){
    c.beginPath();make();
    for(const [col,k] of [[color+'30',3],[color,.94],['#fffef1',.29]]){
      c.strokeStyle=col;c.lineWidth=w*k;c.stroke()
    }
  }
  function arc(x,y,r,theta,len,col,w=4){stroke(()=>c.arc(x,y,r,theta,theta+len),col,w)}
  function rays(r,n,t,a,b){
    c.save();c.rotate(t);
    for(let i=0;i<n;i++){
      const col=i%2?a:b,h=r*(.25+.45*Math.sin(i*4)**2);
      c.rotate(tau/n);poly([-3,-r*.46,0,-r-h,3,-r*.46],col+'91',null);
      if(i%2)shard(0,-r-h,9,2,0,col)
    }
    c.restore()
  }
  function ribbon(x,y,r,p,a,b,tier){
    for(const j of [-1,1]){
      const X=j<0?240:317,col=j<0?a:b,u=unit(p*4),d=1-u;
      const mx=(X+x)/2+j*(136+18*tier),my=y+Math.max(23,(650-y)*.23);
      const tipX=d*d*X+2*u*d*mx+u*u*x,tipY=d*d*657+2*u*d*my+u*u*y;
      c.save();c.globalAlpha*=unit(1.5-p*2.7);
      for(let k=0;k<=tier;k++){
        const shift=k===0?0:(k%2?-1:1)*k*12;
        stroke(()=>{c.moveTo(X,657);c.quadraticCurveTo(d*X+u*mx+shift,d*657+u*my,tipX,tipY)},col,k?1.35:4+tier*1.25)
      }
      glow(tipX,tipY,32,col);shard(tipX,tipY,17,6,j*.41,col);
      c.restore()
    }
  }
  function duet(e,p){
    const {x,y,q,tier}=e,[a,b]=e.actors.map(i=>Voyage.crew[i].color);
    ribbon(x,y,q.r,p,a,b,tier);
    const h=unit((p-.14)/.86),v=1-(1-h)**4;
    if(!v)return;
    const r=q.r*(.12+.88*v),spin=h*(1+tier*.19)*pi;
    c.globalAlpha=unit((1-p)*2.4);c.translate(x,y);
    glow(0,0,r*1.17,a+'6b');
    // 每组的核心轮廓在初始星级就能辨认；星级改变外层细节。
    if(unique(q.key,r,h,spin,a,b)){
      if(tier)Matter.wind(c,0,0,r,h,a,12+9*tier,27);
      return
    }
    Matter.wind(c,0,0,r,h,b,14+10*tier,49);
    const shape=q.shape;
    if(shape==='wave'){
      for(let j=0;j<3;j++){
        const R=r*(.56+.27*j),y0=r*.64-h*68;
        arc(0,y0,R,pi+.53,pi-1.06,j%2?b:ice,9-j*2);
        for(let k=-2;k<=2;k++){
          const f=k*.31;
          shard(Math.sin(f)*R,y0-Math.cos(f)*R,16,4,f,ice)
        }
      }
    }else if(shape==='bloom'){
      c.rotate(-spin*.33);
      for(let j=0;j<8;j++){
        c.rotate(pi/4);const col=j%2?b:a;
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.36,-r*.45,-r*.23,-r*.71,0,-r*.88);
        c.bezierCurveTo(r*.23,-r*.71,r*.36,-r*.45,0,0);
        c.fillStyle=col+'5d';c.fill();c.strokeStyle=col;c.lineWidth=1.8;c.stroke();
        shard(0,-r*.54,27,5,0,'#b2ffd1')
      }
      glow(0,0,45,'#74ffd4');line([-15,0,15,0],white,7);line([0,-15,0,15],white,7)
    }else if(shape==='sight'){
      c.rotate(-.22+spin*.17);
      for(let j=0;j<4;j++){
        c.rotate(pi/2);arc(0,0,r*.61,.2,1.17,'#ff8666',5);
        line([0,-r*1.2,0,-r*.28],white,2.3);shard(0,-r*.85,19,7,pi,'#ff725c')
      }
      ring(0,0,12,white,3);glow(0,0,25,b);arc(0,0,r*.41,spin*4,2,sun)
    }else if(shape==='spark'){
      c.rotate(spin*.4);
      for(let j=0;j<6;j++){
        c.rotate(pi/3);
        const k=10*Math.sin(j*4+Math.floor(p*24)*12);
        stroke(()=>{c.moveTo(0,0);c.lineTo(16,-r*.3);c.lineTo(k-12,-r*.33);c.lineTo(6+k,-r*.7);c.lineTo(-15,-r*.68);c.lineTo(0,-r)},j%2?b:ice,4);
        glow(0,-r,25,j%2?ice:a)
      }
    }else if(shape==='halo'){
      column(r,unit(2.6-h*3),sun);
      c.scale(1,.45);
      for(let i=0;i<3;i++)arc(0,-r*(1-h)*i,r*(1-i*.15),spin+i,5.5,i===1?a:b,4)
    }else{
      vortex(r,spin,'#ff7827',b,true)
    }
  }
  function unique(key,r,t,s,a,b){
    const gold='#ffd978',green='#7fffc0';
    c.save();
    if(key==='02'){
      // 绿洲。上扬水滴和水面涟漪
      for(let i=0;i<3;i++)oval(0,-r*(.3-.12*i),r*(1-.14*i),r*.37,'#3dffdd16',i%2?white:green,2.8);
      for(let j=0;j<9;j++){
        const x=Math.cos(j*6.97)*r*.88,y=r*(.56-((j*.39+t*1.7)%1)*1.48);
        shard(x,y,18,7,.18,green);glow(x,y,13,'#74ffdeb2')
      }
      stroke(()=>{c.moveTo(0,-r*.8);c.bezierCurveTo(-r*.95,r*.6,r*.95,r*.6,0,-r*.8)},green,5)
    }else if(key==='12'||key==='15'){
      // 方舟的六边形护盾和日轮的两翼
      const col=key==='12'?green:gold;
      for(let i=0;i<6;i++){
        c.rotate(pi/3);
        if(key==='12'){
          const z=r*.36;
          poly([0,-r,-z,-r*.8,-z,-r*.46,0,-r*.26,z,-r*.46,z,-r*.8],col+'3c',col,2)
        }else{
          shard(0,-r*.74,26,8,0,gold);arc(0,0,r*.56,.02,.85,sun,4.5)
        }
      }
      if(key==='15'){
        for(const side of [-1,1])for(let j=0;j<4;j++)line([0,r*.33,side*r*(.64+j*.11),-r*(.5-j*.23)],gold,6-j);
        column(r*.42,1-t,gold)
      }
      const w=r*.37;
      poly([-w,-w*.71,0,-w*1.16,w,-w*.71,w*.83,w*.52,0,w*1.36,-w*.83,w*.52],'#0d4654',col,4);
      line([0,-w*.53,0,w*.54],white,6);line([-w*.51,0,w*.51,0],white,6)
    }else if(key==='14'){
      for(const side of [-1,1]){
        c.save();c.scale(side,1);c.translate(r*.86,0);
        ring(0,0,14,white,3);glow(0,0,27,a);
        for(let i=-2;i<=2;i++){
          const y=i*r*.32;
          stroke(()=>{c.moveTo(0,0);c.quadraticCurveTo(-r*.43,y*1.9,-r*.86,0)},i%2?b:sun,2.4);
          const f=(t*3+i*.2+3)%1;shard(-r*.86*f,y*3.8*f*(1-f),11,3,-pi/2,white)
        }
        c.restore()
      }
      glow(0,0,r*.38,ice);ring(0,0,19+6*Math.sin(s*8),white,4)
    }else if(key==='23'){
      // 生命标记。藤蔓回收
      for(let j=0;j<5;j++){
        c.rotate(tau/5);
        const x=Math.sin(s*3+j)*15;
        stroke(()=>{c.moveTo(0,0);c.bezierCurveTo(x,-r*.27,-x*2,-r*.68,0,-r)},green,4);
        shard(x*.34,-r*.5,18,6,-.8,green);
        const d=-r*(1-((t*2+j/5)%1));glow(0,d,19,green);ring(0,d,5,white,2)
      }
      glow(0,0,32,'#1c775d');line([0,-21,0,21],white,10);line([-21,0,21,0],white,10)
    }else if(key==='24'){
      for(let i=0;i<3;i++){
        c.save();c.rotate(i*pi/3+s*.29);
        oval(0,0,r,r*.36,'#13ffd421',i%2?ice:green,2);
        const x=Math.cos(s*3+i)*r,y=Math.sin(s*3+i)*r*.36;
        glow(x,y,21,green);shard(x,y,14,6,s,white);c.restore()
      }
      crown(0,0,r*.33,6,-s,green,22);glow(0,0,24,white)
    }else if(key==='25'){
      // 长明颂的表盘，指针倒转
      Matter.surge(c,0,0,r,t,3);
      for(let j=0;j<12;j++){c.rotate(pi/6);line([0,-r*.92,0,-r*(j%3?.81:.67)],white,j%3?2:6)}
      line([r*.49,-r*.33,0,0,r*.68*Math.cos(-4*s),r*.68*Math.sin(-4*s)],gold,6);
      arc(0,0,r*1.07,-s*3,1.5,green,6);glow(0,0,28,gold)
    }else if(key==='34'){
      const q=r*.66;
      c.rotate(s*.12);for(let j=-2;j<=2;j++){
        const h=j*q*.5;
        line([-q,h,q,h],ice,1.8);line([h,-q,h,q],ice,1.8)
      }
      for(const x of [-q,q])for(const y of [-q,q]){
        glow(x,y,22,b);ring(x,y,7,white,3);
        line([x,y,x*.7,y*.52,x*.42,y*.63,x*.45,y*.23,0,0],'#aa8aff',6);
        line([x,y,x*.7,y*.52,x*.42,y*.63,x*.45,y*.23,0,0],white,2)
      }
      glow(0,0,33,white)
    }else if(key==='35'){
      for(let i=0;i<2;i++){
        c.save();c.rotate(i?-.87:.87);
        const w=5+12*(1-t);
        poly([-w,0,0,-r*1.92,w,0,0,r*1.92],i?gold:'#ff605c',white,2);c.restore()
      }
      const d=r*(.28+.63*(1-t)**3);
      ring(0,0,d,white,2);crown(0,0,d,4,0,'#ff5e51',23);glow(0,0,31,gold)
    }else if(key==='13'){
      const red='#ff692d';
      for(let j=-4;j<=4;j++){
        const x=j*r*.22,y=(j*j*.016+.12)*r,h=r*(.6+.24*Math.cos(6*s+j));
        glow(x,y-h*.32,r*.27,red+'c8');
        poly([x-13,y,x+6,y-h*.57,x-10,y-h,x+18,y-h*.31,x+11,y],red+'da',gold,1.4);
        shard(x,y-h*.22,h*.42,6,.12,'#fff2a4')
      }
      line([-r,r*.44,r,r*.44],gold,4)
    }else{c.restore();return false}
    c.restore();return true
  }
  function fusion(e,p){
    const {id,color,x,y,r}=e,t=e.age;
    c.globalAlpha=unit((1-p)*2.4);
    if(id==='hail'){Matter.frost(c,x,y,r,t,4);Matter.thunder(c,x,y,r,t,4)}
    else if(id==='solar')Matter.fire(c,x,y,r,t,18,true);
    else if(id==='abyss')Matter.wind(c,x,y,r,t,'#dbabff',38,12);
    else if(id==='orbit'){Matter.fly(c,x,y,r,t,color);Matter.fire(c,x,y,r*.68,t,12)}
    else if(id==='thaw'){Matter.frost(c,x,y,r,t,4,0,true);Matter.fire(c,x,y,r,t,19)}
    else if(id==='net')Matter.thunder(c,x,y,r,t,6);
    else if(id==='plasma'){Matter.fire(c,x,y,r*.92,t,16);Matter.thunder(c,x,y,r,t,5)}
    else if(id==='squall'){Matter.surge(c,x,y,r,t,4,false,'#82dfff');Matter.thunder(c,x,y,r*.9,t,4)}
    else if(id==='rime'){Matter.wind(c,x,y,r,t,'#8bf5ff',34,14);Matter.frost(c,x,y,r*.95,t,4)}
    else if(id==='glaze'){Matter.frost(c,x,y,r*.92,t,4,0,true);Matter.surge(c,x,y,r,t,3,false,'#80ffea')}
    else if(id==='graviton'){Matter.wind(c,x,y,r,t,'#e5beff',36,16);Matter.fly(c,x,y,r*.85,t,'#ffe183')}
  }
  // 肩甲、腕节和三片爪刃各自转动。进入蓄力期时，臂展打开，关节转为暖色。
  function giant(g,z,t){
    const k=g.kingPhase,zone=Voyage.X.charts[g.chapter].color,wind=unit((4-g.bossCD)/3.85);
    const col=k===3?'#ff643c':zone,core=wind>.6?'#ffbd6e':col;
    c.save();c.translate(z.x,z.y-26*z.size);c.scale(z.size/3,z.size/3);
    for(let s of [-1,1]){
      c.save();c.scale(s,1);c.translate(42,-8);
      c.rotate(Math.sin(t*2+g.chapter)*.115-wind*.63+.18);
      poly([-15,-25,15,-28,51,-6,53,18,22,28,-12,5],'#1a2637',ink,4);
      poly([-23,-18,-3,-45,38,-34,53,-13,18,6,-5,-5],'#344058',ink,4);
      poly([-12,-21,-1,-39,34,-31,14,-19],'#607080',null);
      line([-10,-17,12,-13,24,-21,35,-19],col,4);
      if(k>1)for(let i=0;i<k;i++)shard(12+i*10,-34+4*i,27+5*i,7,.41+i*.24,col);
      c.translate(45,11);
      ring(0,0,13,core,3);glow(0,0,28,core+'ba');oval(0,0,6,6,white);
      c.rotate(.18+Math.sin(3*t+s)*.24-wind*.5);
      poly([-13,7,8,9,26,19,36,40,14,53,-12,37,-19,18],'#233446',ink,4);
      poly([-16,18,9,12,30,28,13,32,2,25],'#52637a',null);
      line([-12,12,-2,22,-5,26,9,41],core,3);
      c.translate(7,40);
      for(let j=-1;j<=1;j++){
        c.save();c.translate(j*14,-j*5);
        c.rotate(-.07-j*(.22+wind*.37)+Math.sin(3*t+j)*.12);
        poly([-8,-5,6,-6,6,15,-9,33,-18,37,-8,18],'#b6c8c8',ink,3);
        poly([1,0,6,-5,4,14,-12,33],core,null);
        c.restore()
      }
      c.restore()
    }
    c.restore()
  }
  function draw(e,p){if(e.type==='duet')duet(e,p);else fusion(e,p)}
  return {draw,giant}
}
