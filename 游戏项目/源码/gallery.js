// 英雄室使用原有六张立绘。身份、队形和装备由营地存档实时提供。
function gallery({d,who,icon,people,locker,partner,tab}){
  const V=Voyage,W=V.W,L=V.lootKit,p=V.crew[who],cmd=V.commands[who],a=W.profiles[who];
  const rank=W.rank(d,who),seat=d.team.indexOf(who),hired=d.staff.includes(who),locked=who>V.progress(d);
  const tag=i=>i>V.progress(d)?'待救援':d.team[0]===i?'队长':d.team[1]===i?'副手':d.staff.includes(i)?'待命':'可招募';
  const slots=d.vault.worn.map((id,i)=>{
    const o=L.locate(d.vault,id),q=o?V.grades[o.q].color:'#6e94a5',j=d.vault.socket[i];
    return `<button data-armour="${i}" style="--rim:${q}">${o?locker.gearArt(o):locker.art(i,q)}<span>${o?L.title(o):L.slots[i]}<small>${o?(j<0?V.grades[o.q].name+' · 空槽':L.gemName(j)):'待穿戴'}</small></span></button>`
  }).join('');
  const rankLine=locked?'守住'+V.route[who-1].name+'后救援':!hired?'已抵港 · 可免费招募':rank===3?'三阶已满 · 随队胜利 '+d.watch.service[who]+' 次':
    '下一阶 · 守住第 '+W.stars[rank+1]+' 关或随队获胜 '+d.watch.service[who]+' / '+W.wins[rank+1]+' 次';
  const atk=V.X.growth(d),towers=d.up.post?V.towers[d.tower].name+' Lv.'+d.up.post:'待建造';
  const view=academyView({d,who,partner,tab,icon,people});
  const grid=V.crew.map((c,i)=>`<button data-crew="${i}" aria-pressed="${i===who}" aria-label="${c.name} · ${tag(i)}" class="${i>V.progress(d)?'wait':''}">${people(i)}
    ${i>V.progress(d)?icon('lock'):d.team.includes(i)?icon(i===d.team[0]?'crown':'shield'):!d.staff.includes(i)?'<em></em>':''}${V.P.sheet(d,i).ready?'<em title="可升星"></em>':''}<b>${c.name}</b></button>`).join('');
  return `<div class="crewRoom" style="--a:${p.color}">
    <div class="showcasePane">
      <div class="crewTitle"><h2>英雄</h2><span>已招募 ${d.staff.length} / 6</span><button id="crewBook">${icon('book')}图鉴</button></div>
      <div class="portraitBanner starSkin${d.pact.stars[who]>=5?2:d.pact.stars[who]>=2?1:0}">
        ${people(who)}
        ${d.pact.stars[who]>=2?'<svg class="starLaurel" viewBox="0 0 180 160" aria-hidden="true">'+[-1,1].map(sign=>'<g transform="translate(90 90) scale('+sign+' 1)"><path d="M33 63 Q73 36 70 -32 Q95 17 65 48 L84 34 Q73 62 33 63" fill="currentColor" opacity=".36"/><path d="M30 58Q75 34 76-27 M55 47L73 39L87 21 M68 30L86 9 M72 15L81-2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M75 13L80 24L90 27L80 30L75 41L71 30L60 27L71 23Z" fill="currentColor"/></g>').join('')+'</svg>':''}
        <i class="dial"></i><i class="locator"></i>
        <div class="identity">
          <strong>${icon(a.icon)} ${p.job}　/　${tag(who)}</strong>
          <h2>${p.name}</h2>
          ${view.stars}
          <span>${a.shot} · ${a.tower}</span>
          <button id="sortie">${icon('play')}上阵试演</button>
        </div>
        <i class="serial">${d.pact.stars[who]>=5?'✦ 星冠':d.pact.stars[who]>=2?'✧ 星翼':'WH　/　0'+(who+1)}</i>
      </div>
      <div class="faces">${grid}</div>
      <div class="pairing">${['队长 · 左塔','副手 · 右塔'].map((s,j)=>{
        const i=d.team[j];
        return `<button data-pair="${i??-1}" ${i==null?'disabled':''}>${i==null?'<i>＋</i>':people(i)}<span>${s}<b>${i==null?'空位':V.crew[i].name+' · '+W.profiles[i].tower}</b></span></button>`
      }).join('')}</div>
    </div>
    <div class="detailPane">
      ${view.tabs}
      ${tab?view.content:`<div class="unitSkills">
        <div><i>${icon('team')}</i><p><b>${p.title}<small>出战被动</small></b>${p.desc}</p></div>
        <div><i>${icon(cmd.icon)}</i><p><b>${cmd.name}<small>队长技 · ${cmd.cd-(seat>=0?V.P.build(d).stats.flare:0)} 秒</small></b>${rank>=2?W.advanced[who]:cmd.desc}<small class="starNote">${d.pact.stars[who]===5?'✦ 星冠生效':'五星星冠'} · ${Harbor.R.promotion[who]}</small></p></div>
      </div>
      <div class="dutyPath">
        <header><h3>觉醒 · ${W.names[rank]}</h3><small>${rankLine}</small></header>
        ${[a.tower+' · '+a.pulse,a.order,'主攻每 6 击，'+a.finisher].map((u,i)=>`<div class="${rank>i?'met':''}"><b>${icon(rank>i?'star':'lock')}${W.names[i+1]}</b><span>${u}</span></div>`).join('')}
      </div>
      <div class="personalGear"><header><h3>小队装备</h3><button id="heroBag">装备宝石 ${icon('chev')}</button></header>
        <div class="armourRow">${slots}</div>
        <div class="armourInfo"><button id="heroCore">${icon('chip')}${V.mods[d.mod].name}</button><button id="heroTowers">${icon('beacon')}${towers}</button><span>基础攻击 ${atk.attack}</span></div>
      </div>`}
      <div class="crewCalls">
        <button id="hire" class="${seat>=0?'outline':'primary'}" ${locked?'disabled':''}>${locked?'等待救援':!hired?'招募'+p.name:seat>=0?'撤下'+p.name:d.team.length===2?'替换队员':'加入小队'}</button>
        ${seat===0?`<button id="orderPolicy" class="outline" title="切换所有队长的释放方式" aria-pressed="${d.autoCaptain!==false}">${icon('crown')}队长${d.autoCaptain!==false?'自动':'手动'}</button>`:seat===1?`<button id="lead" class="primary">${icon('crown')}设为队长</button>`:''}
        <button id="goMap" aria-label="返回世界地图" class="outline">${icon('map')}地图</button>
      </div>
    </div>
  </div>`
}
// 试演使用独立的战斗实例，等级、队长和试穿装备均限定在实例里。
function crewRange(root,icon,people,d,who,chapter,sound=()=>{}){
  const V=Voyage,W=V.W,L=V.lootKit,$=k=>root.querySelector(k);
  let rank=3,core=d.tower,gold=-1,freeze=false,seconds=0,worlds=[];
  function sample(canvas,step){
    const guest=V.fresh(),partner=d.team.find(id=>id!==who)??(who+1)%6;
    guest.staff=V.crew.map(c=>c.i);guest.team=[who,partner];guest.stars.fill(3);
    guest.up.post=[1,3,5,6][step];guest.tower=step?core:0;guest.spec.main=guest.spec.post=[0,5,10,20][step];
    if(step&&gold>=0)L.wear(guest.vault,L.gear(guest.vault,4,gold,()=>.55,1).id);
    const g=new Harbor.Game(706,true,chapter*5,guest,{preview:true}),art=HarborArt.init(canvas);
    for(const s of g.watch.seats)s.rank=step;
    g.enhanced=step>=2;g.pact.seats[0].stars=[0,1,2,5][step];
    g.events=[];g.foes=[];g.index=1;g.nextGroup=60;g.spawnGroup('twrrtw',true);
    g.foes.forEach((z,j)=>{
      z.speed*=.17;z.base=z.x=[115,228,340,170,301,238][j];z.y=[300,210,310,440,434,348][j];
      z.hp=z.max=50000+j*100;z.since=1
    });
    g.skills.boost=step?step+1:0;g.pulseCD=1.13;g.left=.18;g.shots=4;
    art.draw(g,0);return {g,art}
  }
  function reset(){
    worlds=[sample($('#rawCrew'),0),sample($('#newCrew'),rank)];seconds=0
  }
  function paint(){
    const a=W.profiles[who],p=V.crew[who],friend=d.team.find(i=>i!==who)??(who+1)%6;
    root.style.setProperty('--a',p.color);root.style.setProperty('--ast',p.color);
    const msg=gold>=0?'✦ '+W.legends[gold][0]+' · '+W.legends[gold][1]:[null,a.tower+' · '+a.pulse,a.order,a.finisher][rank];
    root.innerHTML=`<div class="trialFaces">${V.crew.map(h=>`<button data-unit="${h.i}" aria-pressed="${h.i===who}">${people(h.i)}${h.name}</button>`).join('')}</div>
      <div class="splitView">${['rawCrew','newCrew'].map((k,i)=>`<div class="range land${V.route[chapter*5].scene}"><canvas id="${k}" width="540" height="961"></canvas><b>${i?W.names[rank]+' · 专精 '+[0,5,10,20][rank]:'初始 · 专精 0'}</b></div>`).join('')}</div>
      <div class="fieldTags"><b>${a.shot} · 左 ${p.name} / 右 ${V.crew[friend].name}</b><button id="stopCrew">${freeze?'继续':'暂停'}</button><button id="againCrew">重播</button></div>
      <div class="crewSteps">${[1,2,3].map(i=>`<button data-step="${i}" aria-pressed="${i===rank}">${W.names[i]} · 塔 Lv.${[0,3,5,6][i]}</button>`).join('')}</div>
      <div class="trialPicker">
      <select id="region" aria-label="战区">${V.X.charts.map((o,i)=>`<option value="${i}" ${chapter===i?'selected':''}>${o.name}</option>`).join('')}</select>
      <select id="coreTrial" aria-label="右侧塔芯">${V.towers.map((o,i)=>`<option value="${i}" ${core===i?'selected':''}>${o.name}塔芯</option>`).join('')}</select>
      <select id="word" aria-label="试穿传说词条"><option value="-1">传说词条</option>${W.legends.map(([o],i)=>`<option value="${i}" ${gold===i?'selected':''}>${L.titles[i]} · ${o}</option>`).join('')}</select></div>
      <p class="fieldDescription">${msg} ${rank===3?' · 五星星冠 · '+Harbor.R.promotion[who]:rank===2?' · 二星星翼':''}</p>`;
    root.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{who=+b.dataset.unit;freeze=false;paint()});
    root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
      rank=+b.dataset.step;if(V.towers[core].at>[0,3,5,6][rank])core=0;freeze=false;paint()
    });
    $('#region').onchange=e=>{chapter=+e.target.value;freeze=false;paint()};
    $('#coreTrial').onchange=e=>{core=+e.target.value;if(core===2)rank=Math.max(rank,2);freeze=false;paint()};
    $('#word').onchange=e=>{gold=+e.target.value;freeze=false;paint()};
    $('#stopCrew').onclick=e=>{freeze=!freeze;e.currentTarget.textContent=freeze?'继续':'暂停'};
    $('#againCrew').onclick=()=>{freeze=false;$('#stopCrew').textContent='暂停';reset()};
    reset()
  }
  paint();
  return dt=>{
    if(freeze)return;seconds+=dt;
    if(worlds[0].g.clock>4.2){reset();return}
    const n=Math.floor(seconds*60+1e-6);if(!n)return;seconds-=n/60;
    for(const {g,art} of worlds){
      for(let j=0;j<n;j++){
        if(!g.orders&&g.clock>=2.28)g.command();
        g.update(1/60)
      }
      for(const ev of g.events){art.event(ev,g);if(g===worlds[1].g)sound(ev,g)}g.events.length=0;
      art.draw(g,n/60)
    }
  }
}

