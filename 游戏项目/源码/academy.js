// 英雄室训练和双人档案。试演搭档和当前选择保留在视图里，只有按钮操作才写档。
function academyView({d,who,partner,tab,icon,people}){
  const V=Voyage,P=V.P,p=V.crew[who],s=P.sheet(d,who),hired=d.staff.includes(who);
  const button=(k,title)=>`<button data-study="${k}" aria-pressed="${k===tab}">${title}</button>`;
  const tabs=`<div class="studyTabs">${button(0,'档案装备')}${button(1,'升星专属'+(s.ready?' ✦':''))}${button(2,'双人羁绊')}</div>`;
  const stars=`<div class="crewStars">${[1,2,3,4,5].map(i=>`<i class="${s.stars>=i?'on':''}">${icon('star')}</i>`).join('')}<em>Lv.${s.lv}</em></div>`;
  if(!tab)return {tabs,stars};
  if(tab===1){
    const need=s.lv===P.cap?0:Math.min(d.pact.books,Math.ceil(s.rest/50));
    const nextTier=s.stars<3?'三星升至Ⅱ阶':s.stars<5?'五星升至Ⅲ阶':'已满阶';
    const blocked=hired?'':who>V.progress(d)?'守住第 '+who+' 关营救'+p.name:'招募后可培养';
    const items=P.slots[who].map((o,i)=>{
      const lock=i===1&&s.stars<2,on=i===s.wearing-1;
      const cls=['Ⅰ','Ⅱ','Ⅲ'][s.tier-1];
      return `<button class="personalItem" data-teach="${i?'b':'a'}" aria-pressed="${on}" ${!hired||lock?'disabled':''}>
        <i class="stamp">${icon(o.icon)}</i>
        <span><b>${o.name} <small>${cls}阶</small></b><em>${o.desc} ${o.value*s.tier}${o.unit}</em></span>
        <strong>${lock?'二星解锁':on?'卸下':hired?'佩戴':'待招募'}</strong>
      </button>`
    }).join('');
    const bs=V.bookSmeltInfo(d),curDust=d.dust||0,allBookDust=bs.have*bs.dustPerBook;
    const bookSmelt=bs.unlocked
      ?`<section class="smeltCard ready"><div class="smeltHead"><b>${icon('dust')}日志军需熔炼</b><span>1 日志 → ${bs.dustPerBook} 星砂</span></div>
        <p>全部 ${bs.total} 名英雄已满 30 级 · 当前持有 ${bs.have} 本训练日志（全部熔炼可得 <strong>${allBookDust} 星砂</strong>）</p>
        <div class="smeltBtns"><button type="button" data-smelt-book="1" ${bs.have<1||curDust+bs.dustPerBook>9999999?'disabled':''}>熔炼 ×1 <small>+${bs.dustPerBook} 星砂</small></button>
        <button type="button" data-smelt-book="5" ${bs.have<5||curDust+bs.dustPerBook*5>9999999?'disabled':''}>熔炼 ×5 <small>+${bs.dustPerBook*5} 星砂</small></button>
        <button type="button" class="primary" data-smelt-book="${Math.max(1,bs.have)}" ${bs.have<1||curDust+allBookDust>9999999?'disabled':''}>全部熔炼 <small>+${allBookDust} 星砂</small></button></div></section>`
      :`<section class="smeltCard locked"><div class="smeltHead"><b>${icon('dust')}日志军需熔炼</b><span>满级英雄 ${bs.maxed} / ${bs.total}</span></div>
        <p>全部 6 名英雄均升至 30 级后解锁，可将溢出训练日志按 <strong>1 本 → ${bs.dustPerBook} 星砂</strong> 熔炼回收。</p></section>`;
    return {tabs,stars,content:`<div class="studyCard" id="levelCard">
      <div class="studyLine"><b>${p.name}　Lv.${s.lv} <small>/ 30</small></b><span>${icon('book')} 训练日志 × ${d.pact.books}</span></div>
      <div class="rankMeter"><i style="width:${s.progress*100}%"></i></div>
      <div class="earned"><span>${s.rest?'再获 '+s.rest+' 经验升级':'等级已满'}</span><strong>${s.bonus?'出战加成 +'+s.bonus+'%':'升级后增加伤害'}</strong></div>
      <div class="studyRow">
        <button data-teach="read" ${hired&&need?'':'disabled'}>${icon('book')} 研读一本 · +${Math.min(50,P.limit-s.xp)}</button>
        <button data-teach="star" ${hired&&s.ready?'':'disabled'}>${icon('star')} ${s.ready?'升至 '+(s.stars+1)+' 星':s.next?'Lv.'+s.next+' 升星':'已满星'}</button>
      </div>
      <p>${blocked||'队长提高主攻和队长技伤害，副手提高双塔伤害。每级 +0.5%，每星 +2%。'}</p>
    </div>
    <div class="studyLine"><h3>英雄专属</h3><span>${nextTier} · 可选一件</span></div>
    <div class="ownItems">${items}</div>
    ${bookSmelt}
    <p class="studyNote">胜利获经验和一本训练日志。专属随英雄出战，三件小队装备全队共用。</p>`}
  }
  const mate=V.crew[partner],pair=P.join(who,partner),b=P.sheet(d,partner),total=s.stars+b.stars;
  const tier=P.rank(total);
  const active=d.team[0]===who&&d.team[1]===partner,can=hired&&d.staff.includes(partner);
  return {tabs,stars,content:`<div class="pactList">${V.crew.filter(u=>u.i!==who).map(u=>`<button data-mate="${u.i}" aria-pressed="${u.i===partner}">${people(u.i)}${u.name}${!d.staff.includes(u.i)?icon('lock'):''}</button>`).join('')}</div>
    <div class="compactPact" style="--b:${mate.color}">
      <div class="dossier"><b>${p.name}</b>${icon('link')}<b>${mate.name}</b><small>合计 ${total} 星</small></div>
      <h3>${pair.name}</h3><p>${pair.desc}。</p>
      <div class="duoRanks">${P.tiers.map((n,i)=>`<span class="${total>=n?'earnedStar':''}">${icon('star')}${n} 星 +${(i+1)*15}%</span>`).join('')}</div>
      <div class="bondStats"><span>基础伤害 ${pair.base}</span><span>范围 ${pair.r}</span><span>羁绊加成 +${tier*15}%</span></div>
    </div>
    <div class="studyRow"><button id="peekDuo">${icon('play')}试演羁绊</button><button id="makeDuo" ${!can||active?'disabled':''}>${active?'当前阵容':can?'编队 · '+p.name+'领队':'招募两人后编队'}</button></div>
    <p class="studyNote">两人出战自动联手。开战 3 秒后首次触发，此后每 14 秒一次。合计星数越高，联手伤害越高，取最高一档。联手伤害随双方英雄等级与局内等级成长。</p>`}
}
function duetShow(root,icon,people,d,who,partner,c,giant=false,sound=()=>{}){
  const V=Voyage,P=V.P,$=k=>root.querySelector(k);
  let pause=false,g,art,secs=0,mode='max',phase=0;
  function reset(){
    const guest=V.fresh();
    guest.stars.fill(3);guest.staff=V.crew.map(h=>h.i);guest.team=[who,partner];
    if(mode==='own')guest.pact=structuredClone(d.pact);
    else if(mode==='max'){
      for(const id of guest.team){guest.pact.xp[id]=P.limit;guest.pact.stars[id]=5;guest.pact.trinkets[id]=1}
    }
    guest.up.post=4;
    if(mode==='own')guest.watch=structuredClone(d.watch);
    g=new Harbor.Game(771,true,c*5+4,guest,{event:giant?'king':'',preview:true});
    art=HarborArt.init($('#duoField'));secs=phase=0;
    for(const slot of g.watch.seats)slot.rank=mode==='own'?V.W.rank(d,slot.id):mode==='base'?0:3;
    g.enhanced=g.watch.seats[0].rank>=2;
    g.foes=[];g.events=[];g.index=1;g.nextGroup=80;g.left=.14;g.pulseCD=99;
    g.pact.cd=1.06;g.skills.boost=1;g.shots=1;
    g.wave=15;g.night=true;
    g.spawnGroup(giant?'wbw':'rwtrwwtr',true);
    if(!giant)g.spawnGroup('wwrt',true);
    const positions=[[92,252],[220,260],[363,251],[168,359],[245,374],[305,312],[302,420],[367,372],[146,286],[180,436],[258,468],[96,414]];
    for(const [j,z] of g.foes.entries()){
      [z.x,z.y]=giant?[[80,313],[240,428],[395,315]][j]:positions[j];
      z.base=z.x;z.since=1;
      // 试演首领在三个阶段均须强于各战区援军，便于观察追击类联手。
      z.hp=z.max=z.monarch?Math.max(z.max,400000):!giant&&j===10?70000:40000;
      z.speed*=.08
    }
    g.bossCD=giant?3.8:8;
    art.draw(g,0);
    $('#duoStage').textContent=giant?'首领 · Ⅰ':'协战就绪'
  }
  function paint(){
    const pair=P.join(who,partner),a=V.crew[who],b=V.crew[partner];
    root.style.setProperty('--a',a.color);root.style.setProperty('--b',b.color);
    root.innerHTML=`<div class="duoScreen land${V.route[c*5+4].scene}"><canvas id="duoField" width="720" height="1281"></canvas>
      <div class="duoOverlay">${people(who)}<b>${pair.name}<small id="duoStage"></small></b>${people(partner)}</div>
      <div class="squadNames">${a.name}　×　${b.name}</div>
    </div>
    <div class="duoControls">
      <div class="duoSwitch">
      ${[0,1].map(i=>`<select aria-label="${i?'副手':'队长'}" id="actor${i}">${V.crew.map(h=>`<option value="${h.i}" ${h.i===(i?partner:who)?'selected':''}>${i?'副':'主'} · ${h.name}</option>`).join('')}</select>`).join('')}
      <select aria-label="战区" id="duoRegion">${V.X.charts.map((h,i)=>`<option value="${i}" ${i===c?'selected':''}>${h.name}</option>`).join('')}</select>
      </div>
      <div class="duoSwitch">${['base','own','max'].map((k,i)=>`<button data-scale="${k}" aria-pressed="${mode===k}">${['初始','我的星级','双五星'][i]}</button>`).join('')}</div>
      <div class="duoSwitch"><button id="monster" aria-pressed="${giant}">${giant?'切回尸群':'世界首领'}</button><button id="holdDuo">暂停</button><button id="resetDuo">重播</button></div>
      <p class="studyNote">${pair.desc}。${giant?'首领演示 · '+V.W.realms[c].name:'试演不消耗资源，阵容保持不变。'}</p>
    </div>`;
    for(const j of [0,1])$('#actor'+j).onchange=e=>{
      const id=+e.target.value;
      if(j===0){if(partner===id)partner=who;who=id}else{if(who===id)who=partner;partner=id}
      paint()
    };
    $('#duoRegion').onchange=e=>{c=+e.target.value;paint()};
    root.querySelectorAll('[data-scale]').forEach(b=>b.onclick=()=>{mode=b.dataset.scale;paint()});
    $('#monster').onclick=()=>{giant=!giant;paint()};
    $('#holdDuo').onclick=e=>{pause=!pause;e.currentTarget.textContent=pause?'继续':'暂停'};
    $('#resetDuo').onclick=()=>{pause=false;$('#holdDuo').textContent='暂停';reset()};
    pause=false;reset()
  }
  paint();
  return dt=>{
    if(pause)return;
    if(g.clock>3.63){reset();return}
    secs+=dt;
    const n=Math.floor(secs*60+1e-6);secs-=n/60;
    for(let j=0;j<n;j++){
      if(giant&&g.boss&&phase<2&&g.clock>=(phase?2.46:.55)){
        g.boss.hp=g.boss.max*(phase===1?.3:.65);V.W.stage(g,g.boss);phase++;
        $('#duoStage').textContent='首领 · '+['Ⅰ','Ⅱ','Ⅲ'][phase]
      }
      g.update(1/60)
    }
    if(!giant&&g.pact.casts&&phase===0){phase++;$('#duoStage').textContent='合计 '+g.pact.total+' 星 · 羁绊 +'+g.pact.tier*15+'%'}
    for(const ev of g.events){art.event(ev,g);sound(ev,g)}g.events.length=0;art.draw(g,n/60)
  }
}
