/* 页面交互和音效 */
(()=>{
  'use strict';
  const {Game,ENEMY,SKILLS,SUPPLY,F}=Harbor;
  const $=id=>document.getElementById(id);
  const paths={
    crown:'M3 6l5 5 4-8 4 8 5-5-2 12H5ZM6 21h12',
    dust:'M12 2 21 9 12 22 3 9ZM3 9h18M8 9l4 13 4-13-4-7Z',
    link:'M9 6h-2a6 6 0 1 0 0 12h2m6-12h2a6 6 0 1 1 0 12h-2M7 12h10',
    moon:'M20.8 15.5A9.6 9.6 0 0 1 8.5 3.2a9.5 9.5 0 1 0 12.3 12.3ZM17 3v7m-3.5-3.5h7',
    sun:'M5 9 17 2l-3 6 8-4-5 12a8 8 0 1 1-12-7ZM8 12l4-1 2 4-3 3-4-2Z',
    rift:'M21 7C14-2 1 7 5 15c2 4 9 4 11-1 1-3-2-6-5-4-3 2-1 5 1 4M3 17c8 10 22-1 15-10',
    map:'M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
    team:'M9 4a4 4 0 1 0 .1 0M2 20a7 6 0 0 1 14 0M16 5a3 3 0 1 1 0 6m2 3q4 1 4 6',
    chip:'M5 5h14v14H5zM9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14 0h3m-3-6h3',
    gear:'M4 8 8 4l2 1 2-3 4 2 1 3 4 1v6l-3 2-1 4-6 1-2-2-4 1-3-5 2-2-2-3ZM12 9a3 3 0 1 0 .1 0Z',
    save:'M3 3h14l4 4v14H3ZM7 3v6h9V3M7 21v-8h10v8',
    lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
    star:'M12 2l3 6.5 7 .8-5.2 5 1.3 7L12 18l-6.1 3.3 1.3-7-5.2-5 7-.8Z',
    back:'M20 12H4m7-7-7 7 7 7',
    check:'M4 12l5 5L20 6',
    radio:'M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9.2 9.2 0 0 0 0 13M18.5 5.5a9.2 9.2 0 0 1 0 13M12 13v7M12 10a2 2 0 1 0 .1 0Z',
    full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    exit:'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
    mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6',
    sound:'M3 9h4l5-4v14l-5-4H3ZM16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12',
    play:'M6 3 20 12 6 21Z',
    chev:'M5 6l6 6-6 6m8-12 6 6-6 6',
    book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M6 9h2m-2 4h2m8-4h2m-2 4h2',
    pause:'M5 4h4v16H5ZM15 4h4v16h-4Z',
    wave:'M2 8q2-4 5 0t5 0 5 0 5 0M2 15q2-4 5 0t5 0 5 0 5 0',
    beacon:'M5 21h14M7 20 9 9h6l2 11M7 9h10l-1-5-4-2-4 2ZM6 6H2m16 0h4M9 16l6-3',
    box:'M3 8h18v12H3zM2 5h20v4H2zM7 5v15m10 0V5m-5 7v5m-2.5-2.5h5',
    shield:'M12 2 3 5v6q0 7 9 11 9-4 9-11V5ZM8 12h8m-4-4v8',
    skull:'M4 16V9a8 7 0 0 1 16 0v7l-3 1v4H7v-4ZM10 18v3m4-3v3M7 11l3 1-2 1Zm10 0-3 1 2 1Z',
    bolt:'M13 2 3 14h8l-1 8 11-13h-9Z',
    snow:'M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4m10 14-1-4 4-1M7 19l1-4-4-1M20 10l-4-1 1-4',
    drone:'M7 9h10l-1 6H8ZM2 6h6m8 0h6M5 6v5h2m12-5v5h-2M10 15v3h4v-3M6 14l-2 4m14-4 2 4',
    up:'M3 13l9-9 9 9M5 19l7-7 7 7',
    speed:'M3 18a10 10 0 1 1 18 0M12 14l5-6m-5 9a1.5 1.5 0 1 1 .1 0M3 12h2m14 0h2M12 5v2',
    burst:'M12 2l2 6 6-4-3 7 5 2-6 2 2 6-6-4-6 4 2-6-6-2 6-2-4-7 6 4Z',
    horn:'M3 10h4l10-6v16L7 14H3ZM5 14l2 6h4l-2-5m11-6q3 3 0 6M7 10v4',
    plus:'M8 3h8v5h5v8h-5v5H8v-5H3V8h5Z',
    close:'M5 5l14 14M5 19 19 5',
    again:'M3 5v6h6M4 10a8 8 0 1 1 2 8',
    mark:'M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5M12 8v8m-4-4h8',
    trophy:'M7 3h10v7a5 5 0 0 1-10 0ZM7 5H3q0 7 5 7m9-7h4q0 7-5 7m-4 3v6m-5 0h10'
  };
  function icon(k){
    return '<svg viewBox="0 0 24 24" fill="'+(['pause','play'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.95" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
  }
  document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
  const inWin=location.origin==='https://fogport.example'&&!!window.chrome?.webview;
  const inMac=!!(window.webkit?.messageHandlers?.fogMac&&window.__fogMac);
  const inPC=inWin||inMac;
  const state={ok:true,pc:inPC,book:null,recovered:false},stats=Voyage.fresh();
  let lastSave=null;
  function desktopEvent(msg){
    if(inWin)window.chrome.webview.postMessage(msg);
    else if(inMac)window.webkit.messageHandlers.fogMac.postMessage({type:'event',msg})
  }
  try{
    if(inWin){
      state.book=window.chrome.webview.hostObjects.sync.fogJournal;
      lastSave=state.book.Read();
      try{
        if(lastSave)Object.assign(stats,Voyage.parse(lastSave));
        else if(state.book.Previous())throw Error('主档缺失')
      }catch{
        Object.assign(stats,Voyage.parse(state.book.Previous()));state.recovered=true
      }
    }else if(inMac){
      state.book=window.__fogMac;
      lastSave=state.book.read||'';
      try{
        if(lastSave)Object.assign(stats,Voyage.parse(lastSave));
        else if(state.book.previous)throw Error('主档缺失')
      }catch{
        Object.assign(stats,Voyage.parse(state.book.previous));state.recovered=true
      }
    }else{
      lastSave=localStorage.getItem(Voyage.KEY);
      const old=lastSave===null?(localStorage.getItem(Voyage.V4)??localStorage.getItem(Voyage.PREVIOUS)??localStorage.getItem(Voyage.EARLY)):null;
      const existing=lastSave??old;
      Object.assign(stats,existing!==null?Voyage.parse(existing):Voyage.migrate(JSON.parse(localStorage.getItem(Voyage.OLD)||'{}')));
    }
  }catch{state.ok=false}
  function save(){
    try{
      if(!state.ok)throw Error('存档不可写');
      const raw=JSON.stringify(stats);
      if(inWin){
        Voyage.parse(raw);
        if(state.book.Store(lastSave,raw,state.recovered)!=='ok')throw Error('存档未写入');
        state.recovered=false;
      }else if(inMac){
        Voyage.parse(raw);
        window.webkit.messageHandlers.fogMac.postMessage({type:'store',raw});
        state.recovered=false;
      }else{
        if(localStorage.getItem(Voyage.KEY)!==lastSave)throw Error('另一个游戏窗口已更新进度');
        localStorage.setItem(Voyage.KEY,raw);
        if(localStorage.getItem(Voyage.KEY)!==raw)throw Error('存储失败');
      }
      lastSave=raw;
    }catch{state.ok=false;if(inPC)$('diskWarning').hidden=false}
  }
  let ac=null,mixer=null;
  function arm(){
    if(!stats.audio)return;
    try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(!mixer)mixer=HarborSound.mix(ac);if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})}catch{}
  }
  function tone(a,b,d,vol=.04,shape='sine',delay=0){
    if(!ac||!mixer||!stats.audio||ac.state!=='running')return;
    const o=ac.createOscillator(),amp=ac.createGain(),t=ac.currentTime+delay;
    o.type=shape;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(vol,t+.012);
    amp.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(amp);amp.connect(mixer.input);o.start(t);o.stop(t+d+.01)
  }
  function battleSound(e,g){
    if(mixer&&stats.audio&&ac.state==='running'&&!document.hidden)mixer.play(e,g)
  }
  const chime=(n=[392,523,659])=>n.forEach((a,i)=>tone(a,a,.35,.046,'sine',i*.09));
  function syncAudio(){document.querySelectorAll('.audio').forEach(el=>{
    el.innerHTML=icon(stats.audio?'sound':'mute');el.title=stats.audio?'关闭声音':'开启声音';el.setAttribute('aria-label',el.title);
    el.onclick=()=>{stats.audio=!stats.audio;save();arm();mixer?.mute(!stats.audio);tone(452,670,.15);syncAudio()}
  })}
  syncAudio();
  if(!document.fullscreenEnabled&&!inMac)$('full').hidden=true;
  $('full').onclick=async()=>{
    if(inMac){desktopEvent('fullscreen');return}
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}
  };
  document.addEventListener('fullscreenchange',()=>{
    const el=$('full');el.innerHTML=icon(document.fullscreenElement?'exit':'full');
    el.title=document.fullscreenElement?'退出全屏':'全屏';el.setAttribute('aria-label',el.title)
  });
  const art=HarborArt.init($('field')), panel=$('panel');
  let demo=null,game=null,rate=1,fastAllowed=false,fastLockTip='首次通关本关后解锁 2× 倍速',modal='',acc=0,banner=0,cue=0,lastSim=0,prevKey='',hold=0;
  function canFast(area,hunt,tier,event,floor){
    if(floor)return Voyage.B.stars(stats,Math.floor(area/5),floor)>0;
    if(event==='king')return (stats.watch?.kings?.[Math.floor(area/5)]||0)>0;
    if(event==='depth')return (stats.watch?.peak||0)>=15;
    if(hunt)return (stats.hunts?.[area]||0)>tier;
    if(tier>0)return (stats.ranks?.[area]||0)>tier;
    return (stats.stars?.[area]||0)>0
  }
  function syncSpeed(){
    const b=$('speed');
    txt('speed',rate+'×');
    b.setAttribute('aria-disabled',String(!fastAllowed));
    b.style.opacity=fastAllowed?'':'.48';
    const tip=fastAllowed?'切换速度（1× / 2×）':fastLockTip;
    b.title=tip;b.setAttribute('aria-label',tip)
  }
  const format=s=>String(s).padStart(2,'0');
  const duration=s=>format(Math.floor(s/60))+':'+format(Math.floor(s)%60);
  const txt=(id,t)=>{let el=$(id);if(el.textContent!==String(t))el.textContent=t};
  function close(){
    if(demo)mixer?.cut();
    demo=null;$('camp').inert=false;modal='';$('layer').hidden=true;panel.replaceChildren();
    $('scene').inert=$('system').inert=$('home').inert=false;
    lastSim=performance.now();acc=0;
  }
  function overlay(kind,str){
    $('camp').inert=true;modal=kind;
    $('layer').hidden=false;panel.className=kind;panel.innerHTML=str;
    $('scene').inert=$('system').inert=$('home').inert=true;
    panel.scrollTop=0;panel.tabIndex=-1;panel.focus({preventScroll:true});
    syncAudio()
  }
  function head(title,right=''){
    return '<div class="modalhead"><h2 id="sheetTitle">'+title+'</h2>'+right+'</div>'
  }
  const btn=(id,word,css='outline',pic='')=>'<button id="'+id+'" class="'+css+'">'+(pic?icon(pic):'')+word+'</button>';
  const audioButton='<button class="icon-btn audio" aria-label="声音"></button>';
  function preview(key='meteor',mode='',level=10){
    arm();tone(370,580,.09);
    const inside=!$('camp').hidden;
    overlay('awakenPanel',head('觉醒试演','<button id="exitDemo" aria-label="关闭" class="icon-btn">'+icon('close')+'</button>')+
      '<div id="astralView"></div><div class="astFoot"><span>同场 1 级技能 · 试演不消耗资源</span>'+
      btn('leaveDemo',inside?'返回研究所':'进入战役','outline','back')+'</div>');
    demo=awakenShow($('astralView'),icon,stats,key,mode,level,battleSound);
    $('exitDemo').onclick=close;
    $('leaveDemo').onclick=()=>inside?close():camp.open()
  }
  function tidePreview(i=0,mode=6){
    arm();tone(493,760,.14);
    overlay('mutPanel',head('终潮之力','<div class="quickBook">'+audioButton+'<button id="exitTide" class="icon-btn" aria-label="关闭">'+icon('close')+'</button></div>')+'<div id="mutView"></div>');
    $('exitTide').onclick=close;
    demo=tideShow($('mutView'),icon,stats,i,mode,battleSound,id=>camp.family(id),ids=>{
      if(!state.ok)return false;
      const before=stats.vault.worn;
      stats.vault.worn=ids;save();
      if(!state.ok){stats.vault.worn=before;return false}
      if(!$('camp').hidden)camp.refreshGear();
      tone(554,988,.22);return true
    })
  }
  function mutationPreview(i=0,mode=3){
    if(mode===7)return tidePreview(i,mode);
    arm();tone(380,610,.12);
    overlay('mutPanel',head('异变熔炉','<div class="quickBook">'+audioButton+'<button id="exitMut" class="icon-btn" aria-label="关闭">'+icon('close')+'</button></div>')+'<div id="mutView"></div>');
    $('exitMut').onclick=close;
    demo=mutationShow($('mutView'),icon,stats,i,mode,battleSound,id=>camp.family(id),id=>camp.open(0,id))
  }
  function novaPreview(i=0,final=false){
    arm();overlay('pathPanel',head('超级融合','<div class="quickBook">'+audioButton+'<button id="exitNova" class="icon-btn" aria-label="关闭">'+icon('close')+'</button></div>')+'<div id="pathView" class="novaView"></div>');
    $('exitNova').onclick=close;
    demo=showPolar($('pathView'),icon,battleSound,i,final)
  }
  function pathPreview(live=false,index=0,level=6){
    arm();tone(460,670,.1);
    const locked=live&&!!game?.lockedPaths;
    const focus=live?Math.max(0,Harbor.R.keys.indexOf(game.choices.find(k=>Harbor.R.keys.includes(k)))):index;
    const leave=()=>{close();if(live){resetPickFrame=true;choices()}};
    overlay('pathPanel',head(locked?'元素流派 · 本局已锁定':'元素流派','<div class="quickBook">'+audioButton+'<button id="exitPath" aria-label="关闭" class="icon-btn">'+icon('close')+'</button></div>')+
      (locked?'<p class="pathLockNote">'+icon('lock')+'本局流派分支已在战前锁定，仅作试演查阅，不可局内更换。</p>':'')+
      '<div id="pathView"></div>');
    $('exitPath').onclick=leave;
    demo=pathShow($('pathView'),icon,Harbor.R.paths(live?game:stats),paths=>{
      if(locked){
        tone(220,180,.09,.032,'triangle');leave();
        hint('本局流派分支已锁定，请在战前首页图谱调整',2.4);return
      }
      const dest=live?game:stats;
      dest.paths=paths.slice(0,3);
      if(live||paths.slice(3).some(Boolean)||dest.currents)dest.currents=paths.slice(3);
      if(!live)save();
      chime([494,659,831]);leave();
      if(!live){
        const msg=$('pathNotice');
        msg.textContent=state.ok?'流派已保存 · 技能 3 级生效':'浏览器存储不可用，流派在当前窗口生效';
        msg.hidden=false;clearTimeout(pathTimer);pathTimer=setTimeout(()=>msg.hidden=true,2600)
      }
    },focus,live,battleSound,level)
  }
  let pathTimer;
  function formationPreview(who,c){
    arm();tone(360,700,.08);
    overlay('crewPanel',head('上阵试演','<button id="exitCrew" class="icon-btn" aria-label="关闭">'+icon('close')+'</button>')+
      '<div id="crewRange"></div><div class="rangeTip">两侧均为试演阵容 · 左侧初始电涌塔 · 不消耗资源</div>');
    demo=crewRange($('crewRange'),icon,camp.people,stats,who,c,battleSound);
    $('exitCrew').onclick=close
  }
  function duetPreview(who,partner,c,giant=false){
    arm();tone(396,792,.11);
    overlay('duoPanel',head(giant?'首领试演':'羁绊试演','<div class="quickBook">'+audioButton+'<button id="exitDuo" aria-label="关闭" class="icon-btn">'+icon('close')+'</button></div>')+'<div id="duoView"></div>');
    demo=duetShow($('duoView'),icon,camp.people,stats,who,partner,c,giant,battleSound);
    $('exitDuo').onclick=close
  }
  function frontPreview(area=null,tier=0,hunt=false){
    arm();tone(330,610,.11);
    overlay('frontPanel',head(area===null?'破阵试战':'据点敌情','<div class="quickBook">'+audioButton+'<button id="exitFront" aria-label="关闭" class="icon-btn">'+icon('close')+'</button></div>')+'<div id="frontView"></div>');
    $('exitFront').onclick=close;
    demo=frontShow($('frontView'),icon,area,tier,hunt,battleSound)
  }
  const camp=createCamp({d:stats,icon,home,start,catalog,preview,mutationPreview,frontPreview,formationPreview,duetPreview,book:showBook,save,overlay,close,beep:()=>tone(370,604,.14),state});
  function recipe(e){return Object.entries(e.needs).map(([k,v])=>SKILLS[k].name+' '+v+'级').join(' ＋ ')}
  function showBook(section='rules',trial=''){
    arm();tone(380,600,.12);
    const source=modal,live=source==='choice'||source==='pause';
    const sections={rules:'指南',enemies:'敌人',basic:'基础技能',evolution:'技能进化',fusions:'技能融合',heroes:'英雄专属'};
    const exitLabel=source==='choice'?'返回选卡':source==='pause'?'返回暂停菜单':$('camp').hidden?'进入战役':'返回营地';
    function dismiss(){
      close();
      if(source==='choice'){resetPickFrame=true;choices()}
      if(source==='pause')pause()
    }
    overlay('manual',head('生存手册','<button id="dismiss" aria-label="关闭" class="icon-btn">'+icon('close')+'</button>')+
      '<div class="tabs">'+Object.entries(sections).map(([key,label])=>'<button id="'+key+'">'+label+'</button>').join('')+'</div><div class="guide" id="guide"></div>'+
      '<div class="panelactions">'+btn('frombook',exitLabel,'primary',live?'back':'map')+'</div>');
    function show(which){
      panel.scrollTop=0;
      for(const key of Object.keys(sections)){
        $(key).classList.toggle('chosen',which===key);
        $(key).setAttribute('aria-pressed',String(which===key))
      }
      const fusion=which==='fusions',preview=fusion||which==='evolution';
      demo=null;panel.classList.toggle('showcase',preview);
      if(preview){
        demo=skillShowcase($('guide'),icon,fusion?stats.fused:stats.found,()=>tone(450,670,.12),fusion,live?game:null,trial,battleSound);return
      }
      $('guide').scrollTop=0;
      if(which==='heroes'){
        $('guide').innerHTML='<p>两人上阵自动触发羁绊。队长技默认自动释放，点战场上方王冠可切回手动，点头像或按 Q 可主动施放。英雄达到 2、5、10、16、24 级可升星，二星可换第二件专属。</p>'+Voyage.commands.map((cmd,i)=>{
          const who=Voyage.crew[i],status=i===stats.team[0]?'当前队长':stats.staff.includes(i)?'已招募':i<=Voyage.progress(stats)?'可招募':'守住'+Voyage.route[i-1].name+'后获救';
          return '<div class="heroEntry">'+camp.people(i)+'<div><h3 style="color:'+who.color+'">'+who.name+' · '+cmd.name+' <small>'+cmd.cd+' 秒</small></h3><p>'+(Voyage.W.rank(stats,i)>=2?Voyage.W.advanced[i]:cmd.desc)+'</p><p>自动 · '+Harbor.D.tactics[i]+' 五星 · '+Harbor.R.promotion[i]+'</p><span>'+status+' · Lv.'+Voyage.P.sheet(stats,i).lv+' · '+stats.pact.stars[i]+' 星</span></div></div>'
        }).join('');return
      }
      if(which==='basic'){
        $('guide').innerHTML='<p>下表为基础数值。实战伤害随守卫等级、专精和装备成长。前 10 波最高 3 级，第 11 波起最高 6 级。</p>'+Object.entries(SKILLS).map(([k,s])=>
          '<details class="ability" data-ability="'+k+'"><summary style="--tone:'+s.color+'">'+StarLibrary.glyph(k,live?game.skills[k]:0)+s.name+(live?' <small>本局 '+game.skills[k]+' 级</small>':'')+'</summary>'+
          s.desc.map((t,j)=>'<p class="abilityTier">'+StarLibrary.glyph(k,j+1)+'<b>'+(j+1)+' 级</b>'+t+(j===5&&Harbor.D.by[k]?' ✦ '+Harbor.D.by[k].name+'　'+Harbor.D.by[k].desc:'')+'</p>').join('')+'</details>').join('');return
      }
      if(which==='enemies'){
        const units=Object.entries(ENEMY).filter(([k])=>k!=='b').map(([k,z])=>[k,z.name,z.tip,0]);
        Voyage.route.forEach((r,i)=>units.push(['b',r.boss,r.tactic,i]));
        $('guide').innerHTML='<details class="ability"><summary style="--tone:#78ffe0">'+icon('skull')+'潮化行者 · 第 3 波起</summary>'+Harbor.D.breeds.map(([n,t,c],j)=>'<div class="row"><canvas width="148" height="148" id="breed-'+j+'"></canvas><div><h3 style="color:'+c+'">'+n+'</h3><p>'+t+'</p></div></div>').join('')+'</details><details class="ability"><summary style="--tone:#ffc26b">'+icon('skull')+'先锋与首领号令</summary><p>常规波先锋进场后会亮起 3 格战术核心，首领蓄力会亮起 5 格潮核（均限时 3.5 秒）。防线安全时主炮会自动转火破核（也可随时手点提前集火）：主攻命中削 1 格，克制元素削 2 格。击碎先锋核可封锁连线 5 秒、震慑周围并易伤 55%；击碎首领潮核可破阵眩晕并增伤 55% 持续 4 秒。每次破核、破阵或破甲返还雾笛与队长技 2 秒冷却，累计 3 次自动为潮盾充能 +1。</p>'+F.types.map((r,i)=>'<p><b style="color:'+r.color+'">'+r.name+' · 弱'+F.glyph(i)+'</b>'+r.unit+'。'+r.move+'发动后，'+r.spell+'。</p>').join('')+'</details>'+units.map(([k,t,p],i)=>'<div class="row"><canvas width="148" height="148" id="face-'+i+'"></canvas><div><h3>'+t+'</h3><p>'+p+'</p></div></div>').join('');
        Harbor.D.breeds.forEach((_,i)=>HarborArt.portrait($('breed-'+i),'w',0,false,i));
        units.forEach(([k,t,p,area],i)=>HarborArt.portrait($('face-'+i),k,area));return
      }
      const items=[
        ['burst','战术定向与战地抉择','出战前可在「战术核心」选定主系与辅系（定向构筑：局内仅出两系与 4 项通用强化），或切回自由模式（六系全开）。第 3 关起关闭新手保姆发牌，流派分支本局锁定。每局第 5、10、11 波前弹出「战地抉择」，在两张带收益与代价的规则卡中二选一，本局永久生效。'],
        ['crown','潮汐契约','守住第 5 关「北岬灯塔」后解锁（10 条条款，满约 20 潮位；前线 5 关内或回潮试炼生效，无尽与试演不启用）。认定上限：主线红潮 8 · 怒涛/回潮/首领红潮 14 · 极夜/首领怒涛/世界首领/深渊 20。带约通关与满血三星解耦：残血守住也按三星保底并享 130% + 认定潮位×6% 资源倍率与契约星砂（1/潮位）；六系独立记录最高潮位，每突破 1 级新潮位额外奖励 +3 星砂。'],
        ['dust','军需熔炼','防线三设施（脉冲塔、防波闸门、减速带）或科研三设施（光能增幅、声波调校、追踪算法）全部满 20 级后解锁，可将溢出零件（300 → 5 星砂）或溢出芯片（8 → 5 星砂）定向熔炼回收。'],
        ['bolt','技能图谱','首页可逐级试演并预选六系分支。3 级激活分支，5 级强化，6 级终潮。开战后本局流派分支锁定，仅可只读查阅。'],
        ['sun','战区天气','普通战役第 3 波起天气强化两系伤害 35%、压制一系伤害 25%。深渊以当前层的天气为准（+25% / −12%）。'],
        ['skull','第 15 波 · 甲壳','首领降至 70% 与 30% 生命时披甲（减伤 65%）。克制属性能立即击破甲壳，进入 4.5 秒破甲增伤 55%。怒涛和极夜未及时破甲会召来疾行者增援。'],
        ['crown','队长自动与时机技','点战场上方王冠切换自动或手动。在核心蓄力、破阵易伤或首领冲击倒计时期间手动释放队长技（点头像或按 Q），触发「时机技」：本次效果 +25% 并立即返还 4 秒冷却。'],
        ['star','终潮与混搭','六系技能升到 6 级，自动获得终潮招式。两件同系搭配一件指定副系装备，主攻每命中 12 次触发混搭技。首页点「技能图谱 → 终潮与混搭」查看配装。'],
        ['map','长夜航线','10 章共 50 关，点地图上方的章节名可选章。每站守住 15 波。结算满血得三星（资源 130%、芯片额外 +1、装备高品率上浮、25% 概率多掉 1 颗宝石与 45% 掉额外星砂）；半血及以上得二星（100% 标准收益、必掉宝石、20% 掉额外星砂）；半血以下得一星（重守 70% 收益、仅保底出传说/暗金、50% 掉宝石）。重玩保留最高星数；首次通关该关或该难度后解锁 2× 倍速。'],
        ['again','三星扫荡','主线每关与深渊每层满血三星后开放扫荡，各自拥有 3 次免费次数；用完后每次消耗 1 张扫荡券。扫荡按三星收益发放（不掉扫荡券），远征箱和保底照常累积；手动通关各模式可按星级概率掉落扫荡券。'],
        ['mark','射程与强化','尸群走过前 10% 路段后自动开火。铁衣抗晕，胀爆者灼烧后失去冰抗，晶甲卫受冻时电抗减半。选卡 15 秒后随机强化，查阅配方、流派时暂停。'],
        ['up','成长训练','每次主线首通，基础攻击 +2，耐久 +3，获得 2 点专精。点地图上的基础攻击可加点或免费重置。基础训练每两关开放一级，额外增加 1 点基础攻击。'],
        ['star','星痕觉醒','每 5 级专精更换战斗外观。10、20 级额外强化技能。研究所的「符文神器」可预览各档效果、装配符文和神器。同系 3 件装备触发套装技。装备与孔中同系宝石各计 1 件，2 件增伤 8%，4 件对首领额外 +12%，6 件开启暗金特效。'],
        ['moon','夜战补给','击退第 10 波首领，自动恢复 20% 耐久并追加 1 次换牌。第 11 至 15 波每波升一级，可触发终极进化。'],
        ['burst','元素流派','首页「技能图谱 → 流派分支」预选六系路线。每系各有两个分支，3 级启用，5 级强化，6 级满阶；进入战斗后锁定本局分支。配方进化和双技能融合仍可同时触发。'],
        ['skull','精英与回潮','怒涛奇数波、极夜与回潮每波出现精英。铁脊受击 5 次或被鸣笛破甲，破甲后易伤 35%。奔袭会冲刺，感电和受冻可拦下它。孢心治疗同伴，灼烧可压制。回潮按最高通关据点强化旧关，胜利额外获得 6 星砂。'],
        ['star','超级融合','两项技能都达到 3 级会自动融合，双 5 级触发三次进化。首页可免费试演。'+Harbor.N.list.map(a=>a.name+' → '+a.title+' · '+a.pair.map(k=>Harbor.R.short[Harbor.R.keys.indexOf(k)]).join('＋')).join('　')],
        ['link','融合技能','任意两系基础技能各升至 2 级，自动解锁对应双系融合技（共 11 种，覆盖其余全部非超级融合配对）。切换到技能融合可逐一试演。'],
        ['crown','队长专属技','在「英雄」中选择一名出战队员担任队长。点击战场下方头像或按 Q 释放专属技。'],
        ['dust','装备与宝石','每次通关都得一只远征箱。同关每 3 箱至少史诗，每 10 箱必出暗金，自动锁定。传说 +3 可用 60 星砂重铸为暗金。点地图上的装备宝石领取首通自选补给。达到稀有品质后，护镜能带技能进场，护腕改变技能效果，徽章增强对首领的伤害。'],
        ['star','传说词条','每个流派都有独立的传说效果。任意部位穿上该系传说装备，获得对应技能后会自动触发。同名词条不叠加。'],
        ['burst','异变熔炉','同系两件稀有以上或一件史诗可激活异变，两件史诗进阶，三件传说达到顶阶。传说装备精炼至 +3，每 16 次主攻命中额外释放一次金色异变。首页可免费试演全部六系。'],
        ['gear','流派工坊','装备面板可洗练词条。首次免费，随后消耗星砂。主词条保留流派，稀有以上可定向洗练副词条。地图上的「预设」可保存四套配置。'],
        ['crown','首领战印','每章最后一关的远征箱给 1 枚印记，三星扫荡同样有效。世界首领每次击退给 2 枚。1、4、10 枚解锁对应等阶。在「首领战印」选一枚佩戴。'],
        ['box','核心装备','击退首领获得宝箱，胜利或失守时结算。高品质装备自动升品，重复掉落转为星砂。研究所的核心装备可以指定升品。'],
        ['star','升星与专属','出战积累经验，训练日志还可给营地成员加 50 经验。达到 2、5、10、16、24 级后，在英雄页升星。每人选一件专属，三星和五星会提升专属效果。'],
        ['link','双人羁绊','两人同行自动联手。首次在开战 3 秒后触发，随后每 14 秒一次。合计达到 3、6、10 星，羁绊伤害分别增加 15%、30%、45%。'],
        ['team','英雄觉醒','队长决定主攻和左塔，副手驻守右塔。建造脉冲塔后启用共鸣。守住第 5、15、30 关，或随队获胜 3、9、18 次自动突破。传说词条每 8 次主攻触发，同系仅触发一次。'],
        ['wave','特别挑战','守住每章最后一关后，前往挑战。世界首领首次击退必得传说装备。无尽尸潮每 5 波累积一份奖励，暂停后可撤离结算。'],
        ['skull','首领挑战','守住据点后可挑战该站的三位首领，分别在第 5、10、15 波出现。最终宝箱至少稀有。'],
        ['mark','智能火控与点选','防线自动索敌按「贴墙急救 → 金盾护卫 → 蓄力核心 → 愈合/唤群 → 前排」智能转火。需要微操时点击任意目标即可优先集火，再点或点空地恢复智能自动。防线耐久归零即失守。'],
        ['horn','自动雾笛与充能潮盾','雾笛自动震退尸群、破甲，优先打断首领冲击。潮盾初始 1 次（点击或按空格防线免伤 3.5 秒）；局内累计破核、破阵或破甲每满 3 次自动再充能 1 次（每局最多额外充 2 次），每次破核同步返还雾笛与队长技 2 秒冷却。'],
        ['box','补给与进化','补给三选一，集齐配方自动进化。技能每局重选，结算后手册保留进化记录。'],
        ['team','出战与建设','通关后到「英雄」招募队员，最多两人同行。零件建防线，芯片升科技，核心装备每次可带一件。'],
        ['save','战役存档','结算后保存进度。放弃本局或刷新会结束当前战斗。换设备前，请在地图右上角导出战役存档。']
      ];
      $('guide').innerHTML=items.map(([k,t,p])=>'<div class="row"><i>'+icon(k)+'</i><div><h3>'+t+'</h3><p>'+p+'</p></div></div>').join('');
    }
    for(const key of Object.keys(sections))$(key).onclick=()=>show(key);
    show(Object.hasOwn(sections,section)?section:'rules');
    $('frombook').onclick=()=>live||!$('camp').hidden?dismiss():camp.open();
    $('dismiss').onclick=dismiss
  }
  function leaveCamp(){
    $('camp').hidden=true;$('system').hidden=false;document.body.classList.remove('atcamp')
  }
  function home(){
    desktopEvent('idle');
    close();leaveCamp();game=null;FogportVisual.reset();$('scene').hidden=true;$('home').hidden=false;document.body.classList.remove('ingame');
    const step=Voyage.progress(stats);
    const deck=document.querySelector('.mainDeck'),lab=document.querySelector('.labHome');
    if(deck)deck.hidden=step<1;
    if($('abyssHome'))$('abyssHome').hidden=step<5;
    if(lab)lab.hidden=step<5;
    $('high').hidden=!stats.best&&state.ok;
    $('high').innerHTML=icon('trophy')+'最高击退 '+stats.best+'　·　成功撤离 '+stats.won+' 次';
    if(state.recovered){$('high').hidden=false;$('high').textContent='已从上次备份恢复进度'}
    if(!state.ok)$('high').textContent='本次进度仅保存在内存中';
    syncAudio()
  }
  function start(area,hunt=false,tier=0,event='',trial=false,floor=0){
    if(floor&&!Voyage.B.allowed(stats,area,floor))return;
    if(event&&!Voyage.W.permitted(stats,area,event))return;
    if(!Voyage.allowed(stats,area,hunt,tier)||trial&&(!stats.stars[area]||tier||hunt||event))return;
    leaveCamp();desktopEvent('playing');
    close();arm();art.reset();FogportVisual.reset();pickLevel=-1;prevKey='';banner=0;cue=0;
    $('home').hidden=true;$('scene').hidden=false;document.body.classList.add('ingame');
    fastAllowed=canFast(area,hunt,tier,event,floor);
    fastLockTip=floor?'首次通关本层深渊后解锁 2× 倍速':event==='king'?'首次击退本区世界首领后解锁 2× 倍速':event==='depth'?'无尽模式守满 15 波后解锁 2× 倍速':tier>0?'首次通关本关「'+Voyage.tiers[tier].name+'」后解锁 2× 倍速':'首次通关本关后解锁 2× 倍速';
    rate=1;syncSpeed();game=new Game(Date.now(),true,area,stats,{hunt,tier,event,trial,floor});
    $('stage').dataset.zone=game.mission.scene;
    $('stage').style.setProperty('--sector',game.chapter?Voyage.X.charts[game.chapter].color+'12':'transparent');
    const lead=game.leader;
    $('command').hidden=lead<0;syncCaptain();
    if(lead>=0){
      const cmd=Voyage.commands[lead];
      $('command').innerHTML=camp.people(lead)+'<span id="orderName">'+cmd.name+'</span>';
      $('command').title=Voyage.crew[lead].name+' · '+(game.enhanced?Voyage.W.advanced[lead]:cmd.desc)+'（Q）';
      $('command').style.setProperty('--lead',Voyage.crew[lead].color)
    }
    txt('siteName',floor?'深渊 · '+Voyage.B.floors[floor]+' · '+game.weather.name:event==='king'?Voyage.W.realms[game.chapter].name:event?'无尽尸潮':game.mission.name);
    txt('district',floor?game.weather.plus+'　'+game.weather.minus:event?Voyage.X.charts[game.chapter].name+'　·　'+(event==='king'?'世界首领':'无尽挑战'):format(area+1)+' 关　·　'+(hunt?'首领挑战':game.mission.place));
    $('field').setAttribute('aria-label',game.mission.name+'，点选僵尸集火，点空地取消');
    const K=Voyage.K,tcfg=game.tactics.cfg,rawClv=game.contract?.level||0,effClv=game.contract?.effectiveLevel||0;
    const tacTag=K.isDirected(tcfg)?'定向 · '+K.meta[tcfg.primary].name+'＋'+K.meta[tcfg.secondary].name:'自由 · 六系全开';
    const conTag=rawClv?(rawClv>effClv?' · 契约 '+effClv+' 认定('+rawClv+')':' · 契约 '+effClv+' 潮位'):'';
    $('battleParty').innerHTML=stats.team.map(i=>camp.people(i)).join('')+'<small>'+Voyage.mods[game.mod].name+' · '+tacTag+conTag+'</small>';
    $('notice').hidden=true;$('cue').hidden=true;
    stageList();
    consume();syncGear();hud();art.draw(game,0);FogportVisual.frame(game,0,0,art.frozen);
  }
  function stageList(){
    const mode=game.floor?'深渊 · '+Voyage.B.floors[game.floor]:game.trial?'回潮试炼':game.event==='king'?'世界首领':game.hunt?'首领挑战':game.night?Voyage.tiers[game.tier].name+'夜战':Voyage.tiers[game.tier].name+'防守';
    txt('waveHeading',game.event==='depth'?'无尽尸潮 · 第 '+(game.lap+1)+' 轮':mode+' · 共 '+game.waves.length+' 波');
    txt('nTotal',game.event==='depth'?'∞':game.waves.length);
    $('stage').classList.toggle('night',game.night);
    $('stages').innerHTML=game.waves.map((w,i)=>{
      const n=i+1,boss=n===Voyage.DAY||n===game.waves.length||(game.hunt||game.event||game.floor)&&n===5;
      const k=game.front.allowed?game.front.squads[n]:undefined;
      if(k!==undefined)return '<div class="step" id="wave'+i+'"><b>'+format(n)+'</b>'+F.types[k].name+'<i style="color:'+F.types[k].color+'">弱'+F.glyph(k)+'</i></div>';
      return '<div class="step" id="wave'+i+'"><b>'+format(n+game.lap*15)+'</b>'+w.title+(boss?'<i>'+icon('skull')+(n===game.waves.length?'决战':'首领')+'</i>':'')+'</div>'
    }).join('')
  }
  function breakdown(){return fightReport(game,icon)}
  panel.addEventListener('click',e=>{
    const tab=e.target.closest('[data-chart]');
    if(!tab||!game)return;
    const board=tab.closest('.rankBoard'),sort=tab.dataset.chart;
    board.outerHTML=fightReport(game,icon,sort);
    panel.querySelector('[data-chart="'+sort+'"]').focus({preventScroll:true})
  });
  function toCamp(tab=0,zone=game?.area,floor){desktopEvent('idle');game=null;FogportVisual.reset();camp.open(tab,zone,floor)}
  function tokens(){
    return [...Array.from(game.links,k=>[Voyage.fusions[k],'✧']),...Array.from(game.evos,k=>[Voyage.evolutions[k],'★']),...Object.entries(game.skills).filter(([,v])=>v>0).map(([k,v])=>[SKILLS[k],v])]
  }
  function skillPips(s,v,cap=0){
    const dots=Array.from({length:s.desc.length},(_,n)=>'<u class="'+(n<v?'on':!cap?'':n===v?'next':n>=cap?'later':'')+'"></u>').join('');
    const label='当前 '+v+' 级，'+(cap?'升至 '+(v+1)+' 级，':'')+'上限 '+s.desc.length+' 级';
    return '<b class="pips'+(cap?'':' learned')+'" role="img" aria-label="'+label+'" data-level="'+v+'" style="--sc:'+s.color+'">'+dots+'</b>'
  }
  function gains(){
    const forms=Voyage.A.labels(game).map(([k,detail])=>'<span style="color:'+game.awake[k].color+'">'+Voyage.X.schools[k][0]+' · '+detail+'</span>').join('');
    const p=game.pact,duo=p.team?'<span>'+icon('link')+p.team.name+' × '+p.casts+'</span>'+
      (p.casts?'<span>'+p.summary+' · 命中 '+p.targets+' 次'+(p.healed?' · 修复 '+p.healed:'')+(p.shielded?' · 护盾 +'+p.shielded:'')+'</span>':''):'';
    const members=p.seats.map((s,i)=>'<span>'+Voyage.crew[p.actors[i]].name+' Lv.'+s.lv+' · '+s.stars+' 星'+(s.item?' · '+s.item.name:'')+'</span>').join('');
    const paths=Harbor.R.keys.filter(k=>game.skills[k]>=3).map(k=>'<span>'+icon(SKILLS[k].icon)+Harbor.R.name(game,k)+'</span>').join('');
    const chorus=game.chorus?'<span>'+SKILLS[game.chorus].name+' · 套装共鸣 × '+game.chimes+'</span>':'';
    const f=game.front,report=f.allowed?'<span>'+icon('shield')+'封锁先锋 '+f.silenced+' / '+f.leaders+(f.vcasts?' · 先锋破核 '+f.vbroken+' / '+f.vcasts:'')+'</span>'+
      (f.casts?'<span>首领破阵 '+(f.broken-f.vbroken)+' 次 · 蓄力中击退 '+f.stopped+' 次 · 号令发动 '+f.escaped+' 次</span>':''):'';
    const tact=game.breakTotal?'<span style="color:#86fff4">✦ 破核/破甲 '+game.breakTotal+' 次 · 潮盾回充 '+game.wardRefills+' / 2</span>':'';
    const K=Voyage.K,C=Voyage.C,tcfg=game.tactics?.cfg,rawClv=game.contract?.level||0,effClv=game.contract?.effectiveLevel||0;
    const planTag=tcfg?'<span style="color:#9fe8ff">'+(K.isDirected(tcfg)?'定向 · '+K.meta[tcfg.primary].name+'＋'+K.meta[tcfg.secondary].name:'自由 · 六系全开')+'</span>':'';
    const contractLog=rawClv?'<span style="color:#ffbe70">✦ 潮汐契约 · '+(rawClv>effClv?'认定 '+effClv+' / 已选 '+rawClv:effClv)+' 潮位（'+game.contract.active.map(id=>C.byId[id]?.name).filter(Boolean).join(' / ')+'）</span>':'';
    const decLog=(game.tactics?.picked||[]).map(id=>K.byId[id]).filter(Boolean).map(d=>'<span style="color:'+d.color+'">✦ 抉择 · '+d.name+'（'+d.short+'）</span>').join('');
    const morph=game.morph.all.map(s=>'<span style="color:'+s.color+'">'+icon(s.icon)+(s.awakened?Vault.M.forms[s.i].name:s.name)+' · '+Vault.M.tiers[s.tier]+' ×'+s.casts+(s.gold?'　觉醒 ×'+s.echoes:'')+'　追加伤害 '+s.damage+'</span>').join('');
    const sigil=game.sigil?'<span style="color:'+game.sigil.color+'">'+icon(game.sigil.icon)+game.sigil.name+' '+game.sigil.rank+' 阶 · 触发 '+game.sigil.count+' 次</span>':'';
    const effect=['pyro','volt','chill','boss'].filter(k=>game.outfit.stats[k]>0).map(k=>'<span>'+Vault.labels[k]+' +'+game.outfit.stats[k]+'%'+(game.pierce[k]?' · 生效 '+game.pierce[k].count+' 次':'')+'</span>').join('');
    const deep=(game.keepsake?'<span>'+icon(game.keepsake.icon)+game.keepsake.name+' '+game.keepsake.rank+' 阶</span>':'')+(game.weather?'<span>'+icon(game.weather.icon)+game.weather.name+' · '+game.weather.plus+' · '+game.weather.minus+'</span>':'');
    const final=Object.entries(game.surge.casts).map(([k,n])=>'<span style="color:'+SKILLS[k].color+'">✦ '+Harbor.D.by[k].name+' ×'+n+'</span>').join('');
    const mixed=game.surge.mix?'<span>混搭 · '+game.surge.mix.combo+' ×'+game.surge.rounds+'</span>':'';
    const auto=game.leader>=0?'<span>队长技 · 自动 '+game.autoOrders+' 次 · 手动 '+(game.orders-game.autoOrders)+' 次'+(game.timingCasts?' · 时机技 '+game.timingCasts+' 次':'')+'</span>':'';
    const superLog=game.nova.open.map(a=>'<span style="color:'+a.color+'">'+(game.nova.forms.has(a.key)?'三次进化 · '+a.title:'超级融合 · '+a.name)+' ×'+(game.nova.counts[a.key]||0)+'</span>').join('')+Object.entries(game.nova.echoCounts).map(([k,n])=>'<span style="color:#ffc568">'+Vault.eclipses[Vault.family.indexOf(k)][0]+' ×'+n+'</span>').join('');
    return '<div class="gains">'+planTag+contractLog+decLog+superLog+(game.sky&&game.wave>=3?'<span>'+game.sky.name+' · '+game.sky.label+' +35% / '+game.sky.weakLabel+' −25%</span>':'')+(game.star.broke?'<span>击穿甲壳 ×'+game.star.broke+'</span>':'')+Object.entries(game.star.counts).map(([k,n])=>'<span>传说 · '+Harbor.R.legends[Harbor.R.keys.indexOf(k)].name+' ×'+n+'</span>').join('')+tact+auto+final+mixed+deep+morph+sigil+effect+report+duo+members+paths+chorus+forms+tokens().map(([s,v])=>'<span><i style="color:'+s.color+'">'+icon(s.icon)+'</i>'+s.name+' '+v+(typeof v==='number'?skillPips(s,v):'')+'</span>').join('')+'</div>'
  }
  function pause(){
    if(!game||modal||game.status!=='playing')return;
    overlay('pause',head(game.mission.name,'<div class="quickBook">'+btn('pauseBook','技能图鉴','recipeBtn','book')+audioButton+'</div>')+
      '<p>第 '+game.turn+' / '+(game.event==='depth'?'∞':game.waves.length)+' 波　·　已坚守 '+duration(game.clock)+'　·　击退 '+game.kills+'</p>'+
      '<p>守卫 Lv.'+Voyage.X.growth(stats).level+'　基础攻击 '+Voyage.X.growth(stats).attack+'　潮行者生命 '+Harbor.health('w',game.wave,game.area,game.trialArea,game.scale,game.tier,game.hardMode)+(game.up.post?'　·　'+Voyage.towers[game.tower].name+'塔 Lv.'+game.up.post:'')+'</p>'+(game.event==='depth'?'<p>已守 '+game.passed+' 波 · 可带回 '+Math.floor(game.passed/5)*3+' 星砂和 '+Math.floor(game.passed/5)+' 颗宝石</p>':'')+breakdown()+gains()+'<p class="partyinfo">'+(stats.team.map(i=>Voyage.crew[i].name).join(' · ')||'防线自动守卫')+'　/　'+Voyage.mods[game.mod].name+'</p><p class="partyinfo">'+stats.vault.worn.filter(Boolean).map(id=>Vault.title(Vault.locate(stats.vault,id))).join(' · ')+'</p><div class="panelactions">'+btn('resume','继续防守','primary','play')+
      '<div class="dual">'+(game.event==='depth'?'':btn('restart','重新开始'))+btn('quit',game.event==='depth'?'撤离并结算':game.event?'退出挑战':'放弃并返回地图')+'</div></div>');
    $('pauseBook').onclick=()=>showBook('fusions');
    $('resume').onclick=close;
    let armedId='',armedTimer=0;
    const armConfirm=(el,warnText,originText,action)=>{
      if(!el)return;
      el.onclick=()=>{
        if(armedId===el.id){clearTimeout(armedTimer);armedId='';action();return}
        clearTimeout(armedTimer);
        for(const id of ['restart','quit']){
          const other=$(id);
          if(other&&other.dataset.origin){other.textContent=other.dataset.origin;other.style.borderColor='';other.style.color=''}
        }
        el.dataset.origin=originText;armedId=el.id;
        el.textContent=warnText;el.style.borderColor='#ff925e';el.style.color='#ffd8a8';
        tone(250,200,.08,.032,'triangle');
        armedTimer=setTimeout(()=>{
          if(armedId===el.id&&$(el.id)===el){el.textContent=originText;el.style.borderColor='';el.style.color='';armedId=''}
        },3200)
      }
    };
    armConfirm($('restart'),'再次点击确认重开','重新开始',()=>start(game.area,game.hunt,game.tier,game.event,game.trial,game.floor));
    const quitOrigin=game.event==='depth'?'撤离并结算':game.event?'退出挑战':'放弃并返回地图';
    const quitWarn=game.event==='depth'?'再次点击确认撤离':'再次点击确认放弃';
    armConfirm($('quit'),quitWarn,quitOrigin,()=>{
      if(game.event==='depth'){game.status='retired';end()}
      else toCamp(game.floor?11:game.event==='king'?9:0)
    })
  }
  function description(k,v){
    if(k==='boost'){
      const values=Harbor.FORCE.map(n=>Math.round(game.rated(n*(1+Voyage.powerAmp(game.up.power)/100),'main')));
      return '主攻击伤害从 '+values[v]+' 提高到 '+values[v+1]+'。'
    }
    if(k==='siren')return '自动鸣笛，立刻充能。冷却 '+game.cooldown(v+1)+' 秒，伤害 '+Math.round(game.rated(Harbor.SONIC[v+1],'horn'))+'。';
    let t=SKILLS[k].desc[v];
    if(k==='arc')t=t.replace(/(追击 |跃迁 )(\d+)(?= 个| 次)/,(_,a,n)=>a+(+n+game.arcExtra));
    if(k==='meteor'||k==='rift')t=t.replace(/半径扩大至 (\d+)/,(_,n)=>'半径扩大至 '+Math.round(k==='rift'?n*(game.outfit.special===k?1.14:1):game.radius(k,n)));
    if(k==='rift')t=t.replace('牵引 2 秒','牵引 '+(2+.3*game.awake.rift.p)+' 秒');
    if(k==='frost'&&game.outfit.special===k)t=t.replace('2.3 秒','2.8 秒');
    const cdRate=game.skillCdRate||1;
    if(k==='drone')t=t.replace(/0\.(59|52|48|38|36|32|31|30|28|26) 秒/g,(_,n)=>(n*.01*game.droneRate*cdRate).toFixed(2)+' 秒');
    if(['frost','meteor','rift'].includes(k)&&cdRate!==1)t=t.replace(/每 (\d+(?:\.\d+)?) 秒/g,(_,n)=>'每 '+(+n*cdRate).toFixed(1).replace(/\.0$/,'')+' 秒');
    if(['meteor','arc','drone','frost','rift'].includes(k)){
      const amount=x=>Math.round(game.rated(+x,k));
      return t.replace(/(\d+) → (\d+)|(\d+)(?= 伤害)|伤害 (\d+)(?=。)/g,(_,a,b,z,last)=>last?'伤害 '+amount(last):z?amount(z):amount(a)+' → '+amount(b))
    }
    return t
  }
  function card(k,i){
    const s=SKILLS[k],v=game.skills[k],pairs=game.options(k),apex=pairs.some(([,e])=>e.base);
    const target=Object.entries(Voyage.evolutions).find(([id,e])=>Object.keys(e.needs)[0]===k&&!game.evos.has(id));
    const guide=pairs.length?pairs.map(([,e])=>'<em class="evoNow">'+(e.base?'✦ 终极进化':'★ 进化')+' · '+e.name+'　'+e.desc+'</em>').join(''):
      target?'<em>'+(target[1].base?'夜战':'配方')+' · '+recipe(target[1])+'</em>':'';
    const links=game.connects(k),notice=links.map(id=>'<em class="linkNow">✧ 融合 · '+Voyage.fusions[id].name+'　'+Voyage.fusions[id].desc+'</em>').join('');
    const superText=Harbor.N.next(game,k).map(a=>a.name);
    const ready=Harbor.N.list.filter(a=>a.pair.includes(k)&&!game.nova.open.includes(a)&&game.skills[k]+1>=3&&game.skills[a.pair.find(x=>x!==k)]===2);
    const third=game.nova.open.filter(a=>a.pair.includes(k)&&!game.nova.forms.has(a.key)&&Harbor.N.evolved(game,a,k));
    const almost=game.nova.open.find(a=>a.pair.includes(k)&&v===4&&game.skills[a.pair.find(n=>n!==k)]===4);
    const more=third.length?'<em class="finalTag">三次进化 · '+third.map(a=>a.title).join('、')+'</em>':almost?'<em class="linkNow">'+almost.title+' · 还需'+Harbor.R.short[Harbor.R.keys.indexOf(almost.pair.find(n=>n!==k))]+' 5 级</em>':superText.length?'<em class="finalTag">超级融合 · '+superText.join('、')+'</em>':ready.length?'<em class="linkNow">'+ready[0].name+' · 还需'+Harbor.R.short[Harbor.R.keys.indexOf(ready[0].pair.find(x=>x!==k))]+' 3 级</em>':'';
    const max=s.desc.length;
    const path=Harbor.R.name(game,k),rank=v+1;
    const fin=Harbor.D.by[k];
    const step=rank===6&&fin?'<em class="finalTag">✦ 终潮 · '+fin.name+'　'+fin.desc+'</em>':path&&rank>=3?'<em class="pathTag">'+path+' · '+(rank===6?'满阶':rank>=5?'强化':rank===3?'开启':'生效中')+'</em>':'';
    const f=game.front;
    const counter=f.allowed&&[f.a,f.b].some(idx=>F.types[idx].weak===k);
    const meter=skillPips(s,v,game.cap(k));
    return '<button class="pick '+(pairs.length?'powered ':'')+(apex||rank===6&&fin?'apex':links.length?'linked':'')+'" style="--sc:'+s.color+'" data-skill="'+k+'" data-card="'+i+'"><span class="crest">'+(counter?'<small class="weakTag">克制</small>':'')+'<i>'+StarLibrary.glyph(k,rank)+'</i>'+meter+'</span><span class="copy"><span class="name">'+s.name+'<b>'+(v?v+' → '+rank+' / '+max+' 级':'新能力  1 / '+max+' 级')+'</b></span><span class="description">'+description(k,v)+'</span>'+step+more+guide+notice+'</span></button>'
  }
  function nextForm(){
    const best=Object.entries(Voyage.evolutions)
      .filter(([id,e])=>e.base&&!game.evos.has(id)&&game.evos.has(e.base))
      .map(([,e])=>{
        const list=Object.entries(e.needs).filter(([k,v])=>game.skills[k]<v);
        return {e,list,left:list.reduce((sum,[k,v])=>sum+v-game.skills[k],0)}
      }).sort((a,b)=>a.left-b.left)[0];
    if(!best||best.left>14-game.level)return '';
    return best.list.map(([k,v])=>SKILLS[k].name+' '+v+'级').join(' ＋ ')+' → '+best.e.name
  }
  const pickSeconds=15;
  let pickTime=0,pickLevel=-1,pausedPick=false,lastTick=0,resetPickFrame=false;
  function showCountdown(){
    const sec=Math.ceil(pickTime);
    const node=$('pickClock');
    node.classList.toggle('urgent',sec<=3&&!pausedPick);
    node.style.setProperty('--remaining',100*pickTime/pickSeconds+'%');
    txt('seconds',sec+' 秒');
    txt('autoRule',pausedPick?'计时已暂停':'到时随机选一项');
    txt('freezePick',pausedPick?'继续计时':'暂停计时');
    $('freezePick').setAttribute('aria-pressed',String(pausedPick));
    if(sec!==lastTick&&sec<=3&&sec>0&&!pausedPick)tone(680,760,.06,.027);
    lastTick=sec
  }
  function countdown(seconds){
    if(document.hidden||pausedPick||modal!=='choice'||game?.status!=='choosing')return;
    pickTime=Math.max(0,pickTime-seconds);
    if(pickTime>0){showCountdown();return}
    takeCard(Math.floor(Math.random()*game.choices.length),true)
  }
  function choices(){
    if(pickLevel!==game.level){
      pickLevel=game.level;pickTime=pickSeconds;pausedPick=false;lastTick=pickSeconds
    }
    hold=performance.now()+160;
    const noHeal=game.tactics?.mods?.noAutoHeal||game.contract?.mods?.noNightHeal;
    const tip=game.lap?'无尽第 '+game.turn+' 波 · 选择一项强化':game.wave===11?(noHeal?'夜战开启（已禁用自动修复）· 免费换牌 +1 · 开放终极进化':'耐久已修复 · 免费换牌 +1 · 开放终极进化'):game.night?'第 '+game.wave+' 波 · '+(nextForm()||'单项可升至 6 级，亮格为已学等级。'):'白天单项最高 3 级 · 第 11 波开放 4 至 6 级';
    const pathBtn=btn('pathChoice',game.lockedPaths?'分支已锁':'流派','recipeBtn'+(game.lockedPaths?' lockedPath':''),game.lockedPaths?'lock':'burst');
    overlay('choice',head(game.night?(game.floor?'深渊':game.trial?'回潮':Voyage.tiers[game.tier].name)+'补给':'选择强化','<div class="quickBook">'+pathBtn+btn('choiceBook','融合配方','recipeBtn','link')+'<small>本局 '+(game.level+2)+' 级</small></div>')+
      '<div id="pickClock"><strong id="seconds"></strong><span id="autoRule"></span><button id="freezePick"></button></div>'+
      '<p>'+tip+'</p><div id="choices">'+game.choices.map(card).join('')+'</div><button id="shuffle" '+(game.redeals?'':'disabled')+'>'+icon('again')+(game.redeals?'换一批 · 剩余 '+game.redeals+' 次':'本局更换次数已用完')+'</button>');
    showCountdown();
    $('freezePick').onclick=()=>{pausedPick=!pausedPick;showCountdown()};
    $('pathChoice').onclick=()=>pathPreview(true);
    $('choiceBook').onclick=()=>showBook('fusions');
    panel.querySelectorAll('.pick').forEach((el,i)=>el.onclick=()=>takeCard(i));
    $('shuffle').onclick=()=>{if(game.reroll()){tone(300,620,.18);pickTime=pickSeconds;choices()}}
  }
  function takeCard(i,auto=false){
    if(modal!=='choice'||(!auto&&performance.now()<hold))return;
    const key=game.choices[i];
    if(!key)return;
    if(game.take(key)){
      close();consume();syncGear();chime([554,740]);
      if(auto)hint('自动选择 · '+SKILLS[key].name+' '+game.skills[key]+' 级',1.6);
      hud()
    }
  }
  function decisions(){
    const offer=game?.tactics?.offer||[];
    if(!offer.length)return;
    hold=performance.now()+180;
    const K=Voyage.K,picked=(game.tactics.picked||[]).map(id=>K.byId[id]).filter(Boolean);
    const cards=offer.map((item,i)=>
      '<button type="button" class="decideCard" data-decide="'+i+'" style="--dc:'+item.color+'">'+
        '<div class="decideTop"><i>'+icon(item.icon)+'</i><div><strong>'+item.name+'</strong><small>'+item.tag+' · 按 '+(i+1)+' 签发</small></div></div>'+
        '<div class="decideGain"><b>收益</b><span>'+item.gain+'</span></div>'+
        '<div class="decideCost"><b>代价</b><span>'+item.cost+'</span></div>'+
      '</button>'
    ).join('');
    const hist=picked.length?'<div class="decideHistory"><small>本局已签：</small>'+picked.map(d=>'<span>'+d.name+' · '+d.short+'</span>').join('')+'</div>':'';
    overlay('decision',head('战地抉择 · 第 '+game.wave+' 波','<small>'+picked.length+' / 3</small>')+
      '<p class="decideLead">两项战地指令各有收益与代价，签发后<strong>本局永久生效</strong>（点击或按 1 / 2 选择）</p>'+
      '<div id="decisionCards">'+cards+'</div>'+hist);
    panel.querySelectorAll('.decideCard').forEach((el,i)=>el.onclick=()=>takeDecision(i))
  }
  function takeDecision(i){
    if(modal!=='decision'||performance.now()<hold)return;
    const item=game?.tactics?.offer?.[i];
    if(!item)return;
    if(game.decide(item.id)){
      close();consume();syncCaptain();syncGear();chime([440,659,880]);hud();
      if(game.status==='choosing')choices()
    }
  }
  function contractRecap(c){
    if(!c)return '';
    const ratePct=Math.round((c.resourceRate||1)*100);
    const title=c.capped?'潮汐契约 · 认定 '+c.level+' 潮位（已选 '+c.rawLevel+'）':'潮汐契约 · '+c.level+' 潮位通关';
    const rec=c.newSchoolRecord
      ?'<strong>✦ '+c.schoolName+'系新潮位纪录：'+c.prevSchool+' → '+c.level+' 潮位（首破星砂 +'+c.firstBreakDust+'）</strong>'
      :'<span>归属 '+c.schoolName+'系 · 当前最高 '+(stats.contracts?.bySchool?.[c.school]||c.level)+' / '+Voyage.C.MAX_LEVEL+' 潮位</span>';
    const capLine=c.capped?'<span>当前模式「'+c.tierLabel+'」，挑战更高难度可认定满额 20 潮位</span>':'';
    return '<div class="contractRecap"><div class="crHead"><b>'+icon('crown')+title+'</b><em>收益 '+ratePct+'% · 保底三星</em></div><div class="crBody"><span>契约星砂 +'+c.dustBonus+(c.firstBreakDust?'（含首破共 +'+c.totalDust+'）':'')+'</span>'+rec+capLine+'</div></div>'
  }
  function eventEnd(r){
    const g=game,king=g.event==='king',won=g.status==='won',w=Voyage.W,L=Voyage.lootKit;
    const title=king?(won?'世界首领已击退':'世界首领未击退'):g.status==='lost'?'防线失守':'小队已撤离';
    const a=r.prize,name=w.realms[g.chapter].name;
    overlay(won||!king?'win':'loss',head(title,'<small>'+g.passed+' 波</small>')+
      `<p>${Voyage.X.charts[g.chapter].name} · ${king?name:'无尽尸潮'}　/　击退 ${g.kills}　·　${duration(g.clock)}</p>
       <p>${king?won?'本区累计击退 '+stats.watch.kings[g.chapter]+' 次':'世界首领需守满 15 波。':(r.record?'刷新纪录 · ':'')+'最高 '+stats.watch.peak+' 波　·　每 5 波一份奖励'}</p>
       ${a?`<button id="expeditionDrop" class="chestReveal" style="--quality:${Voyage.grades[a.q].color}">${Salvage.prize(true)}<span><b>${Voyage.grades[a.q].name} · ${L.titles[a.school]+L.slots[a.slot]}${a.drop?'':' · 已暂存'}</b>${a.q===4?'<span>✦ '+w.legends[a.school].join(' · ')+'</span>':''}</span>${icon('chev')}</button>`:''}
       ${king&&won?curioCard(g.chapter)+camp.sealDrop(g.chapter,2):''}${r.gems?`<p class="goldPaid">◆ ${L.gemName(r.gem)} ×${r.gems}　·　星砂 +${r.dust}</p>`:''}
       ${contractRecap(r.contract)}
       ${r.ticketDrop?`<p class="goldPaid" style="color:#8af7df">✦ 扫荡券 +${r.ticketDrop}（持有 ${stats.tickets||0} 张）</p>`:''}
       ${r.promotions}${state.ok?'':'<p>存储不可用，请在地图右上角导出进度。</p>'}
       <details class="resultstats"><summary>战斗记录 · 战斗排行</summary>${breakdown()}${gains()}</details>
       <div class="panelactions">${btn('next','返回挑战','primary','skull')}<div class="dual">${btn('retry','重新挑战')}${btn('quit','英雄整备')}</div></div>`);
    $('next').onclick=()=>toCamp(king?9:10);
    $('quit').onclick=()=>toCamp(1);
    $('retry').onclick=()=>start(g.area,false,0,g.event);
    if($('curioDrop'))$('curioDrop').onclick=()=>toCamp(11);
    if(a)$('expeditionDrop').onclick=()=>toCamp(8)
  }
  function curioCard(c){
    const r=Voyage.B.item(stats,c);
    return '<button id="curioDrop" class="seaLoot">'+icon(r.icon)+'遗珍 · '+r.name+'　'+r.rank+' 阶 '+icon('chev')+'</button>'
  }
  function end(){
    desktopEvent('idle');
    const {area:i,mission:m,hunt,tier}=game,won=game.status==='won';
    const before=stats.staff.map(id=>Voyage.W.rank(stats,id));
    const r=Voyage.settle(stats,game);
    if(!r)return;
    const {raised,books}=r.training;
    const training=raised.map(t=>Voyage.crew[t.id].name+' 经验 +'+t.gain+(t.after>t.before?' ↑ Lv.'+t.after:'')+(Voyage.P.sheet(stats,t.id).ready?' · 可升星':''));
    if(books)training.push('训练日志 × '+books);
    const ranks=stats.staff.flatMap((id,j)=>Voyage.W.rank(stats,id)>before[j]?[Voyage.crew[id].name+' · '+Voyage.W.names[Voyage.W.rank(stats,id)]]:[]);
    r.promotions=ranks.length?'<p class="unlock">英雄突破　'+ranks.join('　')+'</p>':'';
    if(training.length)r.promotions+='<p class="unlock">'+training.join('　')+'</p>';
    save();if(won)chime([330,494,659,740,990]);else chime([330,277,220,147]);
    if(game.event){eventEnd(r);return}
    const next=won&&!hunt?Math.min(Voyage.route.length-1,i+1):i,hired=won&&!hunt&&i+1<Voyage.crew.length&&!stats.staff.includes(i+1);
    const deep=game.floor;
    const title=!won?'防线失守':deep?Voyage.B.floors[deep]+'已征服':hunt?'首领已击退':i===49?'黎明已至':i===4?'灯塔重燃':i===0?'渡轮已离港':'据点已守住';
    const mode=game.trial?'回潮试炼':Voyage.tiers[tier].name;
    const detail=deep?(won?game.weather.name+' · 第 '+deep+' 层　深渊星砂 +'+r.deep.dust+(r.deep.first?'（含首胜 12）':''):'第 '+game.wave+' 波失守。'+game.weather.name+'天气，'+game.weather.plus+'。'):won&&game.trial?'回潮试炼完成 · 参照第 '+(game.trialArea+1)+' 关　星砂 +'+r.trialDust:won?(hunt?m.name+' · '+mode+'挑战完成，三位首领已全部击退。':m.ending):
      '第 '+game.wave+' 波失守。'+(hunt?Voyage.hunts[i].tip:game.night?'晶甲卫可用雾笛破甲。已获得的宝箱会带回营地。':m.tactic);
    const starName=hunt?['','残血','稳健','满血'][r.gradeStar||0]:['','一星','二星','三星'][r.gradeStar||0];
    const ratePct=Math.round((r.rate||1)*100);
    const loot=(r.initial?'首通':won?(r.firstTier?mode+'首胜':'守卫'):'回收物资')+(r.contract?' · 契约 '+r.contract.level+' 潮位 '+ratePct+'%':won&&r.gradeStar?' · '+starName+' '+ratePct+'%':'');
    const drops=r.loot.length?'<div class="drops">'+camp.lootRows(r.loot)+'</div>':'';
    const extraDrops=[];
    const bonusTag=r.contract&&r.gradeStar<3?'契约保底三星':starName;
    if(r.bonusDust)extraDrops.push(bonusTag+'额外星砂 +'+r.bonusDust);
    if(r.ticketDrop)extraDrops.push('扫荡券 +'+r.ticketDrop+'（持有 '+(stats.tickets||0)+' 张）');
    const unlock=won&&r.firstTier&&Voyage.tiers[tier+1];
    overlay(won?'win':'loss',head(title,won&&!hunt?camp.stars(r.stars):'<small>'+game.wonWaves+' / 15 波</small>')+
      '<p>'+detail+'</p><div class="stats"><section><b>'+game.kills+'</b>击退</section><section><b>'+game.bestCombo+'</b>最高连击</section><section><b>'+duration(game.clock)+'</b>坚守时间</section></div>'+
      '<details class="resultstats"><summary>战斗排行　LV.'+(game.level+1)+' · 融合 '+game.links.size+'</summary><p>耐久 '+game.hp+' / '+game.max+'　鸣笛 '+game.horns+' 次　队长技 '+game.orders+' 次</p>'+breakdown()+gains()+'</details>'+
      '<div class="resultloot">'+loot+camp.item('parts','+'+r.parts)+camp.item('chips','+'+r.chips)+'</div>'+drops+
      (deep&&won?curioCard(game.chapter):'')+(r.chest?camp.recap(r.chest):'')+contractRecap(r.contract)+
      (extraDrops.length?'<p class="goldPaid" style="margin-top:8px">✦ '+extraDrops.join('　·　')+'</p>':'')+r.promotions+
      (r.initial&&(i+1)%5===0?'<p class="unlock">本章已开放世界首领与无尽尸潮</p>':'')+
      (unlock?'<p class="unlock">已解锁'+(hunt?'首领挑战':'据点防守')+' · '+unlock.name+'</p>':'')+
      (r.initial?'<div class="promotion"><b>守卫 Lv.'+(i+1)+' → '+(i+2)+'</b>　攻击 +2　耐久 +3　专精 +2</div>':'')+
      (r.initial&&i+1<Voyage.crew.length?'<div class="rescueRow">'+camp.people(i+1)+'<div>救出'+Voyage.crew[i+1].job+' · '+Voyage.crew[i+1].name+'<small>首领挑战已开放</small></div></div>':'')+
      (state.ok?'':'<p>存储不可用，请在地图右上角导出进度。</p>')+
      '<div class="panelactions">'+btn('next',deep?(won&&deep<3?'前往下一层':'返回深渊'):!won?'重整防线':hunt?'返回首领挑战':i<Voyage.route.length-1?'前往'+Voyage.route[next].name:'返回世界地图','primary',won?'map':'shield')+
      '<div class="dual">'+btn('retry','再守一次')+btn('quit',hired?'招募队员':'世界地图')+'</div>'+
      (r.initial||!won?btn('develop','成长训练 · '+Voyage.X.growth(stats).free+' 点可分配','outline','up'):'')+
      (drops?btn('openGear','查看核心装备','textact','dust'):'')+'</div>');
    if($('curioDrop'))$('curioDrop').onclick=()=>toCamp(11);
    $('next').onclick=()=>deep?toCamp(11,game.area,won?Math.min(3,deep+1):deep):toCamp(!won?2:hunt?4:0,next);
    $('retry').onclick=()=>start(i,hunt,tier,'',game.trial,deep);$('quit').onclick=()=>toCamp(hired?1:0,next);
    if($('develop'))$('develop').onclick=()=>toCamp(6,next);
    if(r.chest)$('lootToBag').onclick=()=>toCamp(8,i);
    if(drops)$('openGear').onclick=()=>toCamp(5,next)
  }
  function syncGear(){
    const list=tokens().sort((a,b)=>Number(typeof b[1]==='number')-Number(typeof a[1]==='number')),symbol=(s,v)=>typeof v==='number'?StarLibrary.glyph(Object.keys(SKILLS).find(k=>SKILLS[k]===s),v):icon(s.icon);
    const picked=(game.tactics?.picked||[]).map(id=>Voyage.K.byId[id]).filter(Boolean);
    const decHtml=picked.length?'<div class="kitDecisions"><small>战地抉择 ('+picked.length+'/3)</small>'+picked.map(d=>'<div class="kitDec" style="--dc:'+d.color+'" title="收益：'+d.gain+'&#10;代价：'+d.cost+'"><i>'+icon(d.icon)+'</i><span><b>'+d.name+'</b><em>'+d.short+'</em></span></div>').join('')+'</div>':'';
    const rawClv=game.contract?.level||0,effClv=game.contract?.effectiveLevel||0,cList=(game.contract?.active||[]).map(id=>Voyage.C.byId[id]).filter(Boolean);
    const conHtml=rawClv?'<div class="kitContracts"><small>潮汐契约 · '+(rawClv>effClv?'认定 '+effClv+' / '+rawClv:effClv)+' 潮位</small><div class="kitConTags">'+cList.map(c=>'<span style="--cc:'+c.color+'" title="'+c.desc+'">'+c.name+' +'+c.level+'</span>').join('')+'</div></div>':'';
    const kitList=list.map(([s,v])=>'<div class="kitentry"><i style="color:'+s.color+'">'+symbol(s,v)+'</i>'+s.name+'<b>'+v+'</b></div>').join('')||'<p class="empty">击退 5 只僵尸<br>获得第一份补给</p>';
    $('kit').innerHTML=kitList+decHtml+conHtml;
    $('pocket').innerHTML=list.slice(0,7).map(([s,v])=>typeof v==='number'?'<button data-learned="'+Object.keys(SKILLS).find(k=>SKILLS[k]===s)+'" style="color:'+s.color+'" title="'+s.name+' '+v+' 级" aria-label="查看'+s.name+' '+v+'级">'+symbol(s,v)+v+'</button>':'<span style="color:'+s.color+'" title="'+s.name+'">'+symbol(s,v)+v+'</span>').join('')||(game.leader<0?'自动防守中':Voyage.crew[game.leader].name+' · '+Voyage.W.profiles[game.leader].shot)
  }
  $('pocket').onclick=e=>{
    const item=e.target.closest('[data-learned]');
    if(!item||modal||game?.status!=='playing')return;
    pause();showBook('basic');
    const row=panel.querySelector('[data-ability="'+item.dataset.learned+'"]');
    row.open=true;row.querySelectorAll('.abilityTier')[game.skills[item.dataset.learned]-1].classList.add('currentSkill');
    row.scrollIntoView({block:'start'})
  };
  function hud(){
    const g=game;
    const k=[g.wave,g.kills,g.hp,g.shield,g.level,g.locked,!!g.between].join('.');
    if(prevKey!==k){
      prevKey=k;
      txt('nWave',format(g.turn));txt('nKill',g.kills);
      txt('shieldHP',g.shield?'盾 '+g.shield:'');txt('hp',g.hp+' / '+g.max);
      $('health').style.transform='scaleX('+g.hp/g.max+')';$('health').classList.toggle('low',g.hp<g.max*.3);
      txt('level','LV.'+(g.level+1));
      const lim=g.nextSupply,last=SUPPLY[g.level-1]||0;
      txt('until',g.lap?'第 '+(g.lap+1)+' 轮 · 已守 '+g.passed+' 波':g.event&&g.wave===15?(g.event==='king'?'世界首领':'无尽 · 第一轮'):g.night?(g.wave===15?Voyage.tiers[g.tier].name+'决战':'下波再升一级'):lim?'再击退 '+Math.max(0,lim-g.kills)+' 获补给':'第 11 波再升级');
      $('xp').style.transform='scaleX('+(lim?Math.min(1,(g.kills-last)/(lim-last)):1)+')';
      for(let i=0;i<g.waves.length;i++)$('wave'+i).className='step '+(i<g.wonWaves?'past':i===g.wave-1?'current':'');
    }
    $('bondHud').hidden=!g.pact.team;
    if(g.pact.team)txt('bondHud',g.pact.team.name+' · '+(g.pact.cd?Math.ceil(g.pact.cd)+' 秒':'就绪'));
    if(g.leader>=0){
      const cmd=Voyage.commands[g.leader],cmdBtn=$('command');
      const winReady=g.engaged&&g.heroCD<=0&&F.inWindow(g);
      cmdBtn.disabled=g.heroCD>0||!g.engaged;
      cmdBtn.style.setProperty('--power',100*(1-g.heroCD/g.captainPeriod)+'%');
      cmdBtn.style.borderColor=winReady?'#ffe27a':'';
      cmdBtn.style.boxShadow=winReady?'0 0 14px #ffd46670, inset 0 0 12px #ffe27a38':'';
      txt('orderName',g.heroCD?Math.ceil(g.heroCD)+' 秒':winReady?'时机 · '+cmd.name:cmd.name)
    }
    const hornBtn=$('horn'),wardTotal=g.wardTotal||3.5;
    hornBtn.disabled=g.wardCharges<=0||g.ward>0||!g.engaged;
    const wardFill=g.ward>0?Math.min(100,g.ward/wardTotal*100):(g.wardCharges<=0&&g.wardRefills<2?Math.round(g.breakProgress/3*100):0);
    hornBtn.style.setProperty('--charge',wardFill+'%');
    const blowLabel=g.ward>0?'免伤 '+g.ward.toFixed(1)+' 秒':g.wardCharges>0?'潮盾 ×'+g.wardCharges+(g.wardRefills<2&&g.breakProgress?' · '+g.breakProgress+'/3':''):g.wardRefills<2?'破核 '+g.breakProgress+'/3':'已用尽';
    txt('blow',blowLabel);
    const wardTip='潮盾（空格）· 防线免伤 '+wardTotal+' 秒；剩余 ×'+g.wardCharges+'，破核充能 '+g.breakProgress+'/3（本局已回充 '+g.wardRefills+'/2）';
    if(hornBtn.title!==wardTip){hornBtn.title=wardTip;hornBtn.setAttribute('aria-label',wardTip)}
    txt('autoBlow',g.cd?'自动雾笛 '+Math.ceil(g.cd)+'s':'自动雾笛');
    $('chain').hidden=g.combo<4||g.clock-g.lastKill>1.95;
    if(!$('chain').hidden&&$('chain').dataset.num!=g.combo){
      $('chain').dataset.num=g.combo;$('chain').innerHTML='<b>×'+g.combo+'</b>连击'
    }
    $('captain').hidden=!g.boss||g.boss.hp<=0;
    if(!$('captain').hidden){
      txt('bossLife',g.boss.hp+' / '+g.boss.max);
      txt('bossName',g.bossName+(g.boss.carapace>0?' · '+Harbor.R.shell(g.area).name:g.boss.exposed>0?' · 破甲':g.boss.monarch?' · '+['','Ⅰ','Ⅱ','Ⅲ'][g.kingPhase]:g.guarded?' · 护卫':g.boss.angry?' · 狂暴':''));
      $('bossHp').style.transform='scaleX('+g.boss.hp/g.boss.max+')'
    }
    const core=F.activeCore(g),danger=$('danger');
    danger.classList.toggle('edict',!!core);
    if(core){
      const i=core.k,span=Math.max(.01,core.total||3.5),locked=g.locked===core.unit.id;
      const autoAim=!g.locked&&g.target()===core.unit;
      danger.hidden=false;
      danger.style.setProperty('--cast',Math.min(100,100*core.left/span)+'%');
      danger.style.setProperty('--banner',F.types[i].color);
      const tag=core.kind==='boss'?F.types[i].move:F.types[i].name+' · 战术核';
      const act=locked?'集火中':autoAim?'自动集火':'蓄力中';
      txt('danger',tag+' '+core.left.toFixed(1)+' 秒　弱'+F.glyph(i)+' · '+core.charges+'/'+core.max+' · '+act)
    }else{
      danger.hidden=!g.threat||!g.boss?.hp||g.bossCD>4;
      if(!danger.hidden)txt('danger','冲击倒计时 '+g.bossCD.toFixed(1)+' 秒　'+(g.cd<g.bossCD-.1?'雾笛自动拦截':g.ward?'潮盾生效':g.wardCharges<=0?'防线迎击中':'可开潮盾'));
    }
    $('notice').hidden=g.clock>=banner;$('cue').hidden=g.clock>=cue
  }
  function announce(msg,time=1.6){$('notice').innerHTML=msg;banner=game.clock+time}
  function hint(msg,time=2.4){txt('cue',msg);cue=game.clock+time}
  function consume(){
    for(const e of game.events){
      art.event(e,game);FogportVisual.event(e,game);battleSound(e,game);
      switch(e.type){
        case 'resonance':announce('✦ 超级融合 · '+e.a.name,1.85);break;
        case 'ascension':announce('三次进化 · '+e.a.title,1.9);chime([440,660,880,1320]);break;
        case 'umbra':if(e.first)hint('✦ '+Vault.eclipses[Vault.family.indexOf(e.k)][0],1.18);break;
        case 'supercast':if(e.first)hint((e.evolved?e.a.title:e.a.name)+' · 已发动',1.5);break;
        case 'legendary':if(e.first)hint('传说 · '+e.name,1.5);break;
        case 'carapace':hint(e.armor.name+' · 弱'+e.armor.weak,3);break;
        case 'unseal':hint('破甲 · 4.5 秒内增伤 55%',2);break;
        case 'retinue':hint('甲壳召来两名疾行者');break;
        case 'fracture':hint('残甲碎裂 · 集火首领',1.8);break;
        case 'inscribe':if(game.sigil.count===1&&game.wave!==1)hint(game.sigil.name+' · '+e.action,1.4);break;
        case 'squad':{const a=F.types[e.k];hint(a.name+' · 弱'+F.glyph(e.k)+'（'+F.weapons[a.weak]+'克制破阵）',3.0);break}
        case 'vcoreStart':{const a=F.types[e.k];hint(a.name+'战术核蓄力 · 防线自动集火破核（弱'+F.glyph(e.k)+'）',2.2);tone(420,560,.11,.035,'triangle');break}
        case 'shatter':{
          const amp=e.amp||55,refund=2+(game.tactics?.mods?.breakCd||0);
          hint(e.vanguard?'破核 · 连线封锁 5 秒 · 易伤 '+amp+'% · 冷却−'+refund+'s':'破阵 · 首领增伤 '+amp+'% 持续 4 秒 · 冷却−'+refund+'s',2.2);break
        }
        case 'wardRefill':hint('✦ 破核满 3 次 · 潮盾充能 +1（可用 ×'+e.charges+'）',2.4);chime([523,659,784,1046]);break;
        case 'disrupt':hint(F.types[e.k].name+' · 连线封锁 3 秒 · 冷却−'+(2+(game.tactics?.mods?.breakCd||0))+'s',1.7);break;
        case 'decision':chime([440,554,659]);break;
        case 'decided':announce('✦ 抉择 · '+e.item.name,1.7);hint(e.item.name+'：'+e.item.short,2.8);break;
        case 'edict':hint((e.vanguard?F.types[e.k].name+' · ':'')+F.types[e.k].move+' · '+F.types[e.k].spell,2.4);break;
        case 'resound':if(game.chimes===1)hint('套装共鸣 · '+SKILLS[e.k].name,1.45);break;
        case 'champion':if(game.wave<=3&&game.wave>1)hint(Voyage.T.mutants[e.id].name+' · '+Voyage.T.mutants[e.id].desc,1.9);break;
        case 'duet':hint(e.q.name+' · '+e.summary,1.85);break;
        case 'blossom':hint('复苏花 · 防线重生',1.65);chime([466,622,932]);break;
        case 'kingShift':hint(e.phase===2?'第二阶段 · 援军登岸':'第三阶段 · 冲击加速',1.75);chime([311,233,156]);break;
        case 'legend':if(game.shots===8)hint('传说 · '+game.watch.legend.map(i=>Voyage.W.legends[i][0]).join(' / '),1.8);break;
        case 'relic':hint('✦ '+Voyage.A.data[e.k].relic[0],1.42);chime([554,831,1108]);break;
        case 'finisher':if(e.first)hint((e.mix?'混搭 · '+Harbor.D.by[e.k].combo:'终潮 · '+Harbor.D.by[e.k].name),1.65);break;
        case 'command':
          if(e.timed){hint('✦ 时机技 · '+Voyage.crew[e.id].name+' '+Voyage.commands[e.id].name+'（效果 +'+(e.ampPct||25)+'% · 冷却−'+(e.cdRefund||4)+'s）',2.1);chime([440,659,880,1175])}
          else{hint(Voyage.crew[e.id].name+' · '+Voyage.commands[e.id].name,1.5);chime([392,587,784])}
          break;
        case 'fusion':announce('✧ 融合 · '+Voyage.fusions[e.id].name,1.65);chime([554,740,932,1108]);break;
        case 'guard':hint('金盾护卫为首领减伤 72% · 防线优先自动转火护卫',3.0);break;
        case 'cache':hint('首领宝箱 × '+game.boxes.length+'　·　战后开启',1.9);chime([659,880]);break;
        case 'wave':
          if(e.wave===11||e.wave===1&&game.lap)stageList();
          if(e.wave===3&&game.leader>=0)hint(game.autoCaptain?'队长技自动释放 · 点上方可切换':'点下方头像释放'+Voyage.commands[game.leader].name,3);
          if(e.wave===3&&game.sky)hint(game.sky.name+' · '+game.sky.label+' +35% / '+game.sky.weakLabel+' −25%',2.5);
          if(e.wave===5&&game.hunt&&!game.tier)hint(Voyage.hunts[game.area].tip,4);
          announce('<span>WAVE '+format(game.turn)+'</span>'+e.title,1.45);
          if(e.wave===1)hint(game.floor?game.weather.name+' · '+game.weather.plus+' · '+game.weather.minus:game.trial?'回潮试炼 · 参照第 '+(game.trialArea+1)+' 关':game.lap?'第 '+(game.lap+1)+' 轮 · 生命倍率 ×'+game.scale.toFixed(2):game.event==='king'?'世界首领 · '+Voyage.W.realms[game.chapter].name:game.event?'无尽尸潮 · 暂停可撤离结算':game.chapter?Voyage.X.charts[game.chapter].trait+' · '+game.mission.name:game.mission.name+' · 防线智能自动索敌，点击目标可手控集火',3.2);
          if(e.wave===2)hint(game.contract?.mods?.zeroInitWard?'雾笛自动释放 · 潮盾封印生效（初始 0 次），破核/破甲每满 3 次自动充能 +1':'雾笛自动释放 · 潮盾初始 1 次，破核/破甲每满 3 次回充 +1',2.9);
          if(e.wave===1+game.waves.findIndex(w=>w.groups.some(g=>g.includes('k'))))hint('晶甲卫现身 · 鸣笛击碎晶甲',3.2);
          tone(e.wave===10||e.wave===15||game.hunt&&e.wave===5?103:172,83,.65,.07,'triangle');break;
        case 'clear':announce('第 '+game.turn+' 波已击退',.78);chime([392,523]);break;
        case 'lock':tone(670,820,.08,.03);break;
        case 'supply':chime([523,659,784]);break;
        case 'evolve':{const a=Voyage.evolutions[e.id];announce((a.base?'✦ 终极进化 · ':'★ 进化 · ')+a.name,1.9);chime(a.base?[523,659,784,1046,1318]:[523,784,1046]);break}
        case 'windup':tone(238,390,.33);break;
        case 'interrupt':announce('冲击已打断',.95);chime();break;
        case 'shelter':hint('潮盾展开 · 防线免伤 '+(e.dur||game.wardTotal||3.5)+' 秒'+(e.charges?'（剩余 ×'+e.charges+'）':''),1.8);chime([392,523,784,1046]);break;
        case 'rescue':announce('应急电源已启动',1.2);break;
        case 'anger':if(!game.boss?.monarch)announce(game.bossName+'狂暴',1.5);tone(180,47,.8,.12,'triangle');break;
      }
    }
    game.events.length=0
  }
  function tick(dt){
    consume();art.draw(game,dt,dt/rate);FogportVisual.frame(game,dt,dt/rate,art.frozen);hud();
    if(game.status==='deciding')decisions();else if(game.status==='choosing')choices();else if(game.status!=='playing')end()
  }
  function syncCaptain(){
    const b=$('autoCaptain'),forced=!!game.tactics?.mods?.forceManualCaptain;
    b.hidden=game.leader<0;b.setAttribute('aria-pressed',String(!forced&&game.autoCaptain));
    b.innerHTML=icon(forced?'lock':'crown')+(forced?'强制手动':game.autoCaptain?'自动':'手动');
    b.title=forced?'已签「前线统帅」：本局强制手动释放队长技（时机技 +50% · 冷却−6s）':game.autoCaptain?'队长自动 · 切换为手动':'队长手动 · 切换为自动';
    b.setAttribute('aria-label',b.title)
  }
  $('autoCaptain').onclick=()=>{
    if(!game||modal||game.leader<0||game.status!=='playing')return;
    if(game.tactics?.mods?.forceManualCaptain){
      tone(200,160,.09,.035,'triangle');
      hint('已签「前线统帅」：本局强制手动释放队长技（按 Q 或点头像）',2.2);return
    }
    stats.autoCaptain=game.autoCaptain=!game.autoCaptain;syncCaptain();save();
    hint((game.autoCaptain?'队长技自动释放':'队长技手动 · 点头像或按 Q')+(state.ok?'':' · 当前设置未保存'),1.7)
  };
  function command(){if(game&&!modal&&game.command(true))tick(0)}
  $('command').onclick=command;
  function shelter(){if(game&&!modal&&game.shelter())tick(0)}
  $('start').onclick=()=>{arm();camp.open()};$('manual').onclick=showBook;
  // 图谱是索引。操作都进入实际拥有装备、技能或英雄的面板。
  function catalog(section=0,index=0){
    arm();overlay('libraryPanel',head('整备图谱','<button class="icon-btn" id="leaveLib" aria-label="关闭图谱">'+icon('close')+'</button>')+'<div id="library"></div>');
    $('leaveLib').onclick=close;
    StarLibrary.library($('library'),stats,icon,section,index,(id,i,n)=>{
      const k=Harbor.R.keys[i],term=$('seek').value.trim();
      const actions={
        novaIndex:()=>novaPreview(Harbor.N.list.find(f=>term&&(f.name.includes(term)||f.title.includes(term)))?.i??Math.max(0,Harbor.N.list.findIndex(f=>f.pair.includes(k))),!!term&&(term.includes('进化')||Harbor.N.list.some(a=>a.title.includes(term)))),
        pathTrial:()=>pathPreview(false,i,n||6),
        tideHome:()=>tidePreview(i),mixIndex:()=>tidePreview(i,7),
        seeFusion:()=>showBook('fusions'),seeEvo:()=>showBook('evolution'),
        awakenTrial:()=>preview(k),mutateHome:()=>mutationPreview(i),bookSkills:()=>showBook('basic'),trainIndex:()=>camp.open(6),
        bagIndex:()=>camp.open(8),gemIndex:()=>camp.pane(1),rewardIndex:()=>camp.pane(2),runeIndex:()=>camp.sanctum(k),
        idolIndex:()=>{camp.sanctum(k);$('bindIdol')?.closest('section')?.scrollIntoView({block:'center'})},
        forgeHome:()=>{camp.open(7);$('vaultPlans').click()},sealIndex:()=>{camp.open(7);$('vaultSeals').click()},
        coreIndex:()=>camp.open(5),abyssGear:()=>camp.open(11),rosterIndex:()=>camp.open(1),
        trainCrew:()=>{camp.open(1);document.querySelector('[data-study="1"]').click()},
        pairTrial:()=>{const [a,b]=stats.team.length===2?stats.team:[4,5];duetPreview(a,b,Math.min(9,Math.floor(Voyage.progress(stats)/5)))},
        bookCrew:()=>showBook('heroes'),fortIndex:()=>camp.open(2),techIndex:()=>camp.techHome(),
        frontTrial:()=>frontPreview(),bestiary:()=>showBook('enemies'),arenaIndex:()=>camp.open(4),deepIndex:()=>camp.open(11)
      };
      close();actions[id]()
    })
  }
  ['libraryHome','gearHome','seeHero','abyssHome'].forEach((id,i)=>{
    const b=$(id);b.innerHTML=StarLibrary.glyph(['book','gem','team','skull'][i])+'<b>'+b.textContent+'</b>';
    b.onclick=()=>{arm();if(i<2)catalog(i);else camp.open(i===2?1:11)}
  });
  $('novaHome').onclick=()=>novaPreview();
  $('videoOptions').onclick=()=>{overlay('graphics',head('画质与反馈','<button id="exitVideo" class="icon-btn" aria-label="关闭">'+icon('close')+'</button>')+'<div id="gfxBody"></div>');$('exitVideo').onclick=close;graphicSettings($('gfxBody'),fit)};
  $('riftDemo').onclick=()=>tidePreview(4);
  $('speed').onclick=()=>{
    if(!game||modal)return;
    if(!fastAllowed){tone(210,170,.09);hint(fastLockTip,1.8);return}
    rate=rate===1?2:1;syncSpeed();tone(340,600,.09)
  };
  $('pause').onclick=pause;$('horn').onclick=shelter;
  $('field').addEventListener('pointerdown',e=>{
    if(!game||modal||e.button!==0)return;
    const rect=$('field').getBoundingClientRect();
    game.select((e.clientX-rect.left)*480/rect.width,(e.clientY-rect.top)*854/rect.height)
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&modal){
      const controls=[...panel.querySelectorAll('button:not(:disabled)')],i=controls.indexOf(document.activeElement);
      if((i<0||i===0)&&e.shiftKey){e.preventDefault();controls.at(-1)?.focus()}
      else if(!e.shiftKey&&i===controls.length-1){e.preventDefault();controls[0]?.focus()}return
    }
    if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'){
      if(modal==='pathPanel')($('exitNova')||$('exitPath')).click();
      else if(modal==='manual'||modal==='contractsPanel')$('dismiss').click();
      else if(['graphics','libraryPanel','pause','swept','archive','swap','voyages','awakenPanel','crewPanel','duoPanel','frontPanel','forgePanel','mutPanel','alloy'].includes(modal))close();
      else if(!modal&&!$('camp').hidden)home();
      else if(!modal)pause()
    }else if(modal==='decision'&&['1','2'].includes(e.key)){takeDecision(+e.key-1)}
    else if(modal==='choice'&&['1','2','3'].includes(e.key)){takeCard(+e.key-1)}
    else if(e.code==='KeyQ'&&game&&!modal){e.preventDefault();command()}
    else if(e.code==='Space'&&game&&!modal){e.preventDefault();shelter()}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){mixer?.cut();pause()}resetPickFrame=modal==='choice';lastSim=performance.now()});
  const weather=$('weather'),m=weather.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit(){
    weather.width=Math.min(2048,window.innerWidth);weather.height=window.innerHeight;
    const w=[640,window.innerHeight>900?1200:960,1440][AuroraArt.opts.level];
    if($('field').width!==w){$('field').width=w;$('field').height=Math.round(w*854/480)}
    if(game){art.draw(game,0);FogportVisual.frame(game,0,0,art.frozen)}
  }
  window.addEventListener('resize',fit);fit();
  const rain=Array.from({length:174},()=>[Math.random(),Math.random(),Math.random()*.82+.3]);
  function rainframe(t){
    let w=weather.width,h=weather.height;
    m.clearRect(0,0,w,h);
    for(let i=0;i<rain.length;i++){
      let [x,y,v]=rain[i],a=((x*w-t*130*v)%w+w)%w,b=(y*h+t*795*v)%h;
      if(i<134){
        m.strokeStyle='rgba(190,228,253,'+(.12*v)+')';m.lineWidth=v*.85;
        m.beginPath();m.moveTo(a,b);m.lineTo(a-5*v,b+23*v);m.stroke()
      }else{
        let progress=(y+t*(.1+.08*v))%1;
        m.fillStyle='rgba(255,122,49,'+(.8*Math.sin(progress*3.14159))+')';
        m.fillRect(w*(.55+.3*(x-.5)+.05*Math.sin(progress*5+y*10)),h*(.35-.38*progress),1.9*v,2.6*v)
      }
    }
  }
  let lastRain=0;
  function frame(now){
    const real=Math.max(0,(now-lastSim)/1000),delta=Math.min(.12,real);lastSim=now;
    if(modal==='choice'){countdown(resetPickFrame?0:real);resetPickFrame=false;requestAnimationFrame(frame);return}
    if(demo&&(modal==='manual'||modal==='awakenPanel'||modal==='crewPanel'||modal==='duoPanel'||modal==='frontPanel'||modal==='pathPanel'||modal==='mutPanel')){demo(delta)}else if(!modal&&game){
      acc+=delta*rate;
      let elapsed=0;
      while(acc>=1/60&&game.status==='playing'){
        game.update(1/60);elapsed+=1/60;acc-=1/60
      }
      if(elapsed)tick(elapsed);
    }else if(!modal&&!game&&!$('home').hidden&&!reduced&&now-lastRain>32){lastRain=now;rainframe(now/1000)}
    requestAnimationFrame(frame)
  }
  if(inPC){
    if(state.book)document.documentElement.dataset.pc='ready';
    $('diskWarning').hidden=state.ok;
    document.addEventListener('keydown',e=>{if(e.key==='F11'){e.preventDefault();if(!e.repeat)$('full').click()}});
    window.addEventListener('blur',()=>{if(!modal&&game)pause()})
  }
  $('deskSave').onclick=()=>{camp.open();$('archive').click()};
  home();if(!inPC&&location.hash==='#archive')$('deskSave').click();
  requestAnimationFrame(frame)
})();
