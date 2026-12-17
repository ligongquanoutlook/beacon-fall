// 一份导航表供首页、营地、搜索使用。每项的目标仍由原面板负责。
const StarLibrary=(()=>{
'use strict';
const {SKILLS,R,D}=Harbor;
const shades={
 meteor:['#ff8350','#ffe598','#af2608'],arc:['#669cff','#d9ffff','#282bba'],
 frost:['#53e7ec','#d7ffff','#005ba1'],drone:['#ffb339','#fff4ad','#ad4a0c'],
 rift:['#c388ff','#fbe1ff','#5a269a'],siren:['#62ddcc','#e1fffa','#3154b2'],
 boost:['#ff8465','#fff1c3','#b4391b'],rapid:['#ffa55f','#fff4c1','#bf6817'],
 splash:['#ff7473','#fff1d8','#9c3126'],fix:['#5ade86','#e2ffe3','#16684d'],
 gear:['#ffa065','#fff0c7','#9c3d18'],team:['#5ee2c6','#cdffee','#0d638b'],
 gem:['#67cef9','#fdffff','#0e4baf'],book:['#77caff','#e5f7ff','#3753ba'],skull:['#d8abff','#f6eaff','#6343be']
};
const runes={
 meteor:'M11 38Q13 29 25 19L52 9L38 31Q42 51 24 51Q13 51 11 38Z M21 32Q12 43 26 47Q39 44 33 32L31 36L26 28L24 37Z M22 22L35 9L29 19Z M42 32L53 20L43 40Z',
 arc:'M35 7L11 35L28 32L21 55L52 23L34 26L44 7Z M21 14L14 25L12 21Z M46 34L49 47L55 51L53 39Z',
 frost:'M29 6L35 6L35 16L41 11L44 15L35 23L35 28L43 23L46 15L50 16L49 21L55 18L58 23L49 28L56 32L53 36L44 31L37 33L45 38L54 37L56 42L50 43L55 47L52 51L44 45L44 51L39 50L38 41L35 38L35 55L29 55L29 39L24 44L24 52L19 52L19 46L12 51L9 46L17 41L9 40L10 36L21 37L27 32L19 29L11 32L9 28L14 26L8 22L11 17L18 21L17 14L21 13L23 24L29 27L29 22L21 15L24 12L29 16Z',
 drone:'M32 8L40 29L55 36L56 44L37 39L37 47L42 51L41 55L32 52L23 55L22 51L27 47L27 39L8 44L9 36L24 29Z M13 12H18V27H13Z M46 12H51V27H46Z',
 siren:'M14 33L43 14L53 39L20 42L17 51L11 46Z M9 28Q15 14 27 11L28 15Q18 18 14 27Z M47 9Q59 18 57 30L53 22Z M27 46L46 44L37 51Z',
 boost:'M11 29L32 8L53 29V39L32 19L11 39Z M11 45L32 26L53 45V55L32 38L11 55Z',
 rapid:'M5 16L18 31L5 46H16L29 31L16 16Z M24 16L37 31L24 46H37L52 31L37 16Z',
 splash:'M9 23L23 25L22 10L33 20L44 8L42 25L57 21L45 34L55 47L39 43L32 55L25 42L9 47L17 34Z M32 24L24 32L32 40L40 32Z',
 fix:'M25 10H39V24H53V38H39V52H25V38H11V24H25Z',
 gear:'M15 12L32 8L49 12L55 25L48 29V43L32 54L16 43V29L9 25Z M20 17L32 29L44 17L32 20Z M23 36L32 44L41 36L32 39Z',
 gem:'M9 24L21 10H43L55 24L32 54Z M20 15L26 22L38 22L43 15L24 15L13 24L31 47L24 27L15 24L49 24L39 28L34 46L51 24L40 12Z',
 team:'M32 10A10 10 0 1 0 32 30A10 10 0 1 0 32 10 M17 50Q17 32 32 32Q47 32 47 50Z M13 21L19 24L17 34L8 35Z M51 21L45 24L47 34L56 35Z',
 book:'M9 13Q24 9 30 16V52Q22 44 9 48Z M55 13Q40 9 34 16V52Q42 44 55 48Z',
 skull:'M12 31Q11 10 32 10Q53 10 52 31L47 41H41V51H23V41H17Z M16 25L19 35L28 35L27 30Z M48 25L45 35L36 35L37 30Z M31 34L28 42H34Z'
};
let serial=0;
function glyph(k,n=0){
 const level=Number.isInteger(n)?n:0,peak=level===6,high=level>=5,branch=level>=3,id='orb'+ ++serial;
 const [a,b,d]=k==='rift'&&high?['#ffc367','#ffffe3','#a54c1d']:shades[k]||shades.book;
 const title=(SKILLS[k]?.name||'')+(level?' · '+level+' 级':'')+(branch&&R.branches[k]?' · '+(peak?D.by[k].name:high?'流派强化':'分支生效'):'');
 const tint=peak?'#ffdb7a':high?'#f7c2ff':level===4?'#989aff':branch?'#78e4ff':level===2?'#71ebbb':a;
 const hole='<g transform="translate(32 30) rotate(-30)"><circle r="15" fill="none" stroke="'+a+'" stroke-width="5"/>'+
 [0,120,240].map(q=>'<path transform="rotate('+q+')" d="M-22 5Q-15-22 8-15Q17-13 19-4Q9-17-3-12Q-18-10-22 5" fill="'+b+'"/>').join('')+'<circle r="9.6" fill="#080a15" stroke="'+b+'" stroke-width="2.7"/></g>';
 const edge=peak?'<path fill="#ffdb70" d="M19 6L25 8L32 2L39 8L45 6L40 12H24Z"/>':branch?'<path d="M19 5H45" stroke="'+tint+'" stroke-width="3" stroke-linecap="round"/>':'';
 const score=Array.from({length:level},(_,j)=>'<rect x="'+(32-4*level+8*j+1)+'" y="54" width="6" height="3.8" rx="1.7" fill="'+tint+'"/>').join('');
 return '<svg class="orb" viewBox="0 0 64 64" focusable="false" '+(SKILLS[k]?'role="img" aria-label="'+title+'"':'aria-hidden="true"')+'><title>'+title+'</title><defs><linearGradient id="'+id+'a" x2=".36" y2="1"><stop stop-color="'+b+'"/><stop offset=".55" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient><radialGradient id="'+id+'b" cx=".42" cy=".74" r=".75"><stop stop-color="'+d+'"/><stop offset="1" stop-color="#071424"/></radialGradient></defs>'+
 '<rect x="2" y="2" width="60" height="60" rx="17" stroke="'+tint+'" stroke-width="'+(branch?3:1.5)+'" fill="url(#'+id+'b)"/><path d="M7 23Q4 8 21 7H43Q55 8 56 15Q26 13 7 35Z" fill="'+a+'" opacity=".2"/>'+edge+
 '<g transform="translate(5 4) scale(.84)">'+(k==='rift'?hole:'<path fill-rule="evenodd" fill="url(#'+id+'a)" stroke="'+b+'" stroke-width=".8" stroke-linejoin="round" d="'+(runes[k]||runes.book)+'"/>')+'</g>'+score+
 (high?'<path fill="#fffbd7" d="M52 7L54 13L60 15L54 17L52 23L50 17L44 15L50 13Z"/>':'')+'</svg>'
}
function library(root,d,icon,tab,index,go){
 const $=s=>root.querySelector(s),h=R.keys;
 let school=index,n=6;
 const nav=['技能','装备','英雄','战区'];
 const records=[
  ['novaIndex','超级融合','六组双技能试演','link',0,'三次进化 恒星葬火 极光雪崩 双生焰旋 万钧坍缩 霜隼天幕 沧海回响 超级组合 雷暴黑洞 焚星坍缩 霜棱导电 烈焰龙卷 冰翼突袭 回声矩阵 火焰龙卷'],
  ['pathTrial','流派分支','逐级试演','rift',0,'学习 进化 试放'],
  ['tideHome','终潮与混搭','满级与套装','wave',0,'组合技 6级'],
  ['seeEvo','进化配方','技能组合条件','bolt',0,'火山 火雨 雷暴'],
  ['seeFusion','技能融合','双技能联动','link',0,'配方'],
  ['awakenTrial','专精觉醒','四档强度对比','star',0,'试演 突破 主攻 脉冲塔'],
  ['mutateHome','装备异变','遗珍 · 二次形态','sun',0,'觉醒'],
  ['bookSkills','基础技能','十项能力明细','book',0,'余震 超频 能量增幅 应急加固'],
  ['trainIndex','永久专精','分配成长点数','plus',0,'成长训练 升级'],
  ['bagIndex','装备背包','穿戴与洗练','box',1,'暗金 重铸 共鸣 六件套 焚城烬 追云霆 琉璃雪 猎隼翼 双星蚀 归港潮 传说 传奇 分解 词条 精炼 升品'],
  ['gemIndex','宝石镶嵌','插槽 · 合成','dust',1,'升级'],
  ['runeIndex','技能符文','切换强化效果','rift',1,'专精'],
  ['idolIndex','专属神器','全队佩戴一件','crown',1,'掉落'],
  ['forgeHome','流派工坊','一键换装','team',1,'保存 配装 预设'],
  ['sealIndex','首领战印','选择战印效果','skull',1,'套装'],
  ['coreIndex','核心装备','强化主攻','gear',1,'升品'],
  ['rewardIndex','通关奖励','宝箱与保底','trophy',1,'开箱 领取 物资'],
  ['abyssGear','深渊遗珍','远征与装配','moon',1,'深海'],
  ['mixIndex','混搭套装','查看缺少部位','link',1,'套装'],
  ['rosterIndex','英雄小队','招募与出战','team',2,'队伍 自动'],
  ['trainCrew','升星专属','训练 · 专属能力','star',2,'英雄 经验 升级'],
  ['pairTrial','双星协战','羁绊试演','link',2,'英雄 组合'],
  ['bookCrew','队长技能','出手时机','crown',2,'自动 手动'],
  ['fortIndex','防线建设','防御塔 · 耐久','shield',3,'升级'],
  ['techIndex','永久科技','主攻与回声','chip',3,'芯片 升级 研究所'],
  ['frontTrial','破阵试战','先锋 · 首领号令','skull',3,'战斗'],
  ['bestiary','敌人图鉴','弱点 · 克制','book',3,'僵尸 怪物'],
  ['arenaIndex','首领挑战','世界与无尽','trophy',3,'深渊 世界首领'],
  ['deepIndex','深渊远征','10 章 · 30 层','moon',3,'天气 遗珍']
 ];
 root.innerHTML='<div class="libNav">'+nav.map((x,i)=>'<button data-section="'+i+'">'+icon(['bolt','box','team','map'][i])+x+'</button>').join('')+'</div><label class="libQuery">'+icon('mark')+'<input type="search" id="seek" maxlength="28" placeholder="搜索技能、宝石、神器或玩法" aria-label="查找技能和养成入口"></label><div id="libResult"></div>';
 const input=$('#seek'),body=$('#libResult');
 function detail(){
  const k=h[school],s=SKILLS[k],p=R.paths(d)[school],b=R.branches[k][p],form=D.by[k],legend=R.legends[school];
  const label=n===6?'终潮 · '+form.name:n===5?'强化 · '+b[0]:n>=3?'分支 · '+b[0]:'基础 · '+s.name;
  const more=n===6?form.desc:n===5?b[2]:n===3?b[1]:s.desc[n-1];
  const card=$('.libFocus');card.style.setProperty('--lib',s.color);
  card.innerHTML='<div class="libPick">'+glyph(k,n)+'<div><strong>'+label+'</strong><small>试演 '+n+' 级　·　专精 '+(d.spec[k]||0)+' 级</small></div></div>'+
   '<div class="libLevels">'+s.desc.map((_,j)=>'<button data-lv="'+(j+1)+'" aria-pressed="'+(n===j+1)+'">'+(j+1)+' 级</button>').join('')+'</div>'+
   '<p>'+more+'</p><div class="libActions"><button id="labBranch">'+icon('play')+'试演与分支</button><button id="labCombo">'+icon('link')+'混搭配装</button></div>'+
   '<details><summary>传说词条 · '+legend.name+'</summary>'+legend.desc+' 冷却 '+legend.cd+' 秒。同系传说装备穿一件即可触发，同名效果不叠加。</details>';
  card.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{n=+b.dataset.lv;detail()});
  $('#labBranch').onclick=()=>go('pathTrial',school,n);
  $('#labCombo').onclick=()=>go('mixIndex',school)
 }
 function render(){
  const term=input.value.trim().toLowerCase(),all=!!term;
  root.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-pressed',!all&&+b.dataset.section===tab));
  const matches=h.map((k,i)=>[k,i]).filter(([k,i])=>!all?tab===0:[R.short[i],SKILLS[k].name,D.by[k].name,D.by[k].combo,R.branches[k][0][0],R.branches[k][1][0],R.legends[i].name,Vault.titles[i],Voyage.A.data[k].relic[0],...Voyage.A.data[k].runes.map(x=>x[0]),['陨石','雷暴 闪电','冰冻','无人机','黑洞','鸣笛'][i]].join(' ').includes(term));
  const list=records.filter(a=>all?[a[1],a[2],a[5]].join(' ').includes(term):a[4]===tab);
  if(matches.length&&!matches.some(a=>a[1]===school))school=matches[0][1];
  const tiles=matches.map(([k,i])=>'<button data-family="'+i+'" aria-pressed="'+(i===school)+'" style="--sig:'+SKILLS[k].color+'">'+glyph(k)+'<b>'+R.short[i]+'</b></button>').join('');
  const cards=list.map(([id,title,sub,ic,group])=>'<button id="'+id+'" data-go="'+id+'" class="libLink" data-g="'+group+'"><i>'+icon(ic)+'</i><span>'+title+'<small>'+sub+'</small></span>'+icon('chev')+'</button>').join('');
  body.innerHTML=(tiles?'<div class="libTiles">'+tiles+'</div><section class="libFocus"></section>':'')+(cards?'<div class="libGrid">'+cards+'</div>':'')+(!tiles&&!cards?'<p class="libEmpty">没找到对应条目，试试「漩涡」或「神器」。</p>':'');
  if(tiles)detail();
  body.querySelectorAll('[data-family]').forEach(b=>b.onclick=()=>{school=+b.dataset.family;render()});
  body.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go,school))
 }
 input.oninput=render;
 root.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{tab=+b.dataset.section;input.value='';render()});
 render()
}
return {glyph,library}
})();
