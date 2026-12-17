// 航标箱与旗舰箱共用一张图集。战场保持封箱，结算才显示开箱与实际奖励。
const Salvage=(()=>{
  'use strict';
  const sheet=document.getElementById('salvage');
  // 图集的四帧共用锁扣和底座基线。CSS 百分比按剩余可平移宽高换算。
  const w=592,h=560,left=26,right=636,top=12,bottom=650,size=1254;
  const root=document.documentElement.style,percent=v=>v*100+'%';
  // 离线包的图片数据超过 CSS 自定义属性长度上限，背景图直接共用 img 的 URL。
  const skin=document.head.appendChild(document.createElement('style'));
  skin.sheet.insertRule('.caseLid{background-image:url("'+sheet.src+'")}');
  root.setProperty('--case-size',percent(size/w)+' '+percent(size/h));
  root.setProperty('--case-shut',percent(left/(size-w)));
  root.setProperty('--case-open',percent(right/(size-w)));
  root.setProperty('--case-blue',percent(top/(size-h)));
  root.setProperty('--case-gold',percent(bottom/(size-h)));
  function prize(gold,badge='',delay=0){
    return '<i class="coffer'+(gold?' flagship':'')+'" aria-hidden="true" style="--wait:'+delay+'ms"><i class="caseLid"></i><i class="caseGleam"></i>'+badge+'</i>'
  }
  function draw(c,e,p){
    if(!sheet.naturalWidth)return;
    const gold=e.gold,col=gold?'#ffba3e':'#58edff',light=gold?'#fff6bc':'#eaffff';
    const rise=Math.min(1,p*4.2),drift=Math.max(0,p-.72)/.28;
    const x=Math.max(46,Math.min(434,e.x)),y=Math.max(108,Math.min(620,e.y));
    const width=(gold?88:76)*(.64+.36*rise+.22*Math.sin(Math.PI*rise)),height=width*h/w;
    c.save();
    c.translate(x,y-18*rise-17*Math.sin(Math.PI*rise)-28*drift+2*Math.sin(p*13));
    c.globalAlpha=1-drift*drift;
    NightSky.halo(c,0,0,width*1.07,col,.72);
    c.fillStyle='#03132098';c.beginPath();c.ellipse(0,height*.46,width*.43,5,0,0,2*Math.PI);c.fill();
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(sheet,left,gold?bottom:top,w,h,-width/2,-height/2,width,height);
    c.globalCompositeOperation='lighter';
    NightSky.halo(c,-.065*width,.125*height,width*.22,col,.58+.3*Math.sin(18*p));
    // 闪点从箱体两侧错时浮起，中央锁扣始终完整可见。
    for(let i=0;i<9;i++){
      const f=(p*1.56+i*.381)%1,r=(2+i%4)*Math.sin(Math.PI*f);
      const u=(i%2?1:-1)*width*(.25+.084*(i%5)),v=height*(.36-f)+4*Math.sin(4*f+i);
      c.fillStyle=i%3?light:col;
      c.beginPath();c.moveTo(u-r,v);c.lineTo(u-r*.19,v-r*.24);c.lineTo(u,v-1.55*r);
      c.lineTo(u+r*.19,v-r*.24);c.lineTo(u+r,v);c.lineTo(u+.18*r,v+.2*r);
      c.lineTo(u,v+1.55*r);c.lineTo(u-r*.18,v+r*.2);c.closePath();c.fill()
    }
    c.restore()
  }
  return {draw,prize}
})();