// 世界首领和无尽尸潮均使用所选章末的战场。各章独立记录首领击退次数。
function eventCard(d,icon,c,event,extra=''){
  const V=Voyage,W=V.W,L=V.lootKit,m=W.realms[c],book=V.X.charts[c],boss=event==='king';
  const times=d.watch.kings[c],gift=W.crown(c,times),open=W.permitted(d,m.area,event),reward=L.titles[gift.school]+L.slots[gift.slot];
  return `<section class="brief frontier" style="--a:${book.color}">
    <div class="horizon land${V.route[m.area].scene}"><div class="orbital"></div>
      <div class="orbitText"><span>${icon(m.icon)} ${book.name}</span>
        <h2>${boss?m.name:'无尽尸潮'}</h2><b>${boss?'击退 '+times+' 次　·　'+m.trait:'全区最高 '+d.watch.peak+' 波'}</b>
      </div>
      <canvas id="worldThreat" width="300" height="316"></canvas>
    </div>
    <div class="bosspath">${(boss?['分身','先锋','世界首领']:['首领拦截','首领追击','跨入下一轮']).map((s,i)=>`<div><b>${[5,10,15][i]} 波</b>${s}</div>`).join('')}</div>
    <p class="trait">${boss?'第 15 波首领有三阶段。生命降至 2/3 时率领援军，剩 1/3 时冲击加快到每 6 秒一次。可用雾笛打断。':'每 15 波进入下一轮，保留技能，修复 20% 耐久。敌人生命 ×1.8，移速和冲击伤害递增。下一轮起每 5 波选卡，直至满级。'}</p>
    <div class="prizeBox">
      <strong>${icon('box')}${boss?(times===0?'首胜':'第 '+(times+1)+' 胜')+' · '+V.grades[gift.q].name+' '+reward:'每守满 5 波'}</strong>
      <p>${boss?(gift.q===4?'✦ '+W.legends[gift.school].join(' · '):'每逢第 3 次胜利必得传说装备'):'失守或暂停撤离时带回全部已获奖励。'}</p>
      <span>◆ ${L.gemName(m.school*5+Number(boss))} ×${boss?3:1}　·　星砂 +${boss?10+2*c:3}</span>
    </div>
    ${extra}
    <button class="primary" id="specialStart" ${open?'':'disabled'}>${icon(open?boss?'skull':'wave':'lock')}${!open?'先守住第 '+(m.area+1)+' 关':boss?'挑战世界首领 · 15 波':'迎战无尽尸潮'}</button>
    ${boss?`<button class="outline" id="trialGiant">${icon('play')}首领试演</button>`:''}
    <button id="mainSite" class="textact">${icon('map')}返回${V.route[m.area].name}</button>
  </section>`
}
function eventList(d,icon,c,event){
  const V=Voyage,boss=event==='king';
  return `<div class="regionLedger">${V.X.charts.map((m,i)=>{
    const a=V.W.realms[i],open=d.stars[a.area];
    return `<button style="--a:${m.color}" aria-pressed="${i===c}" data-region="${i}">${icon(a.icon)}<span>${m.name}<small>${open?boss?a.name:m.trait:'第 '+(a.area+1)+' 关后开放'}</small></span>${icon(open?boss&&d.watch.kings[i]?'check':'chev':'lock')}</button>`
  }).join('')}</div>`
}
