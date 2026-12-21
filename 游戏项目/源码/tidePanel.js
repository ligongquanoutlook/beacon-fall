// 试演创建独立战斗。技能、混搭、敌人反应和排行与战役使用相同的战斗事件。
function tideScene(canvas,i,mode=6,profile=null,legend=false){
 const D=Harbor.D,s=D.kits[i],d=Voyage.fresh(),L=Vault,mix=mode===7;
 d.team=[];if(profile){d.paths=profile.paths.slice();d.currents=profile.currents?.slice()||[0,0,0]}
 if(legend)L.wear(d.vault,L.gear(d.vault,4,i,()=>.48,2).id);
 if(mix)for(let slot=0;slot<3;slot++){
   const o=L.gear(d.vault,1,slot===2?s.pair:i,()=>.28,slot);L.wear(d.vault,o.id)
 }
 const g=new Harbor.Game(513,true,0,d,{preview:true}),art=HarborArt.init(canvas);
 g.foes=[];g.events=[];g.index=1;g.nextGroup=90;g.wave=13;g.night=true;g.hp-=45;
 g.spawnGroup('wwwwwwrw');g.spawnGroup('wwtwwww');
 const pts=[[238,463],[144,393],[320,357],[192,298],[262,354],[110,324],[376,435],[68,417],
  [356,268],[238,253],[142,244],[406,322],[88,254],[271,415],[189,406]];
 g.foes.forEach((z,j)=>{
   z.x=z.base=pts[j][0];z.y=i===3?221+(pts[j][1]-241)*1.54:241+(pts[j][1]-241)*.74;z.since=1;z.speed*=.17;
   z.hp=z.max=j===0?940:j===1||j===2?710:(j%4===0||j===7?37:250);
   if([9,11,12].includes(j)&&z.kind==='w'){z.breed=[9,11,12].indexOf(j);z.crust=z.breed===0}
 });
 const k=s.k;
 g.locked=g.foes[i===4?4:0].id;
 if(!mix)g.skills[k]=mode;
 g.frostCD=.28;g.timers.meteor=.56;g.timers.rift=.28;g.droneCD=[.24,.58,9,9];
 g.shots=!mix&&k==='arc'&&mode<3?2:1;g.surge.strikes=11;
 g.left=mix||k==='arc'?.08:90;
 art.draw(g,0);
 function step(dt,sound){
    if(!mix&&k==='siren'&&g.clock>=.21)g.autoHorn=true;
    g.update(dt);
    if(g.shots>=2)g.left=90;
    for(const e of g.events){art.event(e,g);sound(e,g)}
    g.events.length=0
 }
 return {g,art,step}
}
function tideShow(root,icon,d,index,stage,sound,gear,commit){
 const D=Harbor.D,L=Vault,$=id=>root.querySelector('#'+id);
 let i=index,mode=stage,scene,confirm=false,hold=false,slow=false,acc=0,message='';
 const reset=()=>{scene=tideScene($('morphCanvas'),i,mode,d);acc=0};
 function render(){
   const s=D.kits[i],a=L.M.data[i],mix=mode===7,current=D.mixed(L.pieces(d.vault)),ready=current===s;
   const list=D.assemble(d.vault,s),missing=list.filter(o=>!o).length;
   const other=list.find(o=>o?.school===s.pair);
   const pair=other?other.slot:list.findIndex(o=>!o);
   const name=mix?s.combo:mode===6?s.name:Harbor.SKILLS[s.k].name;
   const activate=mode===6?'局内升到 6 级':mix?'主攻每命中 12 次':'局内 5 级';
   const note=mode===6?s.desc+(s.k==='arc'?' 触发间隔 2.4 秒。':s.k==='drone'?' 触发间隔 2.2 秒。':''):mix?s.bonus:Harbor.SKILLS[s.k].desc[4];
   root.classList.add('finalView');root.style.setProperty('--tone',a.color);
   root.innerHTML=`<div class="mutMain">
     <div class="mutTabs">${L.M.data.map((item,n)=>`<button data-tide="${n}" style="--t:${item.color}" aria-pressed="${i===n}">${StarLibrary.glyph(D.kits[n].k,i===n&&mode<7?mode:0)}<span>${item.short}</span>${current?.i===n?'<i></i>':''}</button>`).join('')}</div>
     <div class="mutScene${i===3?' airView':''}"><canvas width="720" height="1281" id="morphCanvas"></canvas>
      <div class="mutLabel"><b>${name}</b><span id="tideCount">蓄势中</span></div>
      <div class="mutTrack"><i id="mutTime"></i></div></div>
     <div class="mutControls"><button id="replayTide">${icon('again')}重播</button><button id="slowTide" aria-pressed="${slow}">0.5× 慢放</button><button id="stopTide">暂停</button></div>
    </div><div class="mutAside">
     <div class="mutHead"><b>${a.short} · 战术试演</b><small>试演不消耗材料</small></div>
     <div class="mutModes finalModes">${['5 级','6 级终潮','混搭套装'].map((t,j)=>`<button data-try="${5+j}" aria-pressed="${mode===5+j}">${t}</button>`).join('')}</div>
     <section class="mutText"><div><b>${name}</b><strong>${activate}</strong></div><p>${note}</p></section>
     <div class="mutHead"><b>${s.combo}</b><strong>${ready?'已穿戴':missing?'还缺 '+missing+' 件':'可穿戴'}</strong></div>
     <div class="mutKit comboKit">${list.map((o,n)=>`<span style="--q:${o?Voyage.grades[o.q].color:'#83a2b1'}"><b>${o?L.title(o):L.titles[n===pair?s.pair:i]+L.slots[n]}</b><small>${o?Voyage.grades[o.q].name+' +'+o.rank:'未获得'}</small></span>`).join('')}</div>
     <p class="mutRoute" role="status">${message||(confirm?'将替换当前三件装备。保留原槽位宝石，原装备回背包。':D.label(s,L)+' · '+(mix?'任意品质均可触发。':s.bonus))}</p>
     <div class="mutFoot"><button id="inspectTide">${confirm?'取消':icon('box')+'装备宝石'}</button>
     <button id="useTide" class="primary">${confirm?'确认穿戴':mode!==7?'试演混搭':ready?'试演终潮':missing?'查看缺少部位':'预览换装'}</button></div>
    </div>`;
   root.querySelectorAll('[data-tide],[data-try]').forEach(b=>b.onclick=()=>{
     if(b.dataset.tide)i=+b.dataset.tide;else mode=+b.dataset.try;
     confirm=hold=false;message='';render()
   });
   $('replayTide').onclick=()=>{reset();hold=false;$('stopTide').textContent='暂停'};
   $('slowTide').onclick=e=>{slow=!slow;e.currentTarget.setAttribute('aria-pressed',slow)};
   $('stopTide').onclick=e=>{hold=!hold;e.currentTarget.textContent=hold?'继续':'暂停'};
   $('inspectTide').onclick=()=>{if(confirm){confirm=hold=false;render()}else gear(i)};
   $('useTide').onclick=()=>{
     hold=false;message='';
     if(confirm){
       const check=D.assemble(d.vault,s);
       if(!check.every((o,n)=>o&&o.id===list[n]?.id)){message='装备已变动，请重新选择。'}
       else message=commit(check.map(o=>o.id))?'已穿戴 · '+s.combo:'未能保存，请核对存档。';
       confirm=false
     }else if(mode!==7)mode=7;
     else if(ready)mode=6;
     else if(missing){
       const n=list.findIndex(o=>!o),k=n===pair?s.pair:i;
       message='缺少'+L.titles[k]+L.slots[n]+' · 第 '+(k+1)+' 关起每隔 6 关掉落，三星可扫荡。'
     }else confirm=true;
     render()
   };
   reset()
 }
 render();
 return dt=>{
    if(hold)return;
    const length=3.35;if(scene.g.clock>=length)reset();
    acc+=dt*(slow?.5:1);const n=Math.floor(acc*60+.000001);acc-=n/60;
    for(let j=0;j<n;j++)scene.step(1/60,sound);
    const {g,art}=scene;art.draw(g,n/60);
    const amount=g.dealt[mode===7?'mix':D.kits[i].k]||0;
    const tag=$('tideCount'),word=i===3&&g.airLog?'空袭 '+g.airLog.hits+'击 · '+g.airLog.damage:amount?(mode===7?'混搭伤害 ':'技能伤害 ')+amount:'蓄势中';
    if(tag.textContent!==word)tag.textContent=word;
    $('mutTime').style.transform='scaleX('+Math.min(1,g.clock/length)+')'
 }
}

