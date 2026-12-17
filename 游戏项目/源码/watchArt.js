// 战场动态绘制。发光层在血条之前，主攻沿命中向量飞行，颜色由专精和英雄分别控制。
function watchArt(c,{rect,poly,line,oval,ring,glow,shard,crown,sigil}){
const pi=Math.PI,tau=pi*2,ink='#081323',snow='#fffbe6';
const dye=id=>Voyage.crew[id]?.color||'#70eeff';
function arc(x,y,r,a,b,col,w){
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
// 六种记号由同一套轮廓缩放到弹头、塔冠、命中印记和队长技上。
function mark(id,x,y,size,col,t){
  c.save();c.translate(x,y);c.scale(size/10,size/10);
  if(id===0){
    for(const s of [-1,1]){c.save();c.scale(s,1);poly([0,-11,9,2,12,8,2,2,0,5],col,ink,1.2);line([0,-8,4,-1,8,3],snow,1.7);c.restore()}
  }else if(id===1){
    c.rotate(t);crown(0,0,7.2,8,0,col,5);ring(0,0,6,col,4);ring(0,0,4,snow,1.4);
  }else if(id===2){
    c.rotate(.24*Math.sin(t));for(let n=0;n<4;n++){c.rotate(pi/2);oval(0,-6,3.3,5.7,col,ink,1)}
    rect(-1.6,-8,3.2,16,snow);rect(-8,-1.6,16,3.2,snow)
  }else if(id===3){
    c.rotate(pi/4);ring(0,0,6,col,2.4);for(let n=0;n<4;n++){c.rotate(pi/2);line([0,-4,0,-12],snow,1.8)}oval(0,0,2,2,col)
  }else if(id===4){
    c.rotate(t);for(let n=0;n<3;n++){c.rotate(pi/3);oval(0,0,4,12,'#00000000',col,1.5)}oval(0,0,3,3,snow)
  }else{
    c.rotate(t*.36);crown(0,0,6,8,0,col,6);ring(0,0,5,col,2);oval(0,0,3,3,snow)
  }
  c.restore()
}
function mount(g,x,y,t){
  const seat=g.watch.seats[Number(x>240)],{rank:n,id}=seat;
  if(id<0)return;
  const col=dye(id),h=g.up.post>4?28:g.up.post>2?24:20;
  const charge=1-Math.min(1,g.pulseCD/Voyage.towerStats(g.up.post).cd);
  c.save();c.translate(x,y);
  glow(0,0,34,col+'70');
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    const wing=h+Math.sin(t*3+id)*1.8;
    if(n>=1)poly([9,9,16,1,21,-wing,13,-wing+7,12,-12,6,-5],ink,col,1.6);
    if(n>=2)shard(18,-wing-3,10,3,side*.3,col);
    if(n===3)line([19,-8,24,-22,24,0,12,12],col,1.7);
    c.restore()
  }
  // 塔身保留塔芯底色。六种外骨骼与充能动画由驻塔英雄决定。
  const beat=2*Math.sin(t*4.4+id);
  if(id===0){
    line([-19,-17,-11,9,0,15,11,9,19,-17],ink,7);
    line([-19,-17,-11,9,0,15,11,9,19,-17],col,2.5);
    for(const s of [-1,1])shard(s*17,beat-11,12,4,s*.38,col)
  }else if(id===1){
    c.save();c.rotate(-t*.7);
    for(let i=0;i<8;i++){c.rotate(pi/4);rect(-3,-19,6,8,'#593420');rect(-2,-19,4,3,col)}
    ring(0,0,13,'#cf8035',4);c.restore()
  }else if(id===2){
    for(let i=0;i<5;i++){
      const a=pi*i*.4+pi;
      oval(Math.sin(a)*15,Math.cos(a)*15,4.6,6.8,'#166145',col,1.6)
    }
    rect(-5,-25-beat,10,3,snow);rect(-1.5,-28.5-beat,3,10,snow)
  }else if(id===3){
    c.save();c.rotate(.32*Math.sin(t*2));
    for(let i=0;i<4;i++){c.rotate(pi*.5);line([-3,-21,0,-16,3,-21],col,2.7)}
    line([0,-13,0,-54],col+'9c',1.5);c.restore()
  }else if(id===4){
    c.save();c.rotate(t*1.2);
    for(let i=0;i<3;i++){
      c.rotate(tau/3);oval(0,0,23,7,'#0e152940',col,1.25);oval(22,0,2.6,2.6,snow)
    }
    c.restore()
  }else{
    const h=-28-beat;
    poly([-6,0,-3,h,3,h,6,0],'#744c2b',col,2);
    glow(0,h,25,col+'cf');crown(0,h,4,8,t,col,7);oval(0,h,4,4,snow)
  }
  oval(0,0,11,11,ink,col,1.4);mark(id,0,0,9.5,col,t*2);
  arc(0,0,15,-pi/2,-pi/2+charge*tau,snow,1.8);
  if(n===3){c.rotate(t);for(let j=0;j<3;j++){c.rotate(tau/3);shard(0,-24,7,3,0,col)}}
  c.restore()
}
function flight(e,p){Breakwater.shot(c,e,p)}
function effect(e,p){
  const {x,y,color:col,id}=e,f=Math.sqrt(p);
  if(e.type==='dart'){flight(e,p);return}
  c.globalAlpha=Math.min(1,2*(1-p));
  if(e.type==='circuit'){
    const {tx,ty}=e,dx=tx-x,dy=ty-y;
    const pts=[];
    for(let i=0;i<=20;i++){
      const u=i/20,wiggle=Math.sin(u*pi);
      pts.push(x+dx*u+8*wiggle*Math.sin(i*1.15+p*6),y+dy*u)
    }
    line(pts,col+'66',8);line(pts,snow,1.85);
    const h=Math.min(1,p*2.4);
    mark(id,x+dx*h,y+dy*h,8,col,p*5);
    glow(tx,ty,24,col);return
  }
  if(e.type==='banner'){
    const y0=y-50*f;
    glow(x,y0,45,col+'bb');
    c.translate(x,y0);c.rotate(.1*Math.sin(p*tau));
    mark(id,0,0,18,col,p*2);
    return
  }
  const r=(e.r||42)*(.3+.7*f);
  if(e.type==='insignia'){
    const school=['siren','drone','frost','meteor','arc','rift'][id];
    Matter.field(c,school,x,y,r,e.age||p,4)
  }else Matter.wind(c,x,y,r,p,col,41,64)
}
function sovereign(g,z,t){
  const id=g.chapter,col=g.kingPhase===3?'#ff5a46':Voyage.X.charts[id].color;
  c.save();c.translate(z.x,z.y-67);glow(0,0,132,col+'91');
  const angle=t*(g.kingPhase*.45+.2);
  sigil(0,0,74,col,angle,6+id%5);
  for(let j=0;j<2;j++){
    c.save();c.scale(j?1:-1,1);
    const v=8*Math.sin(2*t+id);
    poly([12,32,70,4,98,-60+v,62,-36,77,-86+v,26,-47],ink,col,2);
    for(let k=0;k<3;k++)shard(52+k*12,2-k*15,22+id*1.5,7,.55,col);
    c.restore()
  }
  for(let k=0;k<g.kingPhase+1;k++){
    const a=k*tau/(g.kingPhase+1)-angle;
    mark(id%6,95*Math.cos(a),76*Math.sin(a),11,col,angle)
  }
  c.restore()
}
// 场景两侧的地标和天气按海域切换，中央留出目标区。
function region(g,t){
  const id=g.chapter,hue=Voyage.X.charts[id].color;
  c.save();
  if(id){
    const gradient=c.createLinearGradient(0,0,480,0);
    for(const [u,a] of [[0,'70'],[.17,'14'],[.42,'00'],[.58,'00'],[.83,'14'],[1,'70']])gradient.addColorStop(u,hue+a);
    rect(0,50,480,622,gradient)
  }
  if(id===6||id===9){
    for(let j=0;j<2;j++){
      const h=id===6?(j?'#65ffd5':'#b173ff'):(j?'#f5314a':'#ff7732');
      for(let i=0;i<80;i++){
        const x=i*6,y=81+27*Math.sin(x/88+t*.52+j);
        const l=100+Math.cos(x/33+t+j)*53;
        const grad=c.createLinearGradient(x,y,x,y+l);
        grad.addColorStop(0,h+'00');grad.addColorStop(.27,h+'66');grad.addColorStop(1,h+'00');
        poly([x,y,x+6,y,x-23,y+l,x-30,y+l],grad,null)
      }
    }
  }
  if(id===8){
    const a=t*.78;glow(240,111,140,hue+'47');
    c.save();c.translate(240,111);c.scale(1,.58);
    for(let k=1;k<6;k++)ring(0,0,k*50,hue+'45',1);
    for(let k=0;k<16;k++)arc(0,0,140,a-.024*k,a+.013,hue+'0c',275);
    line([0,0,Math.cos(a)*260,Math.sin(a)*260],hue+'98',2);c.restore()
  }
  for(let s=0;s<2;s++){
    c.save();c.translate(s*480,0);c.scale(s?-1:1,1);
    if(id===0||id===1){
      for(let i=0;i<6;i++){
        const points=[];
        for(let j=0;j<=36;j++)points.push(5+i*4+Math.sin(j*.65+t*2+i*.55)*7,88+j*16);
        line(points,hue+(id?'59':'28'),id?2.6:1.1)
      }
    }
    if(id===5||id===2){
      rect(4,78,25,574,'#08111cc7');
      for(let y=88;y<653;y+=26)rect(1,y,31,5,'#715c55');
      for(const x of [7,26]){rect(x,80,3,578,'#c7b678ac');rect(x,80,1,578,'#fff9e6bb')}
    }
    for(let i=0;i<4;i++){
      const y=136+143*i+28*s;
      if(id===2||id===5||id===8){
        rect(3,y-26,22,45,ink);rect(5,y-23,18,39,'#203543');
        if(id===2){c.save();c.translate(14,y);c.rotate(t*(s?-.3:.3));for(let j=0;j<8;j++){c.rotate(pi/4);rect(-3,-23,6,10,'#976147')}ring(0,0,14,'#d49b51',6);c.restore()}
        else for(let k=0;k<3;k++)oval(14,y-14+k*12,4,4,k===i%3?hue:'#03141c')
      }else if(id===7||id===6){
        for(let j=0;j<3;j++){const col=id===6?hue:['#e4314e','#ff7356','#ecad52'][j];shard(j*10,y+16*(j%2),52-j*7,12,.19*j,col)}
      }else if(id===4){
        line([2,y-64,8,y-22,27,y+13,16,y+53,0,y+82],'#133c34',10);
        for(let j=0;j<7;j++)oval(20+12*Math.sin(j),y-24+j*8,6,11,j%2?'#16705d':'#489767',ink,1)
      }else if(id===0||id===1||id===3||id===9){
        rect(3,y-20,16,34,ink);rect(6,y-16,10,19,hue+'94');rect(7,y-15,8,4,snow);
        if(id===0||id===1){
          const v=y+28*Math.sin(t*.8+i);
          poly([13,y,155,v-21,155,v+23],hue+'12',null)
        }
      }
      glow(15,y,22+5*Math.sin(i+t*3),hue+'78')
    }
    c.restore()
  }
  if([3,4,6,7,9].includes(id)){
    const ice=id===6,dir=ice?1:-1;
    for(let i=0;i<(ice?105:56);i++){
      const x=(i*137+Math.sin(t+i)*17+480+t*(ice?17:7))%480;
      const y=80+((i*81+t*(23+i%8*6))%596);
      const color=ice?'#eeffffbf':id===4?'#bcff92aa':i%2?'#ffcb62df':'#ff5e36cc';
      const py=dir<0?750-y:y;
      if(i%8===0)glow(x,py,8,color);
      line([x,py,x+1,py+(ice?1:4)],color,1+i%3*.55)
    }
  }
  if(g.tier===1){
    for(let j=0;j<24;j++){
      const y=100+(j*131+t*72)%528,x=21+Math.sin(t*2+j*2.4)*14;
      for(const k of [x,480-x])line([k,y,k+3,y-14],'#ffbf6296',2.5)
    }
  }
  if(g.tier===2||g.event==='depth'){
    const col=g.event==='depth'?'#bc60ff':'#ff4064';
    if(g.tier===2)for(let j=0;j<2;j++)glow(j*480,250+Math.sin(t+j*pi)*130,183,'#b4206c72');
    for(let i=0;i<7;i++)for(const x of [39,441]){
      const y=117+((i*77+t*33)%530);line([x-4,y,x,y+5,x+4,y],col+'99',2.2)
    }
  }
  c.restore()
}
return {region,mark,dye,mount,flight,effect,sovereign}
}
