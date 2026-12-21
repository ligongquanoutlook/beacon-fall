// 深渊选区、独立遗珍槽与同层扫荡。每次刷新从档案重算可用状态。
function openTrench(ctx){
 const {d,c,f,tabs,icon,stars,select,open,go,wear,sweep,show,extra=''}=ctx;
 const V=Voyage,B=V.B,site=c*5+4,here=V.W.realms[c],r=B.item(d,c),slot=B.item(d);
 const w=B.skies(c,f),ok=B.allowed(d,site,f),cleared=B.stars(d,c,f),gate=d.ranks[site]===3;
 const deepOpen=V.deepSweepUnlocked(d,site,f),deepLeft=V.deepSweepLeft(d,c,f),tickets=d.tickets||0,canGoSweep=V.canDeepSweep(d,site,f);
 const sweepLabel=!deepOpen?'三星扫荡':deepLeft>0?'三星扫荡 '+deepLeft+'/'+V.SWEEP_FREE:tickets>0?'用券扫荡 ×'+tickets:'扫荡已用完';
 const sweepTip=!deepOpen?'本层满血三星通关后开放扫荡（每层 3 次免费，用完后消耗扫荡券）':deepLeft>0?'三星扫荡 · 本层免费剩余 '+deepLeft+'/'+V.SWEEP_FREE+' 次，用完后消耗扫荡券（按三星收益发放，不掉券）':tickets>0?'本层免费扫荡已用完，消耗 1 张扫荡券继续扫荡（持有 '+tickets+' 张）':'本层 3 次免费扫荡已用完且暂无扫荡券，手动通关可概率掉落扫荡券';
 const $=id=>document.getElementById(id),idx=n=>String(n).padStart(2,'0');
 const current=d.vault.keepsake===c,kills=d.watch.kings[c],chap=V.X.charts[c];
 const layers=[1,2,3].map(n=>`<button data-deep="${n}" aria-pressed="${f===n}">
   <b>${['','Ⅰ','Ⅱ','Ⅲ'][n]} · ${B.floors[n]}</b>
   <small>${B.stars(d,c,n)?stars(B.stars(d,c,n)):B.allowed(d,site,n)?'待征服':icon('lock')+' 待解锁'}</small></button>`).join('');
 const opts=V.X.charts.map((t,j)=>`<option value="${j}" ${c===j?'selected':''}>${idx(j+1)}　${t.name} · ${j*5+5} 关</option>`).join('');
 const gear=B.relics.map(a=>`<button data-curio="${a.i}" style="--t:${V.X.charts[a.i].color}" aria-label="${a.name}" title="${a.name}" aria-pressed="${c===a.i}" class="${B.rank(d,a.i)?'unsealed':''}">${icon(a.icon)}${a.i===d.vault.keepsake?'<i>◆</i>':''}</button>`).join('');
 const label=ok?'进入深渊':gate?'先通关上一层':!d.stars[site]?'前往第 '+(site+1)+' 关':d.ranks[site]<2?'挑战怒涛':'挑战极夜';
 $('page').innerHTML=`<section class="trench" style="--sea:${w.color}">${tabs}
  <div class="deepRoute"><button id="prevSea" aria-label="上一章">‹</button><select id="seaZone" aria-label="选择深渊战区">${opts}</select><button id="nextSea" aria-label="下一章">›</button></div>
  <div class="deepPoster" data-sky="${w.i}">
   <canvas id="deepKing" width="300" height="316"></canvas>
   <div><small>深渊远征　${(d.abyss||[]).filter(Boolean).length} / 30</small><h2>${here.name}</h2>
   <b>${icon(w.icon)}${w.name}　·　15 波</b>
   <p>${w.plus}<br>${w.minus}</p></div>
  </div>
  <div class="deepSteps">${layers}</div>
  <div class="deepNote"><span>极夜生命 ×${B.scale[f].toFixed(2)}</span><span>第 5、10、15 波首领</span></div>
  <p class="deepPrize">${gate?(ok?'至少'+(f===1?'稀有':'史诗')+'装备 · 星砂 +'+4*f+(cleared?'':' · 首胜再领 12'):'守住上一层后开放本层'):'守住第 '+(site+1)+' 关极夜，解锁本区深渊'}</p>
  ${extra}
  <div class="deepActs"><button id="deepStart" class="primary">${label} ${icon('chev')}</button>
    <button id="deepSweep" title="${sweepTip}" ${canGoSweep?'':'disabled style="opacity:.52;filter:saturate(.35)"'}>${sweepLabel}</button></div></section>
  <section class="deepShelf" style="--sea:${chap.color}">
    <div class="deepRow"><h3>首领遗珍</h3><small>${slot?'佩戴中 · '+slot.name:'独立槽 · 未佩戴'}</small></div>
    <div class="seaCollection">${gear}</div>
    <div class="seaItem"><div class="curioMark">${icon(r.icon)}</div>
      <div><strong>${r.name} <small>${r.rank?r.rank+' 阶':'未获得'}</small></strong><p>${r.text}</p></div>
      <button id="wearCurio" ${!r.rank?'disabled':''}>${current?'卸下':r.rank?slot?'替换':'佩戴':icon('lock')}</button>
    </div>
    <p class="seaRules">${r.rank===3?'遗珍已满阶':r.rank?'下阶 · 世界首领累计 '+[1,3,6][r.rank]+' 胜或通关深渊 '+(r.rank+1)+' 层':'击退本区世界首领或通关本区深渊第一层可得'}<br>${here.name} · 世界首领 ${kills} 胜</p>
    <div class="seaFooter"><button id="deepBoss">${icon('crown')}世界首领</button><button id="deepBag">${icon('box')}装备升品</button></div>
    <button class="mythLink" id="mythTrial"><b>${icon('burst')}二次异变</b><span>佩戴任意遗珍 + 同系两件史诗以上</span>${icon('play')}</button>
  </section>`;
 HarborArt.sovereign($('deepKing'),site);
 const jump=k=>select(k,[1,2,3].find(n=>!B.stars(d,k,n))||3);
 $('prevSea').onclick=()=>jump((c+9)%10);$('nextSea').onclick=()=>jump((c+1)%10);
 $('seaZone').onchange=e=>jump(+e.target.value);
 $('page').querySelectorAll('[data-curio]').forEach(el=>el.onclick=()=>jump(+el.dataset.curio));
 $('page').querySelectorAll('[data-deep]').forEach(el=>el.onclick=()=>select(c,+el.dataset.deep));
 $('wearCurio').onclick=()=>wear(c);
 $('deepBoss').onclick=()=>open(9,site);$('deepBag').onclick=()=>open(8,site);
 $('mythTrial').onclick=()=>show(here.school,5);
 $('deepStart').onclick=()=>ok?go(site,f):gate?select(c,[1,2].find(n=>!B.stars(d,c,n))||1):ctx.unlock(site);
 $('deepSweep').onclick=e=>sweep(e.currentTarget)
}
// 风雪只改变景深和颜色。命中由战斗层的射程与碰撞判断。
function seaWeather(c,g,t){
 const w=g.weather;
 if(w){
   c.save();
   const shade=c.createLinearGradient(0,66,0,708);
   shade.addColorStop(0,w.color+'34');shade.addColorStop(.66,w.color+'08');shade.addColorStop(1,'#00101b15');
   c.fillStyle=shade;c.fillRect(0,0,480,760);
   if(w.i===3){
     const halo=c.createRadialGradient(364,158,25,364,158,108);
     halo.addColorStop(0,'#fb4533a9');halo.addColorStop(1,'#f72c1700');
     c.fillStyle=halo;c.fillRect(250,44,230,223);
     c.beginPath();c.arc(364,158,38,0,6.29);c.fillStyle='#7e1824c4';c.fill();c.strokeStyle='#ff9884';c.lineWidth=2;c.stroke();
     c.beginPath();c.arc(359,153,34,.1,1.72);c.strokeStyle='#f24a38';c.lineWidth=4;c.stroke()
   }
   if(!w.i&&t%5.6<.18){c.fillStyle='#a1e6ff18';c.fillRect(0,0,480,700)}
   for(let i=0;i<72;i++){
     const size=.45+((i*11)%12)/13;
     const x=(i*167+t*[85,19,282,15][w.i]*size+Math.sin(i+t)*14+540)%540-30;
     const y=(740+i*71+((t*size*[520,72,34,-66][w.i])%740))%740;
     c.fillStyle=c.strokeStyle=w.color+(i%2?'94':'52');
     if(w.i%2){
       c.beginPath();c.arc(x,y,size*1.65,0,6.29);c.fill()
     }else{
       c.beginPath();c.moveTo(x,y);c.lineTo(x+(w.i?58:4)*size,y+(w.i?7:23)*size);
       c.lineWidth=size*.94;c.stroke()
     }
   }
   c.restore()
 }
}
function tideWard(c,g){
 if(!g.ward)return;
 const t=g.clock,amount=Math.min(1,g.ward*3);
 c.save();c.globalAlpha*=amount;
 const grad=c.createLinearGradient(0,585,0,670);
 grad.addColorStop(0,'#7af8ff00');grad.addColorStop(.96,'#48cfed91');grad.addColorStop(1,'#bcfffa');
 c.fillStyle=grad;c.fillRect(26,580,428,90);
 for(let j=0;j<3;j++)for(let n=0;n<11;n++){
   const a=41+n*38+(j%2)*19,b=648-j*33;
   c.strokeStyle='rgba(146,255,255,'+(.3+.18*Math.cos(t*5+n)-.055*j)+')';
   c.lineWidth=1.8;c.beginPath();
   for(let i=0;i<=6;i++)c.lineTo(a+22*Math.sin(i*Math.PI/3),b+22*Math.cos(i*Math.PI/3));
   c.stroke()
 }
 c.restore()
}