// 排名只取战斗内累积的有效数值。同一次命中不再叠加异变的明细。
function fightReport(game,icon,sort='damage'){
 const {rows,total}=Harbor.D.table(game);
 const names={damage:'伤害',boss:'对首领',kills:'击退',time:'控制'},s=game.surge;
 const identity={
   main:['主攻击','#ffd682','mark'],post:['脉冲塔','#85efff','gear'],front:['击破潮核','#7df5df','shield'],
   mix:[s.mix?.combo,'#ffc475','star'],pop:['胀爆余波','#ff875b','burst'],
   hero:[Voyage.commands[game.leader]?.name,Voyage.crew[game.leader]?.color,'crown'],
   bond:[game.pact.team?.name,'#ffe783','team']
 };
 const format=n=>Math.round(n).toLocaleString('zh-CN');
 const valid=rows.filter(a=>a[sort]>0).sort((a,b)=>b[sort]-a[sort]||b.damage-a.damage);
 const sum=valid.reduce((n,a)=>n+a[sort],0);
 const value=n=>sort==='time'?(n<.05&&n>0?'＜0.1':n.toFixed(1))+' 秒':format(n);
 const coreKeys=new Set(['meteor','arc','frost','drone','rift','siren','storm','shard','fire','collapse','horn']);
 const bucketMeta=[
   {id:'core',label:'核心流派',color:'#72f2de',val:0},
   {id:'fusion',label:'双系融合',color:'#ffbe6b',val:0},
   {id:'defense',label:'主炮防线',color:'#8ad4ff',val:0},
   {id:'crew',label:'英雄羁绊',color:'#ff9c82',val:0}
 ];
 for(const a of valid){
   const v=a[sort];
   if(coreKeys.has(a.k))bucketMeta[0].val+=v;
   else if(Object.hasOwn(Voyage.fusions,a.k)||Object.hasOwn(Harbor.N.by,a.k)||a.k==='mix')bucketMeta[1].val+=v;
   else if(a.k==='hero'||a.k==='bond')bucketMeta[3].val+=v;
   else bucketMeta[2].val+=v;
 }
 const bucketsHtml=sum>0?`<div class="rankBuckets">
   <div class="bucketBar">${bucketMeta.filter(b=>b.val>0).map(b=>`<i style="width:${(b.val/sum*100).toFixed(2)}%;background:${b.color}"></i>`).join('')}</div>
   <div class="bucketGrid">${bucketMeta.map(b=>{
     const p=sum?b.val/sum*100:0;
     return `<div class="bucketCell${b.val?'':' dim'}" style="--bc:${b.color}"><span><i></i>${b.label}</span><b>${value(b.val)} <small>${p>0&&p<.1?'＜0.1':p.toFixed(0)}%</small></b></div>`
   }).join('')}</div>
 </div>`:'';
 const top=valid.map((a,i)=>{
   const skill=Harbor.SKILLS[a.k]||Voyage.fusions[a.k]||Harbor.N.by[a.k];
   const [title,tone,glyph]=identity[a.k]||[skill?.name,skill?.color,skill?.icon];
   const n=a[sort],portion=n/sum*100;
   return `<div class="rankRow" style="--hue:${tone}" data-source="${a.k}" data-n="${n}">
    <i>${i+1}</i><span>${icon(glyph||'bolt')}${title||'协同攻击'}</span><b>${value(n)}</b><em>${portion<.05?'＜0.1':+portion.toFixed(1)}%</em>
    <u><i style="width:${Math.max(.6,n/valid[0][sort]*100)}%"></i></u>
   </div>`
 }).join('');
 const details=rows.filter(a=>a.repair||a.shield).map(a=>
   (identity[a.k]?.[0]||Harbor.SKILLS[a.k]?.name||'支援')+'　'+[a.repair?'修复 '+a.repair:'',a.shield?'护盾 +'+a.shield:''].filter(Boolean).join(' · '));
 if(game.markBonus>0)details.push('曙光标记　增伤 '+format(game.markBonus)+'（已计入各项伤害）');
 if(game.pact.healed||game.pact.shielded)details.push(game.pact.team.name+'　'+[game.pact.healed?'修复 '+game.pact.healed:'',game.pact.shielded?'护盾 +'+game.pact.shielded:''].filter(Boolean).join(' · '));
 const first=sort==='time'?'冻结、眩晕与冰缓按敌人累计，同一目标同一时刻只计一次。':sort==='kills'?'按最后一击归属统计，排除自行引爆的敌人。':sort==='boss'?'只统计首领实际损失的生命值。':'按实际扣血统计，异变与终潮伤害计入对应技能。';
 return `<section class="rankBoard" data-view="${sort}">
   <header><span>${icon('trophy')}战斗排行</span><b>每秒伤害 ${format(total/Math.max(.01,game.clock))}</b></header>
   <div class="rankTabs">${Object.entries(names).map(([k,n])=>`<button data-chart="${k}" aria-pressed="${sort===k}">${n}</button>`).join('')}</div>
   <div class="rankHead"><span>${sort==='time'?'控制时长':names[sort]+'合计'}</span><b>${value(sum)}</b><small>占比</small></div>
   ${bucketsHtml}
   ${top||'<div class="noRanks">'+(sort==='boss'?'尚未对首领造成伤害':sort==='time'?'暂无控制记录':'等待交战')+'</div>'}
   <p>${first}</p>
   ${details.length?'<div class="aid">'+details.join('<br>')+'</div>':''}
  </section>`
}
