// 装备、宝石、通关奖励共用一个营地入口。装备图标与切面由 SVG 实时着色。
function createLocker({d,icon,save,beep,toast,state,open,sanctum,mutationPreview,work,overlay,close,paint}){
  const V=Voyage,L=V.lootKit,$=id=>document.getElementById(id);
  const click=(id,fn)=>{if($(id))$(id).onclick=fn};
  const grade=q=>V.grades[q];
  const rarity=o=>o.eclipse?{name:'暗金',color:'#ffad55'}:grade(o.q);
  function setCard(v,o,gemView=false){
    if(!o)return '';
    const {ranks,dark}=L.sets(v),k=L.family[o.school],n=ranks[k],a=L.eclipses[o.school];
    const stages=[[2,'伤害 +8%'],[4,'首领伤害 +12%'],[6,a[0]]];
    const detail=stages.map(([size,label])=>'<span class="'+(n>=size?'active':'')+'">'+size+' 件 · '+label+'</span>').join('');
    return '<div class="setSix" style="--school:'+color(o.school)+'"><b>'+L.titles[o.school]+'共鸣　'+n+'/6</b><small>装备与孔中同系宝石各计 1 件</small><div>'+detail+'</div>'+
     (gemView?'':'<p>'+a[1]+' 穿戴同系暗金或凑齐六件即可激活。'+(dark[k]&&n===6?'两者齐备 · 冷却 5 秒。':dark[k]||n===6?'已激活 · 冷却 8 秒。':'冷却 8 秒，同时激活降至 5 秒。')+'</p>')+'</div>'
  }
  const school=k=>V.X.schools[L.family[k]],color=k=>school(k)[2];
  const talent=o=>o.q<2?'':!o.slot?'开局自带 1 级'+Harbor.SKILLS[L.family[o.school]].name:
    o.slot===1?L.brace[o.school]:school(o.school)[0]+'对首领额外 +18%';
  const vector=[
    '<path d="m3 20 7-12h44l7 12v12L49 43H37l-5-6-5 6H15L3 32Z" fill="#102638"/><path d="M9 20h19v11l-6 6H12L9 29zm46 0H36v11l6 6h10l3-8Z" fill="currentColor" fill-opacity=".68"/><path d="M11 15h42M14 30l6-6m20 6 6-6M3 26H0m64 0h-3"/>',
    '<path d="M20 3h24l7 11-3 29-16 7-16-7-3-29Z" fill="#132835"/><path d="m13 14 19 5 19-5m-35 23 16 5 16-5M21 5l2 10M43 5l-2 10"/><path d="m32 18 9 9-9 10-9-10Z" fill="currentColor" fill-opacity=".6"/>',
    '<path d="M15 3h34v19L32 33 15 22Z" fill="#112538"/><path d="M23 4v17m18-17v17"/><path d="M32 14 49 24v16L32 51 15 40V24Z" fill="#132536"/><path d="m32 20 4 8 9 2-7 6 1 8-7-4-7 4 1-8-7-6 9-2Z" fill="currentColor"/>',
    '<path d="M4 18 17 5h30l13 13L32 49Z" fill="currentColor" fill-opacity=".35"/><path d="m4 18 17 1L32 5l11 14 17-1M17 5l4 14 11 30 11-30 4-14M21 19h22" fill="currentColor" fill-opacity=".56"/><path d="m17 5 4 14 11-14Z" fill="#fff" stroke="none"/>'
  ];
  const art=(slot,col)=>'<i class="jewelArt" style="--metal:'+col+'"><svg viewBox="0 0 64 54" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" fill="none" aria-hidden="true">'+vector[slot]+'</svg></i>';
  const gemArt=k=>{
    const tone=color(Math.floor(k/5)),level=k%5+1;
    const cut=['4,20 16,6 48,6 60,20 32,49','9,12 32,4 55,12 57,32 32,50 7,32','32,3 57,19 52,39 32,51 12,39 7,19','20,3 44,3 57,15 57,37 44,50 20,50 7,37 7,15','32,2 47,9 57,24 51,40 32,52 13,40 7,24 17,9'][k%5].split(' ');
    return '<i class="jewelArt faceted" aria-label="'+L.gemName(k)+'" style="--metal:'+tone+'"><svg viewBox="0 0 64 54" stroke-linejoin="round">'+
      cut.map((a,j)=>'<polygon points="32,26 '+a+' '+cut[(j+1)%cut.length]+'" fill="'+(j%3===0?'#efffff':tone)+'" opacity="'+[.86,.96,.43,.61,.43,.86,.66,.41][j]+'"/>').join('')+
      '<polygon points="'+cut.join(' ')+'" stroke="'+tone+'" stroke-width="2" fill="none"/><polygon points="'+cut.join(' ')+'" transform="translate(16 11) scale(.5)" fill="'+tone+'" stroke="#f0fdff" stroke-width="1.8"/>'+
      (level>=3?'<path fill="white" d="M18 4l2 9 10 3-10 2-2 9-3-9-9-2 9-3Z"/>':'')+'</svg></i>'
  };
  const awake=o=>o.q===4&&o.rank===3;
  // 共三种部件，每系有自己的构件和纹章。颜色分别表达品质和流派。
  const crests=[
    'M32 12Q44 23 42 32Q39 43 28 39Q18 35 24 23L29 27Z',
    'M35 12L20 29H31L27 43L44 23H33Z',
    'M32 12V41M20 19L44 34M20 34L44 19M26 16L32 21L38 16M26 37L32 32L38 37',
    'M32 13L38 24L45 29L44 34L35 30L32 41L29 30L20 34L19 29L26 24Z',
    'M20 28Q28 8 42 19Q50 32 34 39Q25 41 22 34Q20 23 33 21Q45 27 33 33L28 30',
    'M17 26Q25 18 32 26T47 26M17 33Q25 25 32 33T47 33M28 21L32 13L36 21'
  ];
  let artId=0;
  function gearArt(o){
    const q=rarity(o).color,tone=color(o.school),id='relic'+ ++artId;
    const worn=d.vault.worn[o.slot]===o.id,gem=worn?d.vault.socket[o.slot]:-1;
    const metal='url(#'+id+')',lens='url(#'+id+'g)';
    const side=[
     '<path d="M3 15L17 9L58 14L63 20L55 41L38 44L32 35L24 44L10 41L1 23Z" fill="'+metal+'"/><path d="M5 20L28 18L27 30L21 38H12L8 30ZM59 20L36 18L37 30L43 38H52L56 30Z" fill="'+lens+'"/><path d="M10 19L14 15H49L54 18M15 30L20 25M45 30L50 25" stroke="#e9fbff" opacity=".88"/>',
     '<path d="M14 6L31 2L51 6L48 33L43 50H21L16 34Z" fill="'+metal+'"/><path d="M18 14L32 18L46 14L42 38L32 43L22 38Z" fill="'+lens+'"/><path d="M13 13L9 18L17 36L21 30L11 20M51 13L55 18L47 36L43 30L53 20" fill="'+q+'"/><path d="M21 44L32 48L43 44" stroke="#fff3c9"/>',
     '<path d="M12 3H52L47 22L32 40L17 22Z" fill="'+q+'"/><path d="M17 5H28V27L21 20ZM47 5H36V27L43 20Z" fill="#14314b"/><path d="M11 27L31 14L53 27L49 42L32 52L15 42Z" fill="'+metal+'"/><circle cx="32" cy="33" r="14" fill="'+lens+'"/>'
    ][o.slot];
    const special=o.school===2||o.school>=4;
    return '<i class="jewelArt gearCut q'+o.q+(o.eclipse?' eclipseItem':'')+(awake(o)?' soulGem':'')+'" style="--metal:'+q+';--tint:'+tone+'" aria-label="'+L.title(o)+'"><svg viewBox="0 0 64 54" stroke="#061726" stroke-width="1.8" fill="none" aria-hidden="true">'+
      '<defs><linearGradient id="'+id+'" x2=".34" y2="1"><stop stop-color="#fff7e2"/><stop offset=".23" stop-color="'+q+'"/><stop offset=".52" stop-color="#37506d"/><stop offset=".8" stop-color="'+q+'"/><stop offset="1" stop-color="#142032"/></linearGradient><linearGradient id="'+id+'g" x2=".65" y2="1"><stop stop-color="#071224"/><stop offset=".59" stop-color="'+tone+'"/><stop offset="1" stop-color="#233151"/></linearGradient></defs>'+
      side+'<g transform="'+['translate(18 13) scale(.44)','translate(8 7) scale(.75)','translate(8 12) scale(.75)'][o.slot]+'"><circle cx="32" cy="27" r="17" fill="#051a2d" stroke="'+tone+'" stroke-width="2.5"/><path d="'+crests[o.school]+'" stroke="'+(special?tone:'#ffeeda')+'" stroke-width="'+(special?3:1.3)+'" fill="'+(special?'none':tone)+'"/></g></svg>'+
      (gem<0?'':'<span class="insetGem" title="'+L.gemName(gem)+'">'+gemArt(gem)+'</span>')+'</i>'
  }
  function difference(v,o){
    const next={...v,worn:v.worn.slice()};next.worn[o.slot]=o.id;
    const before=L.buffs(v,V.fusions),after=L.buffs(next,V.fusions);
    const rows=Object.keys(after.stats).filter(k=>before.stats[k]!==after.stats[k]).map(k=>{
      const x=before.stats[k],y=after.stats[k];
      return '<span>'+L.labels[k]+' <b>'+x+'% → '+y+'%</b><i class="'+(y>x?'up':'down')+'">'+(y>x?'+':'')+(y-x)+'%</i></span>'
    });
    function names(b){
      const sets=L.family.flatMap((k,i)=>b.counts[k]===3?[L.titles[i]+'三件套']:[]);
      L.family.forEach((k,i)=>{
        if(b.ranks[k]>=4)sets.push(L.titles[i]+'首领增伤 12%');
        if(b.dark[k]||b.ranks[k]===6)sets.push(L.eclipses[i][0]+' · '+(b.dark[k]&&b.ranks[k]===6?5:8)+' 秒')
      });
      const mix=Harbor.D.mixed(b.counts);if(mix)sets.push(mix.combo);
      if(b.open)sets.push('开局'+Harbor.R.short[L.family.indexOf(b.open)]);
      if(b.special)sets.push(L.brace[L.family.indexOf(b.special)]);
      if(b.mark)sets.push(Harbor.R.short[L.family.indexOf(b.mark)]+'首领增伤');
      return sets
    }
    const a=names(before),b=names(after);
    const lost=a.filter(x=>!b.includes(x)),gain=b.filter(x=>!a.includes(x));
    return '<div class="deltaCompare"><strong>换装预览</strong>'+rows.join('')+(lost.length?'<small class="down">失去　'+lost.join(' · ')+'</small>':'')+(gain.length?'<small class="up">获得　'+gain.join(' · ')+'</small>':'')+(!rows.length&&!lost.length&&!gain.length?'<small>基础词条与套装保持不变</small>':'')+'</div>'
  }
  function selectItem(o){chosen=o.id;filter=-1;socket=o.slot}
  function morphButton(v,o){
    const M=L.M,s=M.read(v)[o.school],worn=v.worn.includes(o.id);
    const wornIds=v.worn.slice();wornIds[o.slot]=o.id;
    const fit=worn?s:M.read({...v,worn:wornIds})[o.school];
    const name=fit.awakened?'二次异变':fit.tier?(worn?'生效 · ':'穿上后 · ')+M.tiers[fit.tier]:'尚未激活';
    const guide=fit.tier?M.detail(fit):M.requirements[1];
    return '<button id="morphInspect" style="--tone:'+s.color+'" data-grade="'+(fit.awakened?5:fit.gold?4:fit.tier||1)+'">'+icon(s.icon)+
      '<span><b>'+(fit.awakened?M.forms[s.i].name:s.name)+'　'+name+'</b><small>'+guide+'</small>'+
      (o.q===4?'<em>'+(awake(o)?'✦ 已觉醒 · 每 16 次主攻命中追加一次':'传说觉醒 · 精炼 '+o.rank+'/3')+'</em>':'')+'</span>试演'+icon('play')+'</button>'
  }
  const gold=o=>o.q===4?'<span class="oathWord">✦ '+V.W.legends[o.school][0]+' · 每 8 次主攻，'+V.W.legends[o.school][1]+'。同系仅生效一次。</span>':'';
  const bonus=o=>L.traits(o).concat(talent(o)||[]).map((t,i)=>'<span class="'+(i===o.lines.length?'specialty':'')+'">'+t+'</span>').join('')+gold(o);
  const disabled=b=>b?' disabled':'';
  const owned=(v,i)=>L.locate(v,v.worn[i]);
  const title=o=>L.title(o)+(o.rank?' +'+o.rank:'');
  let pane=0,chosen=0,socket=0,focus=0,gem=-1,site=0,confirm=[],filter=-1;
  function reset(i,showNewest=false){
    const v=d.vault;site=i;pane=!showNewest&&L.claimable(d).length?2:0;chosen=v.bag[0]?.id||0;focus=L.focus(i);
    gem=-1;socket=Math.max(0,v.worn.findIndex(Boolean));filter=-1;confirm=[]
  }
  function refresh(top=false){
    const page=$('page'),pos=page.scrollTop;
    const list=$('gearScroll'),y=list?.scrollTop||0;
    confirm=[];render();page.scrollTop=top?0:pos;
    if($('gearScroll')&&!top)$('gearScroll').scrollTop=y
  }
  function commit(message='',top=false){
    beep();save();refresh(top);
    if(!state.ok)toast('请从存档管理导出当前进度。');else if(message)toast(message)
  }
  function rewardLabel(i){
    const slot=L.nextSlot(d.vault,i);
    return L.titles[L.focus(i)]+L.slots[slot]+' · '+L.gemName(L.focus(i)*5).split(' ')[0]
  }
  function sealDrop(id,amt=1){
    const s=L.J.seal(d,id);if(id===undefined||!s)return '';
    return '<span class="sealPrize" style="color:'+s.color+'">'+icon(s.icon)+' '+s.name+' · 印记 +'+amt+'　'+(s.next?s.n+'/'+s.next:'满阶')+'</span>'
  }
  function recap(chest){
    const {drop:o,q,gem:id=-1,extraGem=-1,times}=chest;
    const tier=chest.eclipse?{color:'#ffad55',name:'暗金'}:grade(q);
    const previewArt=o?gearArt(o):id>=0?gemArt(id):art(2,tier.color);
    const gemLine=id>=0?(extraGem>=0?(extraGem===id
      ?'<span style="color:'+color(Math.floor(id/5))+'">◆ '+L.gemName(id)+' ×2（三星额外 +1）</span>'
      :'<span style="color:'+color(Math.floor(id/5))+'">◆ '+L.gemName(id)+' ×1</span><span style="color:'+color(Math.floor(extraGem/5))+'">◆ '+L.gemName(extraGem)+' ×1（三星额外）</span>')
      :'<span style="color:'+color(Math.floor(id/5))+'">◆ '+L.gemName(id)+' ×1</span>')
      :'<span style="opacity:.78">◇ 未掉落宝石（提升星级必掉宝石）</span>';
    return '<button id="lootToBag" class="chestReveal" style="--quality:'+tier.color+'">'+
      Salvage.prize(chest.eclipse||q>=3,previewArt,390)+'<span><small>远征箱 · 本关第 '+times+' 箱</small><b>'+tier.name+' · '+(o?title(o):'装备已暂存')+'</b>'+
      (chest.eclipse?'<span class="specialty">'+L.eclipses[chest.school][1]+'</span>':'')+
      (o?'<span>'+L.traits(o).join('，')+'</span>'+(talent(o)?'<span class="specialty">'+talent(o)+'</span>':'')+gold(o):'')+
      gemLine+sealDrop(chest.sigil)+'</span>'+icon('chev')+'</button>'
  }
  function slots(v){
    return '<div class="wornRow">'+L.slots.map((name,i)=>{
      const o=owned(v,i),k=v.socket[i],mark=pane===1?socket===i:o?.id===chosen;
      return '<button data-seat="'+i+'" aria-pressed="'+mark+'" style="--quality:'+(o?rarity(o).color:'#72909f')+'">'+
        (o?gearArt(o):art(i,'#72909f'))+'<b>'+(o?title(o):name)+'</b><small style="color:'+(k<0?'#97b1c1':color(Math.floor(k/5)))+'">'+
        (k===-1?o?'◇ 空槽':'待穿戴':'◆ '+L.gemName(k))+'</small></button>'
    }).join('')+'</div>'
  }
  function gearPage(v){
    const o=L.locate(v,chosen),list=v.bag.filter(a=>filter===-1||a.slot===filter||filter===3&&a.eclipse);
    const old=o&&owned(v,o.slot),wear=old===o&&o;
    const combo=o&&(Harbor.D.mixed(L.pieces(v))||Harbor.D.kits[o.school]);
    const stash=v.pending.reduce((n,x)=>n+x,0);
    const q=o?rarity(o):null;
    return (stash?'<button class="reserve" id="reserve" '+disabled(v.bag.length>=L.limit)+'>暂存 '+stash+' 箱 · '+(v.bag.length>=L.limit?'请先腾出空间':'领取一件装备')+'</button>':'')+
      (o?'<section class="relic" style="--quality:'+q.color+'"><div class="relicHead">'+gearArt(o)+'<div><small>'+q.name+' / '+L.slots[o.slot]+' · '+o.lines.length+' 条词条</small><h3>'+title(o)+'</h3></div>'+
        '<button id="protect">'+icon('lock')+(o.locked?'已锁定':'锁定')+'</button></div><div class="statLines">'+bonus(o)+'</div>'+
        (o.q===4?'<div class="legendTag">'+icon('star')+'<span>传说 · '+Harbor.R.legends[o.school].name+'　'+Harbor.R.legends[o.school].cd+' 秒<small>'+Harbor.R.legends[o.school].desc+' 同名效果不叠加。</small></span></div>':'')+
        (o.q===4&&!o.eclipse?'<button class="elevate" id="imprint" '+disabled(o.rank<3||d.dust<60||v.refit?.id===o.id)+'>暗金重铸 · '+L.eclipses[o.school][0]+'<small>'+(o.rank<3?'需精炼 +3':v.refit?.id===o.id?'洗练待确认':'60 星砂 · 保留原词条')+'</small></button><div id="imprintDialog"></div>':'')+
        (old&&!wear?difference(v,o):'')+setCard(v,o)+
        '<button id="setHint" class="setHint '+(L.pieces(v)[L.family[o.school]]===3?'setActive':'')+'">'+icon('star')+L.titles[o.school]+'套装 '+L.pieces(v)[L.family[o.school]]+'/3　'+
        (L.pieces(v)[L.family[o.school]]===3?V.A.data[L.family[o.school]].set[0]:'2 件增伤 · 3 件觉醒')+icon('chev')+'</button>'+
        '<button id="mixHint" class="setHint">'+icon('link')+(Harbor.D.mixed(L.pieces(v))?'生效 · ':'混搭 · ')+combo.combo+'　'+Harbor.D.label(combo,L)+icon('chev')+'</button>'+
        morphButton(v,o)+(old&&!wear?'<details class="compare"><summary>对比身上的'+title(old)+'</summary><div class="statLines">'+bonus(old)+'</div></details>':'')+
        '<div class="relicButtons"><button id="putOn" class="sunBtn">'+(wear?'卸下':old?'替换':'穿戴')+'</button>'+
        '<button id="polish"'+disabled(o.rank===3||d.dust<L.price(o))+'>'+(o.rank===3?'精炼已满':(o.q===4&&o.rank===2?'觉醒 ':'精炼 ')+icon('dust')+L.price(o))+'</button>'+
        '<button id="reforge">'+(v.refit?'待确认':'洗练')+'</button><button id="scrap"'+disabled(wear||o.locked||L.J.protectedId(v,o.id))+'>'+(L.J.used(v,o.id)?'预设中':'分解')+'</button></div>'+
        (o.q<4?'<button id="ascendGear" class="elevate">'+icon('up')+'合成升品　'+q.name+' → '+grade(o.q+1).name+'<small>'+(o.locked?'先解锁':v.refit?.id===o.id?'洗练待选':L.upgrade(v,o.id).pool.length+' 件材料可选')+'</small></button>':'')+
        '<p>'+(v.refit?'有一件装备洗练待确认，点「待确认」查看。':!v.tried?'首次洗练免费，可锁定词条。精炼每次全词条 +1%。':'精炼每次全词条 +1%。洗练可锁定词条，保留精炼等级。')+'</p></section>':
        '<div class="noKit">'+art(2,'#64d8c6')+'<b>每次通关都能开一只远征箱</b><p>第 '+(site+1)+' 关下次掉落 '+rewardLabel(site)+'</p><button class="sunBtn" id="toRewards">查看奖励</button></div>')+
      '<div class="bagTools"><b>背包 '+v.bag.length+' / '+L.limit+'</b><span>'+icon('dust')+d.dust+' 星砂</span><button id="clearBag" '+disabled(!v.bag.length)+'>批量分解</button></div>'+
      '<div id="scrapQuestion"></div>'+
      '<div class="kitFilters">'+['全部',...L.slots,'暗金'].map((s,i)=>'<button data-filter="'+(i-1)+'" aria-pressed="'+(filter===i-1)+'">'+s+'</button>').join('')+'</div>'+
      '<div id="gearScroll">'+list.map(a=>'<button class="packItem" data-relic="'+a.id+'" aria-pressed="'+(a.id===chosen)+'" style="--quality:'+rarity(a).color+'">'+gearArt(a)+'<b>'+title(a)+'</b><small>'+rarity(a).name+(v.worn.includes(a.id)?' · 已穿戴':'')+(a.locked?' · 锁':'')+(L.J.used(v,a.id)?' · 预设':'')+'</small></button>').join('')+(!list.length&&filter===3?'<p class="emptyEclipse">同一关每 10 箱必出暗金，或把传说 +3 重铸为暗金。</p>':'')+'</div>'
  }
  function combine(id,ids=[]){
    const v=d.vault,o=L.locate(v,id),a=L.upgrade(v,id,ids);
    if(!a){toast(o?.locked?'先解锁主装备':'先确认洗练结果');return}
    const next=a.next,missing=d.parts<a.price,more=next.lines.length<([1,1,2,2,3][next.q]);
    const label=t=>`<b>${title(t)} <small>＃${t.id}</small></b><small>${L.traits(t).join(' · ')}</small>`;
    const list=a.pool;
    const diff=next.lines.map(([k,value])=>{
      const was=o.lines.find(t=>t[0]===k),from=was?was[1]+o.rank:0,to=value+o.rank;
      return '<span class="alloyDiff">'+L.labels[k]+' <b>'+(was?from+'% → '+to+'%':'新增 '+to+'%')+'</b> <em>+'+(to-from)+'%</em></span>'
    }).join('');
    const cards=list.map(t=>`<button data-fodder="${t.id}" aria-pressed="${ids.includes(t.id)}" ${ids.length===2&&!ids.includes(t.id)?'disabled':''}>${gearArt(t)}<span>${label(t)}</span>${ids.includes(t.id)?icon('check'):icon('plus')}</button>`).join('');
    const y=$('materials')?.scrollTop||0;
    overlay('alloy',`<div class="modalhead"><h2 id="sheetTitle">合成升品</h2><button class="icon-btn" id="noAlloy" aria-label="关闭">${icon('close')}</button></div>
    <div class="alloyNew" style="--q:${grade(next.q).color}">${gearArt(next)}<div><b>${title(o)} · ${grade(o.q).name} → ${grade(next.q).name}</b>
    <small>${diff}${more?'选满两件显示新增词条':''}</small></div></div>
    <p>${a.valid?'将消耗 '+ids.map(k=>'＃'+k+' '+title(L.locate(v,k))).join('、')+'。主装备保留精炼和镶嵌。':'点选两件同品质闲置装备，再点一次可取消。已穿戴、锁定、精炼、预设或洗练保护的物品不会列入。'}</p>
    <div class="alloyCost"><b>材料　${ids.length} / 2</b><span>消耗 ${a.price} 零件 · 持有 ${d.parts}</span></div>
    <div id="materials">${cards||'<p>还缺两件可用材料，可去三星关卡扫荡。</p>'}</div>
    <div class="dual"><button id="backAlloy" class="outline">取消</button>
    <button class="primary" id="makeAlloy" ${!a.valid||missing?'disabled':''}>${missing?'零件不足':a.valid?'合成升品':'选择材料 '+ids.length+'/2'}</button></div>`);
    $('materials').scrollTop=y;
    click('noAlloy',close);click('backAlloy',close);
    $('materials').querySelectorAll('[data-fodder]').forEach(el=>el.onclick=()=>{
      const k=+el.dataset.fodder;
      combine(id,ids.includes(k)?ids.filter(n=>n!==k):[...ids,k])
    });
    click('makeAlloy',()=>{
      if(!L.promote(d,id,ids))return close();
      close();beep();save();paint();toast(state.ok?title(o)+' 已升至'+grade(o.q).name:'进度仅在内存中，请导出存档')
    })
  }
  function jewelPage(v){
    const o=owned(v,socket),inserted=v.socket[socket];
    const all=v.gems.map((n,i)=>i).filter(i=>v.gems[i]>0);
    if(!all.includes(gem))gem=all[0]??-1;
    const pick=gem>=0,free=pick?L.freeGems(v,gem):0,dustEach=pick?L.gemDust[gem%5]:0,freeDust=free*dustEach;
    return '<div class="socketLine"><span>'+L.slots[socket]+' · '+(o?title(o):'尚未穿戴')+'<small>'+(inserted<0?'宝石槽为空':L.gemName(inserted)+'　'+L.gemLabel(inserted))+'</small></span>'+
      '<button id="unmount"'+disabled(inserted<0)+'>拆下</button></div>'+
      setCard(v,o,true)+
      (pick?'<div class="gemInspect" style="--quality:'+color(Math.floor(gem/5))+'">'+gemArt(gem)+'<div><b>'+L.gemName(gem)+' ×'+v.gems[gem]+'</b><small>'+L.gemLabel(gem)+(gem%5===4?' · 满级':' → '+L.boosts[gem%5+1]+'%')+' · 闲置 '+free+' 颗</small></div></div>'+
       '<div class="relicButtons"><button id="mount" class="sunBtn"'+disabled(!o||gem===inserted)+'>'+(o?inserted===gem?'已镶嵌':inserted<0?'镶嵌至'+L.slots[socket]:'替换宝石':'先穿戴'+L.slots[socket])+'</button>'+
       '<button id="combine"'+disabled(!L.J.canMerge(v,gem))+'>'+(gem%5===4?'已满级':'3 合 1'+(L.J.canMerge(v,gem)?' · 可合 '+Math.floor(free/3)+' 次':''))+'</button></div>'+
       '<div class="relicButtons"><button id="meltGem1"'+disabled(free<1||d.dust+dustEach>9999999)+'>熔炼 ×1'+(free>=1?' · +'+dustEach+' 星砂':'')+'</button>'+
       '<button id="meltGemAll"'+disabled(free<1||d.dust+freeDust>9999999)+'>熔炼闲置 ('+free+')'+(free>=1?' · +'+freeDust+' 星砂':'')+'</button></div>':'<p class="gemHint">背包暂无宝石。通关可获得宝石，已镶嵌的宝石可以免费拆下。</p>')+
       '<p class="gemHint">'+(pick&&L.J.reserved(v,gem)?'预设共预留 '+L.J.reserved(v,gem)+' 颗同级宝石，含已镶嵌。':'')+'点上方部位选择宝石槽。每 3 颗闲置宝石可合成高一级；多余闲置宝石可熔炼为星砂（预设预留自动保护）。</p>'+
       '<div class="gemGrid">'+all.map(id=>'<button data-gem="'+id+'" aria-pressed="'+(id===gem)+'" style="--quality:'+color(Math.floor(id/5))+'">'+gemArt(id)+'<b>'+L.gemName(id)+'</b><small>× '+v.gems[id]+'</small></button>').join('')+'</div>'
  }
  function destination(){
    const step=V.progress(d);
    const options=V.route.map((_,i)=>i).filter(i=>L.focus(i)===focus);
    return options.filter(i=>i<step).pop()??options[0]
  }
  function prizes(v){
    const times=v.wins[site],unlocked=L.claimable(d),full=v.bag.length>=L.limit;
    const spot=destination();
    return '<div class="farm"><small>第 '+(site+1)+' 关 · '+V.route[site].name+'　|　已开 '+times+' 箱</small>'+
      '<h3>'+icon('box')+' 下箱　'+rewardLabel(site)+'</h3>'+
      '<p>同关每 3 箱至少史诗，第 10、20、30… 箱必出暗金。二星 0.4% / 三星 0.6% 自然出暗金，一星仅靠保底且宝石 50% 掉落；三星满血额外有 25% 概率多掉 1 颗宝石。扫荡和实战共用箱数。</p>'+
      '<div class="pity"><b>史诗 '+times%3+'/3</b><b>暗金 '+times%10+'/10</b><button id="seek">'+(school(focus)[0]+'掉落 · 第 '+(spot+1)+' 关')+'</button></div></div>'+
      '<div class="bagTools"><b>首通自选补给</b><span>可领取 '+unlocked.length+' 份</span></div>'+
      '<div class="schoolPick">'+L.family.map((k,i)=>'<button data-type="'+i+'" style="--quality:'+color(i)+'" aria-pressed="'+(focus===i)+'">'+icon(school(i)[1])+school(i)[0]+'</button>').join('')+'</div>'+
      '<p class="gemHint">先选流派，再领取装备与 3 颗配套宝石。稀有以上护镜自带开局技能，护腕改变技能效果，徽章强化对首领伤害。同一技能的开局等级取较高值。</p>'+
      '<div class="gifts">'+L.milestones.map(k=>{
        const {slot,q,lv}=L.gift(k),ready=unlocked.includes(k),a=grade(q);
        return '<div class="gift" style="--quality:'+a.color+'">'+art(slot,a.color)+'<div><b>第 '+k+' 关 · '+a.name+' · '+L.titles[focus]+L.slots[slot]+'</b><small>'+L.gemName(focus*5+lv)+' ×3</small></div>'+
          '<button data-claim="'+k+'"'+disabled(!ready||full)+'>'+(v.claimed.includes(k)?'已领取':ready?full?'背包满':'领取':'未解锁')+'</button></div>'
      }).join('')+'</div>'
  }

  function render(){
    const v=d.vault,root=$('locker');
    const ready=L.claimable(d).length;
    root.innerHTML='<div class="lockerNav">'+['装备','宝石','奖励'+(ready?' · '+ready:'')].map((title,i)=>'<button data-pane="'+i+'" aria-pressed="'+(pane===i)+'">'+title+'</button>').join('')+'</div>'+
      `<div class="lockerTools"><button id="vaultPlans">${icon('team')}流派预设</button><button id="vaultSeals">${icon('crown')}${L.J.seal(d)?.name||'首领战印'}</button></div>`+
      (pane===2?prizes(v):slots(v)+(pane===1?jewelPage(v):gearPage(v)))+
      '<button id="closeKit" class="textact">'+icon('map')+' 返回第 '+(site+1)+' 关</button>';
    const on=(name,f)=>root.querySelectorAll('[data-'+name+']').forEach(b=>b.onclick=()=>f(+b.getAttribute('data-'+name)));
    const go=n=>{pane=n;$('toast').hidden=true;refresh(true)};
    on('pane',go);
    click('vaultPlans',()=>work('plans',site));
    click('vaultSeals',()=>work('seals',site,v.seal));
    click('reforge',()=>{if(v.refit){chosen=v.refit.id;filter=-1;refresh(true)}work('temper',site,chosen)});
    click('closeKit',()=>open(0,site));
    on('seat',s=>{
      socket=s;
      if(pane===0){
        filter=s;chosen=v.worn[s]||v.bag.find(a=>a.slot===s)?.id||0
      }
      refresh(true)
    });
    on('type',i=>{focus=i;refresh()});
    on('claim',k=>{
      const item=L.claim(d,k,focus);
      if(item){chosen=item.id;socket=item.slot;filter=-1;pane=0;commit('领到'+title(item)+'与 3 颗宝石',true)}
    });
    click('seek',()=>open(0,destination()));
    click('toRewards',()=>go(2));
    on('gem',i=>{gem=i;refresh(true)});
    click('mount',()=>{if(L.mount(v,socket,gem))commit('宝石已镶嵌')});
    click('unmount',()=>{const id=v.socket[socket];if(L.mount(v,socket,-1)){gem=id;commit('宝石已收回')}});
    click('combine',()=>{if(L.merge(v,gem)){const made=gem+1;if(!L.J.canMerge(v,gem))gem=made;commit('合成了'+L.gemName(made))}});
    const smeltGems=times=>{
      const r=L.meltGem(d,gem,times);if(!r)return;
      const y=$('page').scrollTop;beep();save();paint();$('page').scrollTop=y;
      toast(state.ok?'熔炼 '+L.gemName(r.id)+' ×'+r.runs+' · 获得 '+r.dust+' 星砂':'请从存档管理导出当前进度。')
    };
    click('meltGem1',()=>smeltGems(1));
    click('meltGemAll',()=>smeltGems(L.freeGems(v,gem)));
    on('filter',s=>{filter=s;refresh();$('gearScroll').scrollTop=0});
    on('relic',id=>{chosen=id;socket=L.locate(v,id).slot;refresh(true)});
    const obj=L.locate(v,chosen);
    click('imprint',()=>{
      const el=$('imprintDialog');
      el.innerHTML='<div class="scrapAsk">消耗 60 星砂重铸为「'+L.eclipses[obj.school][0]+'」并锁定？保留传说效果、原词条与精炼等级。<button id="cancelImprint">取消</button><button id="confirmImprint">确认重铸</button></div>';
      click('cancelImprint',()=>{el.innerHTML=''});
      click('confirmImprint',()=>{if(L.imprint(d,obj.id))commit('已重铸 · '+title(obj),true)})
    });
    click('morphInspect',()=>mutationPreview(obj.school,+$('morphInspect').dataset.grade));
    click('mixHint',()=>mutationPreview(Harbor.D.mixed(L.pieces(v))?.i??obj.school,7));
    click('setHint',()=>sanctum(L.family[obj.school]));
    click('putOn',()=>{
      if(L.wear(v,chosen)){socket=obj.slot;commit(v.worn.includes(chosen)?'穿戴了'+title(obj):'已卸下'+title(obj))}
    });
    click('protect',()=>{obj.locked=!obj.locked;commit(obj.locked?'已锁定，分解时会保留':'已解除锁定')});
    click('ascendGear',()=>combine(chosen));
    click('polish',()=>{if(L.polish(d,chosen))commit(awake(obj)?'精炼 +3 · '+L.M.data[obj.school].name+'已觉醒':'词条已提升')});
    click('reserve',()=>{
      const dark=v.umbra?.findIndex(n=>n>0)??-1;
      const o=L.pending(v,dark>=0?5*dark+4:v.pending.findIndex(n=>n>0));
      if(o){chosen=o.id;filter=-1;commit('已领取'+title(o),true)}
    });
    function ask(items){
      confirm=items.map(a=>a.id);
      const total=items.reduce((a,o)=>a+L.scrap(o),0);
      $('scrapQuestion').innerHTML='<div class="scrapAsk"><b>分解'+(items.length===1?title(items[0]):'这 '+items.length+' 件装备')+'？</b><p>获得 '+total+' 星砂，分解后无法恢复。</p><button id="scrapBack">取消</button><button id="scrapOk">确认分解</button></div>';
      $('scrapQuestion').scrollIntoView({block:'nearest'});
      click('scrapBack',()=>refresh());
      click('scrapOk',()=>{
        const n=L.dismantle(d,confirm);
        if(n){
          if(!L.locate(v,chosen)){chosen=v.bag[0]?.id||0;filter=-1}
          commit('获得 '+n+' 星砂')
        }
      })
    }
    click('scrap',()=>ask([obj]));click('clearBag',()=>salvage());
    function salvage(chosenGrades=new Set(),stage=false){
      const grades=V.grades.concat({name:'暗金',color:'#ffad55'}),tier=o=>o.eclipse?5:o.q;
      const pool=v.bag.filter(a=>L.salvageable(v,a)),items=pool.filter(o=>chosenGrades.has(tier(o)));
      const ids=items.map(o=>o.id),total=items.reduce((sum,o)=>sum+L.scrap(o),0);
      const groups=grades.map((g,i)=>pool.filter(o=>tier(o)===i));
      const all=groups.every((g,i)=>!g.length||chosenGrades.has(i));
      const keys=groups.flatMap((g,i)=>g.length?[i]:[]);
      const chips=grades.map((g,i)=>'<button data-salvage="'+i+'" aria-pressed="'+chosenGrades.has(i)+'" style="--grade:'+g.color+'" '+disabled(!groups[i].length)+'><b>'+g.name+'</b><small>'+groups[i].length+' 件</small></button>').join('');
      const caution=items.filter(o=>o.q>=3||o.rank).length,full=total+d.dust>9999999;
      const summary='<div class="salvageSum"><b>已选 '+ids.length+' 件</b><strong>'+icon('dust')+' +'+total+' 星砂</strong></div>';
      const names=items.slice().sort((a,b)=>tier(b)-tier(a)||b.rank-a.rank).map(o=>'<li style="--grade:'+rarity(o).color+'"><b>'+rarity(o).name+' · '+title(o)+'</b> ＃'+o.id+'<small>+'+L.scrap(o)+'</small></li>').join('');
      overlay('salvage','<div class="modalhead"><h2 id="sheetTitle">'+(stage?'确认分解':'批量分解')+'</h2><button id="omitSalvage" class="icon-btn" aria-label="关闭">'+icon('close')+'</button></div>'+
        (stage?'<p>分解后无法恢复，请核对清单。</p>':'<div class="gradeTop">选择品质 · 可多选<button id="allGrades" '+disabled(!keys.length)+'>'+(all?'清空选择':'全选闲置')+'</button></div><div class="gradePicks">'+chips+'</div><p>全背包中 '+(v.bag.length-pool.length)+' 件受保护。已穿戴、已锁定、锁词条、预设中和洗练待选的装备会保留。</p>')+
        summary+(caution?'<p class="risk">含 '+caution+' 件史诗及以上或已精炼的装备。</p>':'')+
        (names?'<ul class="salvageNames">'+names+'</ul>':'<p>'+(pool.length?'勾选品质后查看分解清单。':'当前没有可分解的闲置装备。')+'</p>')+
        '<div class="dual"><button class="outline" id="salvageBack">'+(stage?'返回选择':'取消')+'</button><button id="salvageGo" class="primary" '+disabled(!ids.length||full)+'>'+(full?'星砂将超上限':stage?'确认分解 '+ids.length+' 件':'分解 '+ids.length+' 件')+'</button></div>');
      click('omitSalvage',close);click('salvageBack',()=>stage?salvage(chosenGrades):close());
      click('allGrades',()=>salvage(new Set(all?[]:keys)));
      document.querySelectorAll('[data-salvage]').forEach(b=>b.onclick=()=>{
        const i=+b.dataset.salvage; if(chosenGrades.has(i))chosenGrades.delete(i);else chosenGrades.add(i);salvage(chosenGrades)
      });
      click('salvageGo',()=>{
        if(!stage)return salvage(chosenGrades,true);
        if(!ids.every(i=>{const a=L.locate(v,i);return L.salvageable(v,a)&&chosenGrades.has(tier(a))})||d.dust+total>9999999)return salvage();
        const gained=L.dismantle(d,ids);
        if(!gained)return salvage();
        if(!L.locate(v,chosen)){chosen=v.bag[0]?.id||0;filter=-1}
        close();commit('已分解 '+ids.length+' 件 · 获得 '+gained+' 星砂')
      })
    }
  }
  function pick(i,slot){
    reset(i,true);filter=slot;chosen=d.vault.worn[slot]||d.vault.bag.find(o=>o.slot===slot)?.id||0;
    socket=slot
  }
  return {reset,selectItem,render,recap,sealDrop,rewardLabel,pick,art,gearArt}
}
