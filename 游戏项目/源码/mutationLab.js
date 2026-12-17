// 工坊试演使用隔离的小队与仓库。完整战斗帧、装备表、视听和命中均交给正式战斗模块。
function mutationScene(canvas,i,mode){
 const L=Vault,M=L.M,s=M.data[i],d=Voyage.fresh(),rng=Harbor.makeRandom(418);
 d.team=[];
 // 二次异变使用试演档中的三传说和潮母之心。
 const q=mode>=3?4:3;
 for(let n=0;n<Math.min(3,mode);n++){
   const o=L.gear(d.vault,q,i,rng,n);L.wear(d.vault,o.id);
   if(mode===4&&n===0)o.rank=3
 }
 if(mode===5){d.watch.kings[0]=1;Voyage.B.equip(d,0)}
 const g=new Harbor.Game(122,true,0,d,{preview:true}),art=HarborArt.init(canvas);
 g.foes=[];g.events=[];g.index=1;g.nextGroup=90;g.wave=13;g.night=true;
 // 套装共鸣排在首轮技能之后，让首个受冻目标由冰潮击破。
 g.resound=2.65;
 for(const key in g.skills)g.skills[key]=0;
 if(mode!==4)g.skills[s.k]=3;
 g.autoHorn=false;
 g.left=s.k==='arc'||mode===4?.14:90;
 g.shots=mode===4?15:1;g.morph.strikes=g.shots;
 g.spawnGroup('rwwtwtww');g.spawnGroup('wwwwwt');
 const coords=[[235,416],[160,374],[183,468],[320,347],[293,472],[103,408],[258,335],[337,417],
   [109,297],[194,272],[362,291],[125,523],[237,532],[344,536]];
 g.foes.forEach((z,n)=>{
   z.x=z.base=coords[n][0];z.y=coords[n][1];z.since=1;z.speed*=.13;
   // 把最靠近防线的敌人放在镜头中心附近，完整保留落点和弹道。
   if(['meteor','rift','frost'].includes(s.k)){
     const front=[[239,453],[163,379],[119,434],[335,384],[307,436],[99,354],[245,364],[384,438],
       [103,276],[199,260],[369,287],[181,309],[292,306],[247,242]];
     z.x=z.base=front[n][0];z.y=front[n][1]
   }
   if(s.k==='siren')z.y+=63;
   z.hp=z.max=!n?(s.k==='frost'&&mode!==4?23:8800):2100
 });
 g.locked=g.foes[0].id;g.frostCD=.36;g.timers.meteor=.58;g.timers.rift=.36;
 g.droneCD=[.35,.75,3,3];g.arcs=0;
 art.draw(g,0);
 function step(dt,sound){
   if(g.clock>=.3&&s.k==='siren'&&mode!==4)g.autoHorn=true;
   g.update(dt);
   if(s.k==='arc'||mode===4){if(g.shots>=(mode===4?16:2))g.left=90}
   for(const e of g.events){art.event(e,g);sound(e,g)}
   g.events.length=0
 }
 return {g,art,step}
}
function mutationShow(root,icon,d,focus,mode,sound,gear,travel){
 const M=Vault.M,kit=M.read(d.vault),$=id=>root.querySelector('#'+id);
 let i=focus,scene,hold=false,slow=false,acc=0;
 function reset(){
   scene=mutationScene($('morphCanvas'),i,mode);acc=0;
   $('morphCount').textContent=mode?'蓄势中':'基础技能'
 }
 function render(){
   const s=kit[i],k=s.k,t=Math.min(mode,3),special=mode===4,second=mode===5,home=i+1;
   const gearCount=d.vault.bag.filter(a=>a.school===i).length;
   const available=Voyage.progress(d)>=i;
   const title=second?M.forms[i].name:special?'传说觉醒':mode?s.name:Harbor.SKILLS[k].name;
   const desc=second?M.forms[i].desc:special?'每 16 次主攻命中，独立释放一次金色异变。无需先学技能，同系只触发一次。':mode?s.desc:'观察基础技能。切换品质，比较同一批敌人受到的追加攻击。';
   const text=second?'同系两件史诗以上 + 佩戴遗珍':special?'传说装备精炼至 +3 自动觉醒':M.requirements[mode];
   const state=s.awakened?'二次异变':s.gold?'已觉醒':s.tier?M.tiers[s.tier]+' · 生效':'未激活';
   root.style.setProperty('--tone',s.color);
   root.innerHTML=`<div class="mutMain">
    <div class="mutTabs">${kit.map((a,j)=>`<button data-mut="${j}" style="--t:${a.color}" aria-pressed="${i===j}">${icon(a.icon)}<span>${a.short}</span>${a.tier?'<i></i>':''}</button>`).join('')}</div>
    <div class="mutScene${i===3?' airView':''}"><canvas width="720" height="1281" id="morphCanvas"></canvas><div class="mutLabel"><b>${title}</b><span id="morphCount" role="status"></span></div>
    <div class="mutTrack"><i id="mutTime"></i></div></div>
    <div class="mutControls"><button id="mutAgain">${icon('again')}重播</button><button id="mutSlow" aria-pressed="${slow}">0.5× 慢放</button><button id="mutPause">暂停</button></div>
    </div><div class="mutAside">
    <div class="mutHead"><b>${Vault.titles[i]}套装</b><small>独立试演 · 不消耗材料</small></div>
    <div class="mutModes">${[...M.tiers,'觉醒','二次'].map((name,j)=>`<button data-form="${j}" aria-pressed="${j===mode}">${name}</button>`).join('')}</div>
    <section class="mutText"><div><b>${text}</b><strong>${mode?s.unit+' ×'+M.pulses(k,t,special):'Lv.3'}</strong></div>
     <p>${desc}</p>${special?'<small>演示三传说的觉醒一击，追加一段，伤害提高 20%。</small>':''}</section>
    <div class="mutHead"><b>我的装备 · ${s.items.length}/3</b><strong>${state}</strong></div>
    <div class="mutKit">${Vault.slots.map((name,n)=>{
      const o=s.items.find(a=>a.slot===n);
      return `<span style="--q:${o?Voyage.grades[o.q].color:'#829da8'}">${name} <b>${o?Voyage.grades[o.q].name+' +'+o.rank:'空'}</b></span>`
    }).join('')}</div>
    <p class="mutRoute">${s.awakened?M.forms[i].name:s.tier?M.detail(s):'激活 · '+M.requirements[1]}${s.gold?' · 觉醒追加已开启':s.tier?' · 传说精炼 +3 可觉醒':''}</p>
    <div class="mutFoot"><button id="mutGear">${icon('box')}装备宝石${gearCount?' · '+gearCount:''}</button><button id="mutTravel" class="primary">${available?'去第 '+home+' 关':'第 '+home+' 关掉落'}${icon('chev')}</button></div>
    </div>`;
   for(const el of root.querySelectorAll('[data-mut]'))el.onclick=()=>{i=+el.dataset.mut;hold=false;render()};
   for(const el of root.querySelectorAll('[data-form]'))el.onclick=()=>{mode=+el.dataset.form;hold=false;render()};
   $('mutAgain').onclick=()=>{reset();hold=false;$('mutPause').textContent='暂停'};
   $('mutSlow').onclick=e=>{slow=!slow;e.currentTarget.setAttribute('aria-pressed',slow)};
   $('mutPause').onclick=e=>{hold=!hold;e.currentTarget.textContent=hold?'继续':'暂停'};
   $('mutGear').onclick=()=>gear(i);$('mutTravel').onclick=()=>travel(i);
   reset()
 }
 render();
 return dt=>{
   if(hold)return;
   const length=4.55;if(scene.g.clock>=length)reset();
   acc+=dt*(slow?.5:1);const frames=Math.floor(acc*60+.000001);acc-=frames/60;
   for(let j=0;j<frames;j++)scene.step(1/60,sound);
   const {g,art}=scene;art.draw(g,frames/60);
   const a=g.morph.all[0],status=$('morphCount'),str=a?(a.casts+a.echoes?'追加命中 '+a.hits+' 次':'蓄势中'):'基础技能';
   if(status.textContent!==str)status.textContent=str;
   $('mutTime').style.transform='scaleX('+Math.min(1,g.clock/length)+')'
 }
}
