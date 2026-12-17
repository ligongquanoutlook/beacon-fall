// 两边使用相同目标、时间轴和随机种子。所有预设装备只存在于独立试演档。
function awakenShow(root,icon,d,key='meteor',mode='',level=10,sound=()=>{}){
  const A=Voyage.A,L=Voyage.lootKit,school=Voyage.X.schools;
  let worlds=[],elapsed=0,paused=false;
  level=Math.max(5,level);
  function sample(cv,rank,special){
    const guest=Voyage.fresh(),i=A.families.indexOf(key),live=special==='mine';
    guest.team=[];guest.stars.fill(3,0,10);guest.spec[key]=rank;
    if(live){
      guest.spec={...d.spec};guest.vault=d.vault;guest.attune=d.attune;
      guest.mod=d.mod;guest.quality=d.quality;guest.up={...d.up};guest.team=[...d.team];guest.tower=d.tower;
      guest.drill=d.drill;guest.stars=d.stars;guest.watch=d.watch;guest.pact=d.pact;guest.staff=d.staff
    }else if(special==='set'){
      for(const gate of [1,5,10])L.wear(guest.vault,L.claim(guest,gate,i,()=>.41).id)
    }else if(special==='relic')A.choose(guest,key);
    else if(special)A.select(guest,key,Number(special));
    const g=new Harbor.Game(782,true,0,guest,{preview:true}),art=HarborArt.init(cv);
    g.foes=[];g.events=[];g.index=0;g.nextGroup=99;g.up.post=key==='post'?Math.max(1,g.up.post):0;
    g.spawnGroup('wtrwwtrw',true);g.spawnGroup('wtrwww',true);
    const pos=[[115,402],[222,400],[352,403],[213,466],[74,293],[334,308],[392,265],[306,205],[170,199],[95,238],[248,283],[149,306],[409,372],[295,451]];
    g.foes.forEach((t,i)=>{
      [t.x,t.y]=pos[i];t.base=t.x;t.speed*=.18;t.since=1;
      t.hp=t.max=24000+(i===2?5000:i*5)
    });
    for(const k in g.skills)g.skills[k]=0;
    if(A.families.includes(key))g.skills[key]=1;
    g.frostCD=.78;g.pulseCD=.58;g.timers.meteor=.95;g.timers.rift=.6;
    g.droneCD[0]=.42;g.left=key==='arc'?.43:key==='main'?.58:99;g.shots=key==='arc'?2:0;
    g.cd=.51;
    art.draw(g,0);
    return {g,art}
  }
  function launch(){
    const a=mode==='mine'?0:mode?level:Math.max(0,level-5);
    worlds=[sample(root.querySelector('#beforeRank'),a,''),sample(root.querySelector('#afterRank'),level,mode)];
    elapsed=0
  }
  function paint(){
    const info=A.data[key],n=(mode==='mine'?A.stage(d,key):level/5),col=info.colors[n];
    const m=mode==='mine',base=m?0:mode?level:Math.max(0,level-5);
    const item=mode==='set'?info.set:mode==='relic'?info.relic:mode&&!m?info.runes[+mode-1]:null;
    const real=A.families.includes(key);
    const title=item?.[0]||info.names[n],v=m?d.spec[key]:level;
    const tags=real?[['1',info.runes[0][0]],['2',info.runes[1][0]],['set','三件套'],['relic','神器']]:[];
    const text=item?.[1]||info.look[n]+'。'+(n>=2?info.perk+' '+info.values[Math.floor(n/2)-1]+'。':'');
    const labels=[base?'专精 '+base+' 级':'初始形态',m?'我的配装':item?title:'专精 '+level+' 级'];
    const id=school[key];
    root.style.setProperty('--ast',col);
    root.innerHTML=`<div class="astralSchools">${A.keys.map(k=>`<button data-view="${k}" aria-pressed="${k===key}" style="--ink:${school[k][2]}">${icon(school[k][1])}${school[k][0]}</button>`).join('')}</div>
      <div class="splitView">${['beforeRank','afterRank'].map((name,j)=>`<div class="range"><canvas id="${name}" width="540" height="961" aria-label="${labels[j]}${id[0]}"></canvas><b>${labels[j]}</b></div>`).join('')}</div>
      <div class="ascendTitle"><strong>${id[0]} · ${title}</strong><span>专精 Lv.${v}</span>
        <button id="demoHold">${paused?'继续':'暂停'}</button><button id="demoAgain">${icon('again')}重播</button></div>
      <div class="viewRanks">${[5,10,15,20].map(r=>`<button data-rank="${r}" aria-pressed="${!mode&&r===level}">${r===5?'初始 → 5':r+' 级'}</button>`).join('')}<button data-mode="mine" aria-pressed="${m}">我的</button></div>
      ${real?`<div class="viewMode">${tags.map(([k,s])=>`<button data-mode="${k}" aria-pressed="${k===mode}">${k==='1'?'Ⅰ ':k==='2'?'Ⅱ ':''}${s}</button>`).join('')}</div>`:''}
      <p class="previewText">${text}</p>`;
    function restart(){paused=false;paint()}
    root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
      key=b.dataset.view;if(!A.families.includes(key)&&mode!=='mine')mode='';
      restart()
    });
    root.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>{level=+b.dataset.rank;mode='';restart()});
    root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
      mode=mode===b.dataset.mode?'':b.dataset.mode;
      if(mode==='1'||mode==='2')level=Math.max(level,5*+mode);
      restart()
    });
    root.querySelector('#demoHold').onclick=e=>{paused=!paused;e.currentTarget.textContent=paused?'继续':'暂停'};
    root.querySelector('#demoAgain').onclick=()=>{paused=false;root.querySelector('#demoHold').textContent='暂停';launch()};
    launch();
    if(m){
      const tags=A.labels(worlds[1].g).find(([k])=>k===key);
      if(tags)root.querySelector('.previewText').textContent=tags[1]+'。'+text
    }
  }
  paint();
  return dt=>{
    if(paused)return;
    elapsed+=dt;
    if(worlds[0].g.clock>2.65){launch();return}
    const n=Math.floor(elapsed*60+1e-6);if(!n)return;
    elapsed-=n/60;
    for(const {g,art} of worlds){
      for(let i=0;i<n;i++){
        if(key==='siren'&&!g.cd&&!g.horns)g.horn();
        g.update(1/60)
      }
      for(const e of g.events){art.event(e,g);if(g===worlds[1].g)sound(e,g)}
      g.events.length=0;art.draw(g,n/60)
    }
  }
}

