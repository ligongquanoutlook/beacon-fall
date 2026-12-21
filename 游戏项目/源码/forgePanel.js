// 营地装备工坊。所有价格、锁定与可穿戴状态从实物和方案实时计算。
function createForgePanel({d,icon,people,locker,save,beep,state,open,overlay,close,paint}){
 const L=Vault,J=L.J,V=Voyage,$=s=>document.getElementById(s);
 let site=0,tab='',item=0,aim='',slot=0,ask='',picked=0,message='';
 const on=(s,fn)=>{if($(s))$(s).onclick=()=>{if($(s))fn()}};
 const off=b=>b?'disabled':'';
 const info=(i,r)=>'<span class="forgeStat"><b>'+i+'</b>'+r+'</span>';
 function mark(i,n=''){
   const a=J.perks[i];return `<i class="sealGem" style="--tone:${a.color}">${icon(a.icon)}${n?'<em>'+n+'</em>':''}</i>`
 }
 function show(page,zone,value){
   tab=page;site=zone;item=value||0;aim='';ask=message='';slot=0;
   picked=value??Math.floor(zone/5);
   if(page==='temper'&&d.vault.refit)item=d.vault.refit.id;
   render()
 }
 function put(action,success){
   const before=state.ok?JSON.stringify(d):null;
   if(!action()){message='当前条件不满足，请检查装备和材料。';render();return}
   save();beep();ask='';if(tab!=='temper'||d.vault.refit)aim='';
   if(before&&!state.ok){Object.assign(d,JSON.parse(before));message='存档写入失败，已撤回本次操作。请核对其他游戏窗口。'}
   else message=success+(state.ok?'':' · 请导出进度');
   const area=$('page'),y=area.scrollTop,list=$('gearScroll')?.scrollTop||0;
   paint();area.scrollTop=y;if($('gearScroll'))$('gearScroll').scrollTop=list;
   render()
 }
 function render(){
   const wash=tab==='temper';
   overlay('forgePanel',`<div class="modalhead"><h2 id="sheetTitle">${wash?'装备洗练':'流派工坊'}</h2><button id="forgeExit" class="icon-btn" aria-label="关闭">${icon('close')}</button></div>
     ${wash?'':`<div class="forgeNav"><button id="toPlans" aria-pressed="${tab==='plans'}">${icon('team')}流派预设</button><button id="toSeals" aria-pressed="${tab==='seals'}">${icon('crown')}首领战印</button><button id="toGear">${icon('box')}${d.vault.refit?'洗练待选':'装备洗练'}</button></div>`}
     <div id="forgeBody"></div><div class="forgeMessage" role="status">${message}</div>`);
   on('forgeExit',close);
   on('toPlans',()=>show('plans',site));on('toSeals',()=>show('seals',site));
   on('toGear',()=>{open(d.vault.bag.length?8:7,site);if(d.vault.refit)$('reforge')?.click()});
   if(wash)temper();else if(tab==='plans')presets();else seals()
 }
 function temper(){
   const v=d.vault,o=L.locate(v,item);if(!o){close();return}
   const q=V.grades[o.q],next=v.refit;
   if(aim&&!J.canAim(o,aim))aim='';
   const fee=J.fee(v,o,aim),frozen=o.lines.filter((_,i)=>J.pin(o,i)).length;
   const trait=([key,value])=>L.labels[key]+' +'+(value+o.rank)+'%';
   const list=o.lines.map(([key,value],i)=>{
     const pinned=J.pin(o,i),r=next?.lines[i];
     const start=(i?1:4)+o.q*2+o.rank;
     const label=next?(pinned?'锁定':r[0]===key?(r[1]>value?'提升':'降低'):'变更'):pinned?'已锁定':'锁定';
     return `<div class="affixLine ${pinned?'held':''}"><span><small>${i?'副词条 '+i:'主词条 · 流派固定'}</small><b>${trait(o.lines[i])}</b></span>
       ${next?`<span class="rollTo">${icon('chev')}<b class="${label==='降低'?'lower':''}">${pinned?'保留原值':trait(r)}</b></span><em>${label}</em>`:`<small>${start}–${start+3}%</small>
         <button data-pin="${i}" aria-pressed="${pinned}" ${off(!pinned&&frozen>=o.lines.length-1)}>${icon('lock')}${label}</button>`}
     </div>`
   }).join('');
   const choices=['',...J.options].map(k=>`<button data-aim="${k}" aria-pressed="${k===aim}" ${off(k&&!J.canAim(o,k))}>${k==='boss'?'首领增伤':k?L.labels[k]:'随机'}</button>`).join('');
   $('forgeBody').innerHTML=`<div class="forgeHero" style="--tone:${q.color}">${locker.gearArt(o)}<div><small>${q.name} · 编号 ${o.id}　精炼 +${o.rank}</small><b>${L.title(o)}</b></div><strong>${icon('dust')}${d.dust} 星砂</strong></div>
    <div class="forgeRow"><b>${next?'原词条　 →　 新词条':'保留喜欢的词条'}</b><small>${next?next.cost?'已消耗 '+next.cost+' 星砂':'首次免费': '锁定 '+frozen+' / '+(o.lines.length-1)}</small></div>
    <div class="rollLines">${list}</div>
    ${next?`<p>精炼、宝石与套装保持不变。${next.cost?'保留原词条也会消耗本次星砂。':'本次免费，任选一组词条。'}</p>
       <div class="forgeOps"><button id="keepOld">保留原词条</button><button id="acceptNew" class="primary">采用新词条</button></div>`:
       `${o.lines.length>1?`<div class="forgeRow"><b>洗练方向</b><small>定向 · 首个未锁副词条</small></div><div class="forgeKinds">${choices}</div>`:''}
       <p>${o.lines.length===1?'主词条仅重洗数值，稀有及以上可定向洗练副词条。':'锁定的词条保留原值。'+(v.tried?'每锁一条多用 2 星砂，定向多用 6 星砂。':'首次洗练免费，锁定和定向也免费。')}洗练后可选择新旧词条。${J.used(v,o.id)?'预设会跟随这件装备更新。':''}</p>
       <button id="wash" class="primary" ${off(d.dust<fee)}>${icon('again')}${!fee?'首次免费洗练':d.dust<fee?'还差 '+(fee-d.dust)+' 星砂':'洗练 · '+fee+' 星砂'}</button>`}
    <details class="forgeHelp"><summary>穿透与冰冻强化</summary><p>火焰穿透抵消铁衣、余烬祭司和余烬城区首领的 58% 火抗。雷电穿透抵消晶甲卫的电抗。每 1% 穿透抵消 1 个百分点，最多抵消全部抗性。冰冻强化延长冰潮减速和冻结时间。</p></details>`;
   $('forgeBody').querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>put(()=>J.toggle(v,o,+b.dataset.pin),''));
   $('forgeBody').querySelectorAll('[data-aim]').forEach(b=>b.onclick=()=>{aim=b.dataset.aim;message='';render()});
   on('wash',()=>put(()=>L.reroll(d,o,aim),''));
   on('keepOld',()=>put(()=>J.finish(v,item,false),'保留了原词条'));
   on('acceptNew',()=>put(()=>J.finish(v,item,true),'已采用新词条'))
 }
 const names=p=>p.team.map(i=>V.crew[i].name).join(' · ')||'自动守卫';
 function summary(p){
   const seal=J.seal(d,p.seal);
   const kit=p.worn.map((id,i)=>{
     const a=L.locate(d.vault,id),j=p.socket[i];
     return `<span style="--tone:${a?V.grades[a.q].color:'#92abb9'}">${a?locker.gearArt(a):locker.art(i,'#6c929f')}<b>${a?L.title(a):L.slots[i]+'空位'}</b><small>${j<0?'无宝石':L.gemName(j)}</small></span>`
   }).join('');
   const view={...d.vault,keepsake:p.keepsake,worn:p.worn,socket:p.socket},s=L.buffs(view,V.fusions).stats;
   const mixed=Harbor.D.mixed(L.pieces(view)),traits=L.M.read(view).filter(a=>a.tier).map(a=>(a.awakened?L.M.forms[a.i].name:a.name)+' · '+L.M.tiers[a.tier]+(a.gold?' ✦觉醒':'')).join('　');
   const K=V.K,tacLine=p.tactics?(K.isDirected(p.tactics)?'定向 · '+K.meta[p.tactics.primary].name+'＋'+K.meta[p.tactics.secondary].name:'自由 · 六系全开'):'沿用当前定向';
   return `<div class="forgeHero"><div class="planCrew">${p.team.map(people).join('')||icon('shield')}</div><div><b>${names(p)}</b><small>${V.mods[p.mod].name} · ${V.towers[p.tower].name}塔</small></div>${seal?mark(seal.id,seal.rank):''}</div>
     <div class="planKit">${kit}</div>
     <div class="forgeTray">${info('火穿',s.pyro+'%')}${info('雷穿',s.volt+'%')}${info('冰控',s.chill+'%')}${info('首领',s.boss+'%')}</div>
     <p>战术核心 · ${tacLine}<br>${mixed?'混搭 · '+mixed.combo+'<br>':''}${p.keepsake!==undefined?'遗珍 · '+V.B.item(d,p.keepsake).name+'<br>':''}${traits?traits+'<br>':''}${Harbor.R.keys.map(k=>Harbor.R.name(p,k)).join(' · ')}<br>${seal?seal.name+' '+seal.rank+' 阶':'未佩戴战印'} · ${p.runes.filter(Boolean).length} 枚符文 · ${p.relic===-1?'无神器':V.A.data[L.family[p.relic]].relic[0]}</p>`
 }
 function presets(){
   const v=d.vault,list=J.plans(v),p=list[slot],now=J.snapshot(d,'当前');
   const form=ask==='write',same=J.active(d,p);
   const tabs=list.map((r,i)=>`<button data-plan="${i}" aria-pressed="${i===slot}"><small>0${i+1}　${J.active(d,r)?'生效':r?'已存':'空位'}</small><b>${r?.name||J.names[i]}</b></button>`).join('');
   $('forgeBody').innerHTML=`<div class="planTabs">${tabs}</div>
     <div class="forgeRow"><b>${form||!p?'当前配置':p.name}</b><small>${form?'存入方案 0'+(slot+1):!p?'未保存':same?'已在使用':'方案 0'+(slot+1)}</small></div>
     ${summary(form||!p?now:p)}
     ${form?`<label class="planInput">预设名称<input id="planName" maxlength="12" value="${p?.name||J.names[slot]}" autocomplete="off"></label>
          <div class="forgeOps"><button id="planBack">取消</button><button id="savePlan" class="primary">${p?'确认覆盖':'确认保存'}</button></div>`:
       ask==='erase'?`<p>移除「${p.name}」后，当前穿戴保持不变，专属此方案的装备和宝石将解除预留。</p>
          <div class="forgeOps"><button id="planBack">取消</button><button id="removePlan" class="primary">确认移除</button></div>`:
       `<div class="forgeOps">${p?'<button id="erasePlan" aria-label="移除方案">移除</button>':''}
          <button id="writePlan" class="${!p?'primary':''}">${p?'存入当前':'保存当前配置'}</button>
          ${p?`<button id="usePlan" class="primary" ${off(same)}>${same?'正在使用':'一键切换'}</button>`:''}</div>`}
      <p>预设保存编队、英雄专属、核心、塔型、战术定向、装备、宝石、流派、符文、神器、遗珍和战印。各套可共用装备。预留的装备和宝石受分解与合成保护。</p>`;
   for(const el of $('forgeBody').querySelectorAll('[data-plan]'))el.onclick=()=>{slot=+el.dataset.plan;ask=message='';render()};
   const action=a=>{ask=a;message='';render()};
   on('writePlan',()=>action('write'));on('planBack',()=>action(''));on('erasePlan',()=>action('erase'));
   on('removePlan',()=>put(()=>J.erase(v,slot),'预设已移除'));
   on('savePlan',()=>{
     const name=$('planName').value.trim();
     if(!J.recordName(name)){$('panel').querySelector('.forgeMessage').textContent='请填写 1–12 个汉字、字母或数字。';return}
     put(()=>J.record(d,slot,name),'已保存「'+name+'」')
   });
   on('usePlan',()=>put(()=>J.apply(d,slot),'已切换至「'+p.name+'」'))
 }
 function seals(){
   const v=d.vault,s=J.seal(d,picked),m=V.route[s.area],current=v.seal===picked;
   const cards=J.perks.map((a,i)=>{
     const x=J.seal(d,i);
     return `<button data-seal="${i}" style="--tone:${a.color}" aria-pressed="${i===picked}">${mark(i,x.rank)}<span>${a.name}</span><small>${v.seal===i?'已佩戴':x.rank?x.rank+' 阶':(a.area+1)+' 关'}</small></button>`
   }).join('');
   const total=J.perks.filter((_,i)=>J.seal(d,i).rank).length;
   $('forgeBody').innerHTML=`<div class="forgeRow"><b>战印图鉴　${total} / 10</b><small>${J.seal(d)?.name||'独立槽 · 未佩戴'}</small></div><div class="sealGrid">${cards}</div>
      <section class="sealDetail" style="--tone:${s.color}"><div class="forgeHero">${mark(picked,s.rank)}<div><small>第 ${s.area+1} 关 · ${m.name}</small><b>${s.name}</b></div><strong>${s.rank?s.rank+' 阶':'未获得'}</strong></div>
      <div class="sealProgress"><i style="width:${Math.min(100,s.n/(s.next||10)*100)}%"></i></div><div class="forgeRow"><b>${s.next?'印记 '+s.n+' / '+s.next:'已满阶'}</b><small>${m.final}</small></div>
      <p>${s.desc(s.rank||1)}</p>${s.next&&s.rank?'<small>下一阶 · '+s.desc(s.rank+1)+'</small>':''}</section>
      <div class="forgeOps"><button id="huntSeal">前往第 ${s.area+1} 关</button><button id="wearSeal" class="primary" ${off(!s.rank)}>${current?'卸下战印':s.rank?'佩戴战印':'首通解锁'}</button></div>
      <p>每章最后一关的远征箱提供 1 枚印记，三星扫荡同样掉落。本章世界首领每次胜利提供 2 枚。集齐 4、10 枚分别升至二、三阶。战印不占背包。</p>`;
   for(const el of $('forgeBody').querySelectorAll('[data-seal]'))el.onclick=()=>{picked=+el.dataset.seal;message='';render()};
   on('wearSeal',()=>put(()=>J.wear(d,picked),(current?'已卸下':'已佩戴')+s.name));
   on('huntSeal',()=>open(0,s.area))
 }
 return {show}
}