// 符文可以随时换装。专精下降后保留选择，达到门槛再激活。
function renderSanctum(root,d,key,{open,preview,icon,save,beep,state,toast,train}){
  const A=Voyage.A,L=Voyage.lootKit,S=Voyage.X.schools;
  const $=s=>root.querySelector(s);
  const picked=key=>A.families.indexOf(key);
  function draw(){
    const a=A.data[key],id=picked(key),n=A.stage(d,key),v=d.spec[key],sel=d.attune.runes[id],active=A.active(d,key);
    const count=L.pieces(d.vault)[key],used=d.attune.relic,equipped=used===id,ready=!!d.stars[4];
    const {ranks,dark}=L.sets(d.vault),resCount=ranks[key];
    const iconName=S[key][1],tint=a.colors[n],name=L.titles[id];
    const next=n===4?'专精已满':(n+1)*5+' 级 · '+a.names[n+1]+'　'+a.look[n+1];
    root.style.setProperty('--ast',tint);
    root.innerHTML=`<div class="astralSchools">${A.families.map(k=>`<button data-bind="${k}" aria-pressed="${k===key}" style="--ink:${S[k][2]}">${StarLibrary.glyph(k)}${S[k][0]}</button>`).join('')}</div>
      <section class="orbitHero">
      <div class="gemOrbit">${StarLibrary.glyph(key)}<i></i></div>
      <div class="orbitValue"><small>${S[key][0]}专精　Lv.${v} / 20</small><h3>${a.names[n]}</h3><div>${[5,10,15,20].map(i=>`<b class="${i<=v?'lit':''}">${i}</b>`).join('')}</div></div>
      <button id="seeBound">${icon('play')}试演</button></section>
      <div class="attuneNext"><span>${next}</span><button id="astTrain">去加点 ${icon('chev')}</button></div>
      <div class="astLine"><h3>技能符文</h3><span>${active?'已启用 · '+a.runes[active-1][0]:sel?'专精不足 · 已休眠':'每系选 1 枚 · 免费切换'}</span></div>
      <div class="sigilOptions">${a.runes.map(([title,desc],i)=>{
        const level=(i+1)*5,disabled=level>v;
        return `<article style="--glyph:${i?'#d1aeff':'#72e7de'}" class="${active===i+1?'on':''}">
          <button class="glance" data-demo="${i+1}"><span>${icon(i?'burst':'rift')}${title}</span>${icon('play')}</button>
          <p>${desc}</p><button data-rune="${i+1}" ${disabled?'disabled':''}>${disabled?'专精 '+level+' 级解锁':active===i+1?'已装配 · 卸下':'装配符文'}</button></article>`
      }).join('')}</div>
      <div class="astLine"><h3>专属神器</h3><span>${used<0?'全队携带 1 件':'携带中 · '+A.data[A.families[used]].relic[0]}</span></div>
      <section class="idolItem"><button class="glance" data-demo="relic"><span>${icon('crown')}${a.relic[0]}</span>${icon('play')}</button>
        <button id="bindIdol" ${!ready?'disabled':''}>${!ready?'第 5 关解锁':equipped?'卸下':used>=0?'替换':'携带'}</button>
        <p>${a.relic[1]}</p><small>随${S[key][0]}自动触发 · 冷却 9 秒</small>
      </section>
      <div class="astLine"><h3>${name}套装</h3><span>装备 ${count} / 3　共鸣 ${resCount} / 6</span></div>
      <section class="constellation">
        <div class="partLights">${d.vault.worn.map((uid,j)=>`<b class="${uid&&L.locate(d.vault,uid).school===id?'active':''}">${name+L.slots[j]}</b>`).join('')}</div>
        <p class="${resCount>=2?'bright':''}">2 件　${S[key][0]}伤害 +8%</p>
        <p class="${count===3?'bright':''}">3 件装备　${a.set[0]} · ${a.set[1]}</p>
        <p class="${count===3?'bright':''}">套装共鸣 · 集齐三件并将对应技能升至 3 级，每 8 秒触发范围伤害。</p>
        <p class="${resCount>=4?'bright':''}">4 件　${name}对首领额外 +12%</p>
        <p class="${resCount===6||dark[key]?'bright':''}">6 件或穿戴暗金　${L.eclipses[id].join(' · ')} 冷却 ${dark[key]&&resCount===6?5:8} 秒。</p>
        <p>每件装备及其镶嵌的同系宝石各计 1 件共鸣。暗金搭配六件共鸣，冷却降至 5 秒。</p>
        <div><button id="findKit">装备宝石</button><button data-demo="set">${icon('play')}套装试演</button></div>
      </section>
      <p class="astTip">符文、套装与神器在获得对应技能后生效。穿戴稀有及以上同系护镜，可在开局获得技能。退点后符文会休眠，再次达标即可恢复。</p>`;
    root.querySelectorAll('[data-bind]').forEach(b=>b.onclick=()=>{key=b.dataset.bind;draw();root.closest('#page').scrollTop=0;beep()});
    const commit=(done,msg)=>{
      if(!done)return;
      save();beep();draw();toast(state.ok?msg:'请导出存档，保留当前进度。')
    };
    root.querySelectorAll('[data-rune]').forEach(b=>b.onclick=()=>{
      const i=+b.dataset.rune,v=i===sel?0:i;
      commit(A.select(d,key,v),v?'符文已装配 · '+a.runes[i-1][0]:'已卸下符文')
    });
    root.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>preview(key,b.dataset.demo,Math.max(10,n*5)));
    $('#seeBound').onclick=()=>preview(key,'mine',n*5);
    $('#bindIdol').onclick=()=>commit(A.choose(d,key),equipped?'已卸下神器':'已携带 · '+a.relic[0]);
    $('#astTrain').onclick=()=>train(key);
    $('#findKit').onclick=()=>open(8)
  }
  draw()
}
